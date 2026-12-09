import request from 'supertest'
import { afterEach, describe, expect, it, vi } from 'vitest'
import app from '../src/app.js'
import { getNavigationPaths } from '../src/navigation/navigation.service.js'

vi.mock('../src/navigation/navigation.service.js', () => ({
  getNavigationPaths: vi.fn(),
}))

const service = vi.mocked(getNavigationPaths)
const route = '/api/analytics/paths'

afterEach(() => {
  vi.restoreAllMocks()
  service.mockReset()
})

describe('GET /api/analytics/paths', () => {
  it('uses the default site, seven-day interval, and ten-result limit', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(Date.parse('2026-12-09T12:00:00Z'))
    const paths = Array.from({ length: 11 }, (_, index) => ({
      path: [`/page-${index}`],
      sessionCount: 11 - index,
      lastObservedPage: `/page-${index}`,
    }))
    service.mockResolvedValue(paths)

    const response = await request(app).get(route)
    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      success: true,
      data: { paths: paths.slice(0, 10) },
    })
    expect(service).toHaveBeenCalledWith({
      websiteId: 'demo-store',
      from: new Date('2026-12-02T12:00:00Z'),
      to: new Date('2026-12-09T12:00:00Z'),
    })
  })

  it('passes through explicit filters and returns only the requested number of paths', async () => {
    const paths = [
      { path: ['/', '/cart'], sessionCount: 3, lastObservedPage: '/cart' },
      { path: ['/'], sessionCount: 1, lastObservedPage: '/' },
    ]
    service.mockResolvedValue(paths)
    const response = await request(app).get(route).query({
      websiteId: 'another-store',
      from: '2026-12-01T10:00:00+02:00',
      to: '2026-12-02T08:00:00Z',
      limit: 1,
    })

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      success: true,
      data: { paths: [paths[0]] },
    })
    expect(service).toHaveBeenCalledWith({
      websiteId: 'another-store',
      from: new Date('2026-12-01T08:00:00Z'),
      to: new Date('2026-12-02T08:00:00Z'),
    })
  })

  it.each([
    ['from', '2026-12-01T00:00:00Z'],
    ['to', '2026-12-08T00:00:00Z'],
  ])(
    'derives the missing date when only %s is provided and supports empty results',
    async (field, date) => {
      service.mockResolvedValue([])
      const response = await request(app)
        .get(route)
        .query({ [field]: date, limit: 100 })
      expect(response.status).toBe(200)
      expect(response.body).toEqual({ success: true, data: { paths: [] } })
      expect(service).toHaveBeenCalledWith({
        websiteId: 'demo-store',
        from: new Date('2026-12-01T00:00:00Z'),
        to: new Date('2026-12-08T00:00:00Z'),
      })
    },
  )

  it.each([
    'websiteId=invalid%20site',
    'from=2026-12-01',
    'from=2026-12-02T00:00:00Z&to=2026-12-01T00:00:00Z',
    'from=2026-12-01T00:00:00Z&to=2026-12-01T00:00:00Z',
    'limit=0',
    'limit=101',
    'limit=1.5',
    'limit=1&limit=2',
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
