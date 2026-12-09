import request from 'supertest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import app from '../src/app.js'
import { getConversionFunnel } from '../src/funnels/funnel.service.js'

vi.mock('../src/funnels/funnel.service.js', () => ({
  getConversionFunnel: vi.fn(),
}))

const service = vi.mocked(getConversionFunnel)
const route = '/api/analytics/funnel'
const eventTypes = [
  'page_view',
  'product_view',
  'add_to_cart',
  'checkout_started',
  'purchase',
] as const

afterEach(() => {
  vi.restoreAllMocks()
  service.mockReset()
})

describe('GET /api/analytics/funnel', () => {
  it('uses the default site and seven-day window and returns all empty steps', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-09T12:00:00Z'))
    const data = {
      steps: eventTypes.map((eventType) => ({
        eventType,
        sessions: 0,
        dropOffRate: null,
      })),
      conversionRate: null,
    }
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

  it('uses explicit filters and returns conversion and drop-off rates', async () => {
    const counts = [5, 4, 3, 2, 1]
    const rates = [null, 20, 25, 100 / 3, 50]
    const data = {
      steps: eventTypes.map((eventType, index) => ({
        eventType,
        sessions: counts[index],
        dropOffRate: rates[index],
      })),
      conversionRate: 20,
    }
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
