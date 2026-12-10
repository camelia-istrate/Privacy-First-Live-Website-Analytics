import request from 'supertest'
import { afterEach, expect, it, vi } from 'vitest'
import app from '../src/app.js'
import { getRealtimeStatistics } from '../src/realtime/realtime-statistics.service.js'

const now = new Date('2026-12-10T12:05:30.000Z')

afterEach(() => vi.restoreAllMocks())

it('counts distinct sessions, fills UTC minute buckets, and limits the public event list', async () => {
  const events = Array.from({ length: 11 }, (_, index) => ({
    sessionId: index === 0 ? 'another-session' : 'same-session',
    eventType: 'page_view',
    path: `/page-${index}`,
    receivedAt:
      index < 10
        ? new Date(now.getTime() - (index + 1) * 1000)
        : new Date('2026-12-10T12:00:30.000Z'),
  }))
  const findMany = vi.fn().mockResolvedValue(events)

  const result = await getRealtimeStatistics('demo-store', now, {
    event: { findMany },
  })
  expect(findMany).toHaveBeenCalledWith({
    where: {
      receivedAt: { gte: new Date('2026-12-10T12:00:30.000Z'), lt: now },
      session: { websiteId: 'demo-store' },
    },
    orderBy: [{ receivedAt: 'desc' }, { id: 'desc' }],
    select: { sessionId: true, eventType: true, path: true, receivedAt: true },
  })
  expect(result.activeSessions).toBe(2)
  expect(result.totalEvents).toBe(11)
  expect(result.eventsPerMinute.map(({ count }) => count)).toEqual([
    1, 0, 0, 0, 0, 10,
  ])
  expect(result.recentEvents).toEqual(
    events.slice(0, 10).map(({ eventType, path, receivedAt }) => ({
      eventType,
      path,
      receivedAt: receivedAt.toISOString(),
    })),
  )
})

it('returns five zero buckets when an empty window ends on a minute boundary', async () => {
  const findMany = vi.fn().mockResolvedValue([])
  const result = await getRealtimeStatistics(
    'demo-store',
    new Date('2026-12-10T12:05:00Z'),
    {
      event: { findMany },
    },
  )

  expect(result.activeSessions).toBe(0)
  expect(result.totalEvents).toBe(0)
  expect(result.recentEvents).toEqual([])
  expect(result.eventsPerMinute).toEqual(
    [0, 1, 2, 3, 4].map((minute) => ({
      minute: `2026-12-10T12:0${minute}:00.000Z`,
      count: 0,
    })),
  )
})

it.each(['?websiteId=one&websiteId=two', '?websiteId=invalid%20site'])(
  'returns a validation error for %s',
  async (query) => {
    const response = await request(app).get(`/api/analytics/realtime${query}`)
    expect(response.status).toBe(400)
    expect(response.body.error.code).toBe('VALIDATION_ERROR')
  },
)
