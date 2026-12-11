import request from 'supertest'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { subscribeToAnalytics } from '../src/realtime/realtime.service.js'

const mocks = vi.hoisted(() => {
  class InvalidEventError extends Error {}
  class UnknownWebsiteError extends Error {}
  class DuplicateEventError extends Error {}
  class SessionWebsiteConflictError extends Error {}

  return {
    collectEvent: vi.fn(),
    InvalidEventError,
    UnknownWebsiteError,
    DuplicateEventError,
    SessionWebsiteConflictError,
  }
})

vi.mock('../src/events/event.service.js', () => ({
  collectEvent: mocks.collectEvent,
  InvalidEventError: mocks.InvalidEventError,
  UnknownWebsiteError: mocks.UnknownWebsiteError,
  DuplicateEventError: mocks.DuplicateEventError,
}))

vi.mock('../src/sessions/session.service.js', () => ({
  SessionWebsiteConflictError: mocks.SessionWebsiteConflictError,
}))

import app from '../src/app.js'

describe('POST /api/events', () => {
  const subscriber = vi.fn()
  const otherSubscriber = vi.fn()
  let unsubscribe: () => void
  let unsubscribeOther: () => void

  beforeEach(() => {
    vi.clearAllMocks()
    unsubscribe = subscribeToAnalytics('demo-store', subscriber)
    unsubscribeOther = subscribeToAnalytics('other-store', otherSubscriber)
  })

  afterEach(() => {
    unsubscribe()
    unsubscribeOther()
  })

  it('returns 201 when the event is collected', async () => {
    mocks.collectEvent.mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440000',
      receivedAt: new Date('2026-11-26T10:00:01Z'),
      websiteId: 'demo-store',
    })

    const response = await request(app).post('/api/events').send({
      eventId: '550e8400-e29b-41d4-a716-446655440000',
      websiteId: 'demo-store',
      sessionId: '650e8400-e29b-41d4-a716-446655440000',
      eventType: 'page_view',
      path: '/products',
      referrerDomain: 'google.com',
      timestamp: '2026-11-26T10:00:00Z',
    })

    expect(response.status).toBe(201)
    expect(response.body).toEqual({
      success: true,
      data: {
        eventId: '550e8400-e29b-41d4-a716-446655440000',
        receivedAt: '2026-11-26T10:00:01.000Z',
      },
    })
    expect(subscriber).toHaveBeenCalledExactlyOnceWith(
      'event: analytics_updated\ndata: {"websiteId":"demo-store"}\n\n',
    )
    expect(otherSubscriber).not.toHaveBeenCalled()
  })

  it('still returns 201 if the SSE notifier throws', async () => {
    mocks.collectEvent.mockResolvedValue({
      id: '550e8400-e29b-41d4-a716-446655440000',
      receivedAt: new Date('2026-11-26T10:00:01Z'),
      websiteId: 'demo-store',
    })
    const failingSubscriber = vi.fn(() => {
      throw new Error('Stream closed')
    })
    const unsubscribeFailing = subscribeToAnalytics(
      'demo-store',
      failingSubscriber,
    )

    try {
      const response = await request(app).post('/api/events').send({})
      expect(response.status).toBe(201)
      expect(failingSubscriber).toHaveBeenCalledOnce()
    } finally {
      unsubscribeFailing()
    }
  })

  it('does not notify when storage fails', async () => {
    mocks.collectEvent.mockRejectedValue(new Error('Database unavailable'))
    const response = await request(app).post('/api/events').send({})

    expect(response.status).toBe(500)
    expect(subscriber).not.toHaveBeenCalled()
  })

  it('returns 400 for an invalid payload', async () => {
    mocks.collectEvent.mockRejectedValue(new mocks.InvalidEventError())

    const response = await request(app).post('/api/events').send({})

    expect(response.status).toBe(400)
    expect(subscriber).not.toHaveBeenCalled()
    expect(response.body).toEqual({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid event payload',
      },
    })
  })

  it('does not echo or log rejected personal data', async () => {
    const sensitiveValue = 'person@example.com'
    mocks.collectEvent.mockRejectedValue(new mocks.InvalidEventError())
    const log = vi.spyOn(console, 'log').mockImplementation(() => {})
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    try {
      const response = await request(app)
        .post('/api/events')
        .send({
          eventId: '550e8400-e29b-41d4-a716-446655440000',
          websiteId: 'demo-store',
          sessionId: '650e8400-e29b-41d4-a716-446655440000',
          eventType: 'page_view',
          path: `/contact/${sensitiveValue}`,
          referrerDomain: 'google.com',
          timestamp: '2026-11-26T10:00:00Z',
        })

      expect(response.status).toBe(400)
      expect(response.text).not.toContain(sensitiveValue)
      expect(log).not.toHaveBeenCalled()
      expect(error).not.toHaveBeenCalled()
    } finally {
      log.mockRestore()
      error.mockRestore()
    }
  })

  it('rejects request bodies larger than the configured limit without echoing content', async () => {
    const sensitiveValue = 'person@example.com'
    const response = await request(app)
      .post('/api/events')
      .set('Content-Type', 'application/json')
      .send(JSON.stringify({ value: sensitiveValue.repeat(600) }))

    expect(response.status).toBe(413)
    expect(response.body).toEqual({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload too large',
      },
    })
    expect(response.text).not.toContain(sensitiveValue)
    expect(mocks.collectEvent).not.toHaveBeenCalled()
  })

  it('returns a standard error for malformed JSON without echoing the body', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Content-Type', 'application/json')
      .send('{ invalid json')

    expect(response.status).toBe(400)
    expect(response.body).toEqual({
      success: false,
      error: { code: 'INVALID_JSON', message: 'Invalid JSON request body' },
    })
    expect(response.text).not.toContain('invalid json')
    expect(mocks.collectEvent).not.toHaveBeenCalled()
  })

  it('returns 404 when the website does not exist', async () => {
    mocks.collectEvent.mockRejectedValue(new mocks.UnknownWebsiteError())

    const response = await request(app).post('/api/events').send({})

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('WEBSITE_NOT_FOUND')
  })

  it('returns 409 for a duplicate event', async () => {
    mocks.collectEvent.mockRejectedValue(new mocks.DuplicateEventError())

    const response = await request(app).post('/api/events').send({})

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('DUPLICATE_EVENT')
    expect(subscriber).not.toHaveBeenCalled()
  })

  it('returns 409 when the session belongs to another website', async () => {
    mocks.collectEvent.mockRejectedValue(
      new mocks.SessionWebsiteConflictError(),
    )

    const response = await request(app).post('/api/events').send({})

    expect(response.status).toBe(409)
    expect(response.body.error.code).toBe('SESSION_WEBSITE_CONFLICT')
  })
})
