import { beforeEach, describe, expect, it, vi } from 'vitest'
import { prisma } from '../src/db/prisma.js'
import {
  registerSessionActivity,
  SessionWebsiteConflictError,
} from '../src/sessions/session.service.js'

vi.mock('../src/db/prisma.js', () => ({
  prisma: {
    session: {
      findUnique: vi.fn(),
      createMany: vi.fn(),
      updateMany: vi.fn(),
      findUniqueOrThrow: vi.fn(),
    },
  },
}))

const activity = {
  sessionId: '650e8400-e29b-41d4-a716-446655440000',
  websiteId: 'demo-store',
  timestamp: '2026-11-26T10:00:00Z',
  referrerDomain: 'google.com',
}

const existingSession = {
  id: activity.sessionId,
  websiteId: activity.websiteId,
  startedAt: new Date('2026-11-26T09:00:00Z'),
  lastActivityAt: new Date('2026-11-26T09:30:00Z'),
  referrerDomain: 'google.com',
}

describe('registerSessionActivity', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('creates a session for the first event', async () => {
    vi.mocked(prisma.session.findUnique).mockResolvedValue(null)
    vi.mocked(prisma.session.createMany).mockResolvedValue({ count: 1 })
    vi.mocked(prisma.session.findUnique)
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce(existingSession as never)

    await registerSessionActivity(activity)

    expect(prisma.session.createMany).toHaveBeenCalledWith({
      data: [
        {
          id: activity.sessionId,
          websiteId: activity.websiteId,
          startedAt: new Date(activity.timestamp),
          lastActivityAt: new Date(activity.timestamp),
          referrerDomain: activity.referrerDomain,
        },
      ],
      skipDuplicates: true,
    })
  })

  it('updates lastActivityAt for a later event in the same session', async () => {
    vi.mocked(prisma.session.findUnique).mockResolvedValue(
      existingSession as never,
    )
    vi.mocked(prisma.session.updateMany).mockResolvedValue({ count: 1 })
    vi.mocked(prisma.session.findUniqueOrThrow).mockResolvedValue({
      ...existingSession,
      lastActivityAt: new Date(activity.timestamp),
    } as never)

    await registerSessionActivity(activity)

    expect(prisma.session.updateMany).toHaveBeenCalledWith({
      where: {
        id: activity.sessionId,
        lastActivityAt: { lt: new Date(activity.timestamp) },
      },
      data: { lastActivityAt: new Date(activity.timestamp) },
    })
  })

  it('preserves the initial referrer for later events', async () => {
    const laterActivity = {
      ...activity,
      timestamp: '2026-11-26T10:30:00Z',
      referrerDomain: 'bing.com',
    }

    vi.mocked(prisma.session.findUnique).mockResolvedValue(
      existingSession as never,
    )
    vi.mocked(prisma.session.updateMany).mockResolvedValue({ count: 1 })
    vi.mocked(prisma.session.findUniqueOrThrow).mockResolvedValue({
      ...existingSession,
      lastActivityAt: new Date(laterActivity.timestamp),
    } as never)

    const result = await registerSessionActivity(laterActivity)

    expect(prisma.session.updateMany).toHaveBeenCalledWith({
      where: {
        id: activity.sessionId,
        lastActivityAt: { lt: new Date(laterActivity.timestamp) },
      },
      data: { lastActivityAt: new Date(laterActivity.timestamp) },
    })
    expect(result.referrerDomain).toBe('google.com')
  })

  it('does not move lastActivityAt backwards for an older event', async () => {
    const sessionWithRecentActivity = {
      ...existingSession,
      lastActivityAt: new Date('2026-11-26T11:00:00Z'),
    }

    vi.mocked(prisma.session.findUnique).mockResolvedValue(
      sessionWithRecentActivity as never,
    )

    const result = await registerSessionActivity(activity)

    expect(prisma.session.updateMany).not.toHaveBeenCalled()
    expect(result).toEqual(sessionWithRecentActivity)
  })

  it('rejects a session associated with a different website', async () => {
    vi.mocked(prisma.session.findUnique).mockResolvedValue({
      ...existingSession,
      websiteId: 'another-site',
    } as never)

    await expect(registerSessionActivity(activity)).rejects.toBeInstanceOf(
      SessionWebsiteConflictError,
    )

    expect(prisma.session.updateMany).not.toHaveBeenCalled()
  })
})
