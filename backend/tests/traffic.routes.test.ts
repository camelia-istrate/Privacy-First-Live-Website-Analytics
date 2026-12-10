import request from 'supertest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import app from '../src/app.js'
import {
  getPageViewsOverTime,
  getReferrerAnalytics,
  getTopPages,
  getTrafficOverview,
} from '../src/traffic/traffic.service.js'

vi.mock('../src/traffic/traffic.service.js', () => ({
  getPageViewsOverTime: vi.fn(),
  getReferrerAnalytics: vi.fn(),
  getTopPages: vi.fn(),
  getTrafficOverview: vi.fn(),
}))

const service = vi.mocked(getPageViewsOverTime)
const topPagesService = vi.mocked(getTopPages)
const referrersService = vi.mocked(getReferrerAnalytics)
const overviewService = vi.mocked(getTrafficOverview)
const overviewRoute = '/api/analytics/overview'
const route = '/api/analytics/pageviews'
const topPagesRoute = '/api/analytics/pages'
const referrersRoute = '/api/analytics/referrers'

afterEach(() => {
  vi.restoreAllMocks()
  service.mockReset()
  topPagesService.mockReset()
  referrersService.mockReset()
  overviewService.mockReset()
})

describe('GET /api/analytics/overview', () => {
  it('uses the default site and seven-day window', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-09T12:00:00Z'))
    overviewService.mockResolvedValue({ pageViews: 19, sessions: 5 })

    const response = await request(app).get(overviewRoute)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      success: true,
      data: { pageViews: 19, sessions: 5 },
    })
    expect(overviewService).toHaveBeenCalledWith({
      websiteId: 'demo-store',
      from: new Date('2026-12-02T12:00:00Z'),
      to: new Date('2026-12-09T12:00:00Z'),
    })
  })

  it('uses explicit filters and returns the synthetic traffic counts', async () => {
    overviewService.mockResolvedValue({ pageViews: 19, sessions: 5 })

    const response = await request(app).get(overviewRoute).query({
      websiteId: 'demo-store',
      from: '2026-12-08T10:00:00Z',
      to: '2026-12-08T11:01:00Z',
    })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      success: true,
      data: { pageViews: 19, sessions: 5 },
    })
    expect(overviewService).toHaveBeenCalledWith({
      websiteId: 'demo-store',
      from: new Date('2026-12-08T10:00:00Z'),
      to: new Date('2026-12-08T11:01:00Z'),
    })
  })

  it.each([
    'websiteId=invalid%20site',
    'from=2026-12-01',
    'from=2026-12-02T00:00:00Z&to=2026-12-01T00:00:00Z',
    'from=2026-12-01T00:00:00Z&to=2026-12-01T00:00:00Z',
  ])('rejects invalid filters (%s)', async (query) => {
    const response = await request(app).get(`${overviewRoute}?${query}`)

    expect(response.status).toBe(400)
    expect(response.body).toMatchObject({
      success: false,
      error: { code: 'VALIDATION_ERROR' },
    })
    expect(overviewService).not.toHaveBeenCalled()
  })
})

describe('GET /api/analytics/pageviews', () => {
  it('uses the default site and seven-day window', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-09T12:00:00Z'))
    const data = [
      { date: '2026-12-08', pageViews: 5 },
      { date: '2026-12-09', pageViews: 0 },
    ]
    service.mockResolvedValue(data)

    const response = await request(app).get(route)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ success: true, data })
    expect(service).toHaveBeenCalledWith({
      websiteId: 'demo-store',
      from: new Date('2026-12-02T12:00:00Z'),
      to: new Date('2026-12-09T12:00:00Z'),
    })
  })

  it('uses explicit filters and returns the page view data', async () => {
    const data = [{ date: '2026-12-01', pageViews: 12 }]
    service.mockResolvedValue(data)

    const response = await request(app).get(route).query({
      websiteId: 'another-store',
      from: '2026-12-01T10:00:00+02:00',
      to: '2026-12-02T08:00:00Z',
    })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ success: true, data })
    expect(service).toHaveBeenCalledWith({
      websiteId: 'another-store',
      from: new Date('2026-12-01T08:00:00Z'),
      to: new Date('2026-12-02T08:00:00Z'),
    })
  })

  it.each([
    'websiteId=invalid%20site',
    'from=2026-12-01',
    'from=2026-12-02T00:00:00Z&to=2026-12-01T00:00:00Z',
    'from=2026-12-01T00:00:00Z&to=2026-12-01T00:00:00Z',
    'limit=3',
  ])('rejects invalid filters (%s)', async (query) => {
    const response = await request(app).get(`${route}?${query}`)

    expect(response.status).toBe(400)
    expect(response.body).toMatchObject({
      success: false,
      error: { code: 'VALIDATION_ERROR' },
    })
    expect(service).not.toHaveBeenCalled()
  })
})

