import { describe, expect, it, vi } from 'vitest'
import { getTrafficOverview } from '../src/traffic/traffic.service.js'

vi.mock('../src/db/prisma.js', () => ({ prisma: {} }))

const filters = {
  websiteId: 'demo-store',
  from: new Date('2026-12-08T10:00:00Z'),
  to: new Date('2026-12-08T11:01:00Z'),
}

describe('getTrafficOverview', () => {
  it('counts page views and sessions within the selected interval', async () => {
    const eventCount = vi.fn().mockResolvedValue(19)
    const sessionCount = vi.fn().mockResolvedValue(5)

    const result = await getTrafficOverview(filters, {
      event: { count: eventCount },
      session: { count: sessionCount },
    } as never)

    expect(result).toEqual({ pageViews: 19, sessions: 5 })

    expect(eventCount).toHaveBeenCalledWith({
      where: {
        eventType: 'page_view',
        timestamp: { gte: filters.from, lt: filters.to },
        session: { websiteId: filters.websiteId },
      },
    })

    expect(sessionCount).toHaveBeenCalledWith({
      where: {
        websiteId: filters.websiteId,
        startedAt: { gte: filters.from, lt: filters.to },
      },
    })
  })

  it('returns zero counts when there is no traffic', async () => {
    const eventCount = vi.fn().mockResolvedValue(0)
    const sessionCount = vi.fn().mockResolvedValue(0)

    const result = await getTrafficOverview(filters, {
      event: { count: eventCount },
      session: { count: sessionCount },
    } as never)

    expect(result).toEqual({ pageViews: 0, sessions: 0 })
  })
})
