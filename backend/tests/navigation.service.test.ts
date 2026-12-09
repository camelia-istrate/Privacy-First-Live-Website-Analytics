import { describe, expect, it, vi } from 'vitest'
import { getNavigationPaths } from '../src/navigation/navigation.service.js'

vi.mock('../src/db/prisma.js', () => ({ prisma: {} }))

const filters = {
  websiteId: 'demo-store',
  from: new Date('2026-12-08T10:00:00Z'),
  to: new Date('2026-12-09T10:00:00Z'),
}

describe('getNavigationPaths', () => {
  it('selects page views for sessions in the half-open interval and requests deterministic ordering', async () => {
    const findMany = vi.fn().mockResolvedValue([])

    await expect(
      getNavigationPaths(filters, { event: { findMany } }),
    ).resolves.toEqual([])
    expect(findMany).toHaveBeenCalledWith({
      where: {
        eventType: 'page_view',
        timestamp: { lt: filters.to },
        session: {
          websiteId: filters.websiteId,
          startedAt: { gte: filters.from, lt: filters.to },
        },
      },
      orderBy: [{ timestamp: 'asc' }, { receivedAt: 'asc' }, { id: 'asc' }],
      select: { sessionId: true, path: true },
    })
  })

  it('groups identical paths across interleaved sessions and returns their last observed page', async () => {
    const findMany = vi.fn().mockResolvedValue([
      { sessionId: 'a', path: '/' },
      { sessionId: 'b', path: '/' },
      { sessionId: 'c', path: '/' },
      { sessionId: 'a', path: '/products' },
      { sessionId: 'c', path: '/products' },
      { sessionId: 'b', path: '/products' },
      { sessionId: 'a', path: '/cart' },
      { sessionId: 'b', path: '/cart' },
    ])

    await expect(
      getNavigationPaths(filters, { event: { findMany } }),
    ).resolves.toEqual([
      {
        path: ['/', '/products', '/cart'],
        sessionCount: 2,
        lastObservedPage: '/cart',
      },
      {
        path: ['/', '/products'],
        sessionCount: 1,
        lastObservedPage: '/products',
      },
    ])
  })

  it('keeps repeat visits and distinguishes paths consisting of the same pages in different orders', async () => {
    const findMany = vi.fn().mockResolvedValue([
      { sessionId: 'a', path: '/products' },
      { sessionId: 'b', path: '/cart' },
      { sessionId: 'a', path: '/cart' },
      { sessionId: 'b', path: '/products' },
      { sessionId: 'b', path: '/products' },
      { sessionId: 'a', path: '/products' },
    ])

    await expect(
      getNavigationPaths(filters, { event: { findMany } }),
    ).resolves.toEqual([
      {
        path: ['/products', '/cart', '/products'],
        sessionCount: 1,
        lastObservedPage: '/products',
      },
      {
        path: ['/cart', '/products', '/products'],
        sessionCount: 1,
        lastObservedPage: '/products',
      },
    ])
  })
})