describe('GET /api/analytics/pages', () => {
  it('uses the default site, seven-day window, and limit', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-09T12:00:00Z'))
    const pages = [{ path: '/products', pageViews: 5 }]
    topPagesService.mockResolvedValue(pages)

    const response = await request(app).get(topPagesRoute)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ success: true, data: { pages } })
    expect(topPagesService).toHaveBeenCalledWith(
      {
        websiteId: 'demo-store',
        from: new Date('2026-12-02T12:00:00Z'),
        to: new Date('2026-12-09T12:00:00Z'),
      },
      10,
    )
  })

  it('uses explicit filters and limit and returns the top pages', async () => {
    const pages = [{ path: '/products', pageViews: 12 }]
    topPagesService.mockResolvedValue(pages)

    const response = await request(app).get(topPagesRoute).query({
      websiteId: 'another-store',
      from: '2026-12-01T10:00:00+02:00',
      to: '2026-12-02T08:00:00Z',
      limit: '3',
    })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ success: true, data: { pages } })
    expect(topPagesService).toHaveBeenCalledWith(
      {
        websiteId: 'another-store',
        from: new Date('2026-12-01T08:00:00Z'),
        to: new Date('2026-12-02T08:00:00Z'),
      },
      3,
    )
  })

  it.each([
    'websiteId=invalid%20site',
    'from=2026-12-01',
    'from=2026-12-02T00:00:00Z&to=2026-12-01T00:00:00Z',
    'from=2026-12-01T00:00:00Z&to=2026-12-01T00:00:00Z',
    'limit=0',
    'limit=101',
    'limit=abc',
    'limit=1.5',
  ])('rejects invalid filters (%s)', async (query) => {
    const response = await request(app).get(`${topPagesRoute}?${query}`)

    expect(response.status).toBe(400)
    expect(response.body).toMatchObject({
      success: false,
      error: { code: 'VALIDATION_ERROR' },
    })
    expect(topPagesService).not.toHaveBeenCalled()
  })
})

describe('GET /api/analytics/referrers', () => {
  it('uses the default site and seven-day window', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-09T12:00:00Z'))
    const referrers = [
      { source: 'Direct / Unknown', sessions: 3, percentage: 60 },
      { source: 'google.com', sessions: 2, percentage: 40 },
    ]
    referrersService.mockResolvedValue(referrers)

    const response = await request(app).get(referrersRoute)

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ success: true, data: { referrers } })
    expect(referrersService).toHaveBeenCalledWith({
      websiteId: 'demo-store',
      from: new Date('2026-12-02T12:00:00Z'),
      to: new Date('2026-12-09T12:00:00Z'),
    })
  })

  it('uses explicit filters and returns the referrer distribution', async () => {
    const referrers = [{ source: 'google.com', sessions: 4, percentage: 100 }]
    referrersService.mockResolvedValue(referrers)

    const response = await request(app).get(referrersRoute).query({
      websiteId: 'another-store',
      from: '2026-12-01T10:00:00+02:00',
      to: '2026-12-02T08:00:00Z',
    })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ success: true, data: { referrers } })
    expect(referrersService).toHaveBeenCalledWith({
      websiteId: 'another-store',
      from: new Date('2026-12-01T08:00:00Z'),
      to: new Date('2026-12-02T08:00:00Z'),
    })
  })

  it.each([
    'websiteId=invalid%20site',
    'from=2026-12-01',
    'from=2026-12-02T00:00:00Z&to=2026-12-01T00:00:00Z',
    'from=2026-12-01T00:00:00Z&to=2026-12-01T00:00:00Z',
    'limit=3',
  ])('rejects invalid filters (%s)', async (query) => {
    const response = await request(app).get(`${referrersRoute}?${query}`)

    expect(response.status).toBe(400)
    expect(response.body).toMatchObject({
      success: false,
      error: { code: 'VALIDATION_ERROR' },
    })
    expect(referrersService).not.toHaveBeenCalled()
  })
})
