import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import { createCollectorRateLimiter } from '../src/security/collector-rate-limit.js'

describe('collector rate limit', () => {
  it('returns a standard 429 response after the configured request limit', async () => {
    const app = express()
    app.use(createCollectorRateLimiter(2))
    app.post('/api/events', (_request, response) => response.sendStatus(201))

    expect((await request(app).post('/api/events')).status).toBe(201)
    expect((await request(app).post('/api/events')).status).toBe(201)

    const limited = await request(app).post('/api/events')

    expect(limited.status).toBe(429)
    expect(limited.body).toEqual({
      success: false,
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many event submissions; try again later',
      },
    })
    expect(limited.headers['ratelimit']).toBeDefined()
  })

  it('does not consume the limit for methods other than POST', async () => {
    const app = express()
    app.use(createCollectorRateLimiter(1))
    app.get('/api/events', (_request, response) => response.sendStatus(204))
    app.options('/api/events', (_request, response) => response.sendStatus(204))
    app.post('/api/events', (_request, response) => response.sendStatus(201))

    expect((await request(app).get('/api/events')).status).toBe(204)
    expect((await request(app).options('/api/events')).status).toBe(204)
    expect((await request(app).post('/api/events')).status).toBe(201)
    expect((await request(app).post('/api/events')).status).toBe(429)
  })
})
