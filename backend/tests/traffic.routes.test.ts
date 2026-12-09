import request from 'supertest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import app from '../src/app.js'
import { getPageViewsOverTime } from '../src/traffic/traffic.service.js'

vi.mock('../src/traffic/traffic.service.js', () => ({
  getPageViewsOverTime: vi.fn(),
  getTrafficOverview: vi.fn(),
}))

const service = vi.mocked(getPageViewsOverTime)
const route = '/api/analytics/pageviews'

afterEach(() => {
  vi.restoreAllMocks()
  service.mockReset()
})

describe('GET /api/analytics/pageviews', () => {
  it('uses the default site and seven-day window', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(
      Date.parse('2026-12-09T12:00:00Z'),
    )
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