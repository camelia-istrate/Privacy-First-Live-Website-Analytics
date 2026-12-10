import { describe, expect, it, vi } from 'vitest'
import { getConversionFunnel } from '../src/funnels/funnel.service.js'

vi.mock('../src/db/prisma.js', () => ({ prisma: {} }))

const filters = {
  websiteId: 'demo-store',
  from: new Date('2026-12-08T10:00:00Z'),
  to: new Date('2026-12-08T11:01:00Z'),
}

describe('getConversionFunnel', () => {
  it('does not count a purchase before checkout when no later purchase occurs', async () => {
    const findMany = vi
      .fn()
      .mockResolvedValue(
        [
          'page_view',
          'product_view',
          'add_to_cart',
          'purchase',
          'checkout_started',
        ].map((eventType) => ({ sessionId: 'a', eventType })),
      )
    const result = await getConversionFunnel(filters, { event: { findMany } })

    expect(result.steps.map(({ sessions }) => sessions)).toEqual([
      1, 1, 1, 1, 0,
    ])
    expect(result.steps[4].dropOffRate).toBe(100)
    expect(result.conversionRate).toBe(0)
  })

  it('filters by site, session and event timestamps and requests deterministic ordering', async () => {
    const findMany = vi.fn().mockResolvedValue([])
    await getConversionFunnel(filters, { event: { findMany } })

    expect(findMany).toHaveBeenCalledWith({
      where: {
        eventType: {
          in: [
            'page_view',
            'product_view',
            'add_to_cart',
            'checkout_started',
            'purchase',
          ],
        },
        timestamp: { lt: filters.to },
        session: {
          websiteId: filters.websiteId,
          startedAt: { gte: filters.from, lt: filters.to },
        },
      },
      orderBy: [{ timestamp: 'asc' }, { receivedAt: 'asc' }, { id: 'asc' }],
      select: { sessionId: true, eventType: true },
    })
  })

  it('counts each ordered step once per session and ignores steps reached too early', async () => {
    const findMany = vi.fn().mockResolvedValue([
      { sessionId: 'a', eventType: 'page_view' },
      { sessionId: 'b', eventType: 'page_view' },
      { sessionId: 'c', eventType: 'product_view' },
      { sessionId: 'a', eventType: 'page_view' },
      { sessionId: 'a', eventType: 'purchase' },
      { sessionId: 'a', eventType: 'product_view' },
      { sessionId: 'b', eventType: 'add_to_cart' },
      { sessionId: 'b', eventType: 'product_view' },
      { sessionId: 'a', eventType: 'add_to_cart' },
      { sessionId: 'a', eventType: 'page_view' },
      { sessionId: 'a', eventType: 'checkout_started' },
      { sessionId: 'a', eventType: 'purchase' },
      { sessionId: 'a', eventType: 'purchase' },
    ])

    await expect(
      getConversionFunnel(filters, { event: { findMany } }),
    ).resolves.toEqual({
      steps: [
        { eventType: 'page_view', sessions: 2, dropOffRate: null },
        { eventType: 'product_view', sessions: 2, dropOffRate: 0 },
        { eventType: 'add_to_cart', sessions: 1, dropOffRate: 50 },
        { eventType: 'checkout_started', sessions: 1, dropOffRate: 0 },
        { eventType: 'purchase', sessions: 1, dropOffRate: 0 },
      ],
      conversionRate: 50,
    })
  })

  it('returns unavailable rates when no sessions enter the funnel', async () => {
    const findMany = vi.fn().mockResolvedValue([])
    const result = await getConversionFunnel(filters, { event: { findMany } })

    expect(result.steps.map(({ sessions }) => sessions)).toEqual([
      0, 0, 0, 0, 0,
    ])
    expect(result.steps.map(({ dropOffRate }) => dropOffRate)).toEqual([
      null,
      null,
      null,
      null,
      null,
    ])
    expect(result.conversionRate).toBeNull()
  })

  it('distinguishes zero conversion from unavailable rates on later steps', async () => {
    const findMany = vi
      .fn()
      .mockResolvedValue([{ sessionId: 'a', eventType: 'page_view' }])
    const result = await getConversionFunnel(filters, { event: { findMany } })

    expect(result.steps.map(({ dropOffRate }) => dropOffRate)).toEqual([
      null,
      100,
      null,
      null,
      null,
    ])
    expect(result.conversionRate).toBe(0)
  })
})
