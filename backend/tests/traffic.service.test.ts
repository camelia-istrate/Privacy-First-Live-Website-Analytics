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

  it('matches the synthetic dataset for sessions started in the selected interval', async () => {
    const syntheticFilters = {
      websiteId: 'demo-store',
      from: new Date('2026-12-08T10:00:00Z'),
      to: new Date('2026-12-08T11:01:00Z'),
    }
    const eventCount = vi.fn().mockResolvedValue(19)
    const sessionCount = vi.fn().mockResolvedValue(5)

    await expect(
      getTrafficOverview(syntheticFilters, {
        event: { count: eventCount },
        session: { count: sessionCount },
      } as never),
    ).resolves.toEqual({ pageViews: 19, sessions: 5 })

    expect(eventCount).toHaveBeenCalledWith({
      where: {
        eventType: 'page_view',
        timestamp: {
          gte: syntheticFilters.from,
          lt: syntheticFilters.to,
        },
        session: { websiteId: 'demo-store' },
      },
    })
    expect(sessionCount).toHaveBeenCalledWith({
      where: {
        websiteId: 'demo-store',
        startedAt: {
          gte: syntheticFilters.from,
          lt: syntheticFilters.to,
        },
      },
    })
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

  it('matches synthetic page popularity within the selected session interval', async () => {
    const syntheticFilters = {
      websiteId: 'demo-store',
      from: new Date('2026-12-08T10:00:00Z'),
      to: new Date('2026-12-08T11:01:00Z'),
    }
    const groupBy = vi.fn().mockResolvedValue([
      { path: '/', _count: { _all: 5 } },
      { path: '/products', _count: { _all: 4 } },
      { path: '/products/clay-vase', _count: { _all: 4 } },
      { path: '/cart', _count: { _all: 3 } },
      { path: '/checkout', _count: { _all: 2 } },
      { path: '/confirmation', _count: { _all: 1 } },
    ])

    await expect(
      getTopPages(syntheticFilters, 10, { event: { groupBy } } as never),
    ).resolves.toEqual([
      { path: '/', pageViews: 5 },
      { path: '/products', pageViews: 4 },
      { path: '/products/clay-vase', pageViews: 4 },
      { path: '/cart', pageViews: 3 },
      { path: '/checkout', pageViews: 2 },
      { path: '/confirmation', pageViews: 1 },
    ])

    expect(groupBy).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          eventType: 'page_view',
          timestamp: {
            gte: syntheticFilters.from,
            lt: syntheticFilters.to,
          },
          session: { websiteId: 'demo-store' },
        },
      }),
    )
  })
})

describe('getReferrerAnalytics', () => {
  it('matches the synthetic dataset where all selected sessions have no referrer', async () => {
    const groupBy = vi.fn().mockResolvedValue([
      { referrerDomain: null, _count: { _all: 5 } },
    ])

    await expect(
      getReferrerAnalytics(filters, { session: { groupBy } } as never),
    ).resolves.toEqual([
      { source: 'Direct / Unknown', sessions: 5, percentage: 100 },
    ])
  })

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
