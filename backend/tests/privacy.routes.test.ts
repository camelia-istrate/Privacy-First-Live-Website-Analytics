import express from 'express'
import request from 'supertest'
import { describe, expect, it } from 'vitest'
import app from '../src/app.js'
import { createPrivacyAuditTracker } from '../src/privacy/privacy.audit.js'
import { getDataRetentionDays } from '../src/retention/retention.config.js'

describe('GET /api/privacy/status', () => {
  it('returns the effective retention period and collection rules', async () => {
    const response = await request(app).get('/api/privacy/status')

    expect(response.status).toBe(200)
    expect(response.body).toEqual({
      success: true,
      data: {
        retention: { days: getDataRetentionDays() },
        collection: {
          allowedEventTypes: [
            'page_view',
            'product_view',
            'add_to_cart',
            'remove_from_cart',
            'checkout_started',
            'purchase',
          ],
          maxPayloadBytes: 8192,
          path: {
            queryParametersAllowed: false,
            fragmentsAllowed: false,
            emailAddressesAllowed: false,
            phoneNumbersAllowed: false,
            malformedEncodingAllowed: false,
          },
          referrer: {
            hostnameOnly: true,
            normalizedToLowercase: true,
            emailAddressesAllowed: false,
            phoneNumbersAllowed: false,
          },
        },
      },
    })
  })
})

describe('GET /api/privacy/audit', () => {
  it('reports aggregate collector requests without payload data', async () => {
    const before = await request(app).get('/api/privacy/audit')
    const rejected = await request(app).post('/api/events').send({ invalid: true })
    const response = await request(app).get('/api/privacy/audit')

    expect(rejected.status).toBe(400)
    expect(response.status).toBe(200)
    expect(response.body.success).toBe(true)
    expect(response.body.data).toEqual({
      acceptedEvents: before.body.data.acceptedEvents,
      rejectedEvents: before.body.data.rejectedEvents + 1,
      scope: 'since_process_start',
      storage: 'in_memory',
    })
    expect(JSON.stringify(response.body)).not.toContain('invalid')
  })
})

describe('collector audit tracker', () => {
  it('counts accepted and rejected collector responses, but not server errors', async () => {
    const tracker = createPrivacyAuditTracker()
    const testApp = express()
    testApp.use('/api/events', tracker.middleware)
    testApp.post('/api/events/accepted', (_request, response) =>
      response.sendStatus(201),
    )
    testApp.post('/api/events/rejected', (_request, response) =>
      response.sendStatus(400),
    )
    testApp.post('/api/events/error', (_request, response) =>
      response.sendStatus(500),
    )

    await request(testApp).post('/api/events/accepted')
    await request(testApp).post('/api/events/rejected')
    await request(testApp).post('/api/events/error')

    expect(tracker.getCounters()).toEqual({
      acceptedEvents: 1,
      rejectedEvents: 1,
    })
  })
})
