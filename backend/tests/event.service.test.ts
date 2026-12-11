import { beforeEach, describe, expect, it, vi } from 'vitest'
import { prisma } from '../src/db/prisma.js'
import {
  collectEvent,
  InvalidEventError,
  UnknownWebsiteError,
} from '../src/events/event.service.js'
import { registerSessionActivity } from '../src/sessions/session.service.js'
import { Prisma } from '../src/generated/prisma/client.js'
import { DuplicateEventError } from '../src/events/event.service.js'

vi.mock('../src/db/prisma.js', () => ({
  prisma: {
    $transaction: vi.fn(),
  },
}))

vi.mock('../src/sessions/session.service.js', () => ({
  registerSessionActivity: vi.fn(),
  SessionWebsiteConflictError: class SessionWebsiteConflictError extends Error {},
}))

const validEvent = {
  eventId: '550e8400-e29b-41d4-a716-446655440000',
  websiteId: 'demo-store',
  sessionId: '650e8400-e29b-41d4-a716-446655440000',
  eventType: 'page_view',
  path: '/products',
  referrerDomain: 'google.com',
  timestamp: '2026-11-26T10:00:00Z',
}

const tx = {
  website: {
    findUnique: vi.fn(),
  },
  event: {
    create: vi.fn(),
  },
}

describe('collectEvent', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    vi.mocked(prisma.$transaction).mockImplementation(async (callback) =>
      callback(tx as never),
    )
  })

  it('rejects an invalid payload before opening a transaction', async () => {
    await expect(collectEvent({})).rejects.toBeInstanceOf(InvalidEventError)

    expect(prisma.$transaction).not.toHaveBeenCalled()
  })

  it.each([
    ['email in a route', { ...validEvent, path: '/contact/person@example.com' }],
    ['phone number in a route', { ...validEvent, path: '/contact/+40722123456' }],
    [
      'percent-encoded email in a route',
      { ...validEvent, path: '/contact/person%40example.com' },
    ],
    ['an extra personal field', { ...validEvent, email: 'person@example.com' }],
    [
      'a full referrer URL',
      { ...validEvent, referrerDomain: 'https://google.com/search?q=secret' },
    ],
  ])(
    'does not open a database transaction for invalid privacy payloads (%s)',
    async (_description, payload) => {
      await expect(collectEvent(payload)).rejects.toBeInstanceOf(
        InvalidEventError,
      )

      expect(prisma.$transaction).not.toHaveBeenCalled()
    },
  )

  it('rejects a duplicate event ID', async () => {
    tx.website.findUnique.mockResolvedValue({ id: validEvent.websiteId })
    tx.event.create.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
        code: 'P2002',
        clientVersion: '7.10.1',
      }),
    )

    await expect(collectEvent(validEvent)).rejects.toBeInstanceOf(
      DuplicateEventError,
    )
  })
  it('rejects an event for an unknown website', async () => {
    tx.website.findUnique.mockResolvedValue(null)

    await expect(collectEvent(validEvent)).rejects.toBeInstanceOf(
      UnknownWebsiteError,
    )

    expect(tx.event.create).not.toHaveBeenCalled()
  })

  it('updates the session and saves the event in a transaction', async () => {
    tx.website.findUnique.mockResolvedValue({ id: validEvent.websiteId })
    tx.event.create.mockResolvedValue({
      id: validEvent.eventId,
      receivedAt: new Date('2026-11-26T10:00:01Z'),
    })

    const result = await collectEvent(validEvent)

    expect(registerSessionActivity).toHaveBeenCalledWith(validEvent, tx)
    expect(tx.event.create).toHaveBeenCalledWith({
      data: {
        id: validEvent.eventId,
        sessionId: validEvent.sessionId,
        eventType: validEvent.eventType,
        path: validEvent.path,
        timestamp: new Date(validEvent.timestamp),
      },
    })
    expect(result.id).toBe(validEvent.eventId)
    expect(result.websiteId).toBe(validEvent.websiteId)
  })
})
