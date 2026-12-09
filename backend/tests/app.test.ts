import request from 'supertest'
import { describe, expect, it } from 'vitest'
import app from '../src/app.js'

describe('API', () => {
  it('returns a successful health response', async () => {
    const response = await request(app).get('/api/health')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      success: true,
      data: { status: 'ok' },
    })
  })

  it('serves the tracking SDK script', async () => {
    const response = await request(app).get('/tracker.js')

    expect(response.status).toBe(200)
    expect(response.headers['content-type']).toMatch(/javascript/)
    expect(response.text).toContain('window.analytics')
    expect(response.text).toContain('page_view')
  })

  it('returns a standard 404 response for an unknown route', async () => {
    const response = await request(app).get('/api/does-not-exist')

    expect(response.status).toBe(404)
    expect(response.body).toEqual({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Route not found',
      },
    })
  })
})
