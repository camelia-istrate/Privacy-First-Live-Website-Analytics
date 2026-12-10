import { describe, expect, it, vi } from 'vitest'
import {
  getPageViewsOverTime,
  getReferrerAnalytics,
  getTopPages,
  getTrafficOverview,
} from '../src/traffic/traffic.service.js'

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

  it('groups page views by UTC date and fills missing dates with zero', async () => {
    const findMany = vi
      .fn()
      .mockResolvedValue([
        { timestamp: new Date('2026-12-10T09:00:00Z') },
        { timestamp: new Date('2026-12-08T10:00:00Z') },
        { timestamp: new Date('2026-12-08T11:00:00Z') },
      ])

    const result = await getPageViewsOverTime(
      {
        websiteId: 'demo-store',
        from: new Date('2026-12-08T00:00:00Z'),
        to: new Date('2026-12-11T00:00:00Z'),
      },
      { event: { findMany } } as never,
    )

    expect(result).toEqual([
      { date: '2026-12-08', pageViews: 2 },
      { date: '2026-12-09', pageViews: 0 },
      { date: '2026-12-10', pageViews: 1 },
    ])

    expect(findMany).toHaveBeenCalledWith({
      where: {
        eventType: 'page_view',
        timestamp: {
          gte: new Date('2026-12-08T00:00:00Z'),
          lt: new Date('2026-12-11T00:00:00Z'),
        },
        session: { websiteId: 'demo-store' },
      },
      select: { timestamp: true },
    })
  })

  it('returns zero page views for every date when there are no events', async () => {
    const findMany = vi.fn().mockResolvedValue([])

    const result = await getPageViewsOverTime(
      {
        websiteId: 'demo-store',
        from: new Date('2026-12-08T00:00:00Z'),
        to: new Date('2026-12-11T00:00:00Z'),
      },
      { event: { findMany } } as never,
    )

    expect(result).toEqual([
      { date: '2026-12-08', pageViews: 0 },
      { date: '2026-12-09', pageViews: 0 },
      { date: '2026-12-10', pageViews: 0 },
    ])
  })

  it('groups page views by path, orders by popularity, and applies the limit', async () => {
    const groupBy = vi.fn().mockResolvedValue([
      { path: '/products', _count: { _all: 12 } },
      { path: '/', _count: { _all: 8 } },
    ])

    const result = await getTopPages(filters, 2, {
      event: { groupBy },
    } as never)

    expect(result).toEqual([
      { path: '/products', pageViews: 12 },
      { path: '/', pageViews: 8 },
    ])
    expect(groupBy).toHaveBeenCalledWith({
      by: ['path'],
      where: {
        eventType: 'page_view',
        timestamp: { gte: filters.from, lt: filters.to },
        session: { websiteId: filters.websiteId },
      },
      _count: { _all: true },
      orderBy: [{ _count: { path: 'desc' } }, { path: 'asc' }],
      take: 2,
    })
  })

  it('returns an empty list when there are no page views', async () => {
    const groupBy = vi.fn().mockResolvedValue([])

    const result = await getTopPages(filters, 10, {
      event: { groupBy },
    } as never)

    expect(result).toEqual([])
  })
})

describe('getReferrerAnalytics', () => {
  it('groups sessions by referrer, labels null sources, and calculates percentages', async () => {
    const groupBy = vi.fn().mockResolvedValue([
      { referrerDomain: 'google.com', _count: { _all: 2 } },
      { referrerDomain: null, _count: { _all: 3 } },
      { referrerDomain: 'example.com', _count: { _all: 1 } },
    ])

    const result = await getReferrerAnalytics(filters, {
      session: { groupBy },
    } as never)

    expect(result).toEqual([
      { source: 'Direct / Unknown', sessions: 3, percentage: 50 },
      { source: 'google.com', sessions: 2, percentage: 33.33 },
      { source: 'example.com', sessions: 1, percentage: 16.67 },
    ])
    expect(groupBy).toHaveBeenCalledWith({
      by: ['referrerDomain'],
      where: {
        websiteId: filters.websiteId,
        startedAt: { gte: filters.from, lt: filters.to },
      },
      _count: { _all: true },
    })
  })

  it('orders tied sources alphabetically and returns an empty list without sessions', async () => {
    const groupBy = vi.fn().mockResolvedValue([
      { referrerDomain: 'google.com', _count: { _all: 2 } },
      { referrerDomain: 'bing.com', _count: { _all: 2 } },
    ])

    const result = await getReferrerAnalytics(filters, {
      session: { groupBy },
    } as never)

    expect(result).toEqual([
      { source: 'bing.com', sessions: 2, percentage: 50 },
      { source: 'google.com', sessions: 2, percentage: 50 },
    ])

    groupBy.mockResolvedValue([])
    await expect(
      getReferrerAnalytics(filters, { session: { groupBy } } as never),
    ).resolves.toEqual([])
  })
})
