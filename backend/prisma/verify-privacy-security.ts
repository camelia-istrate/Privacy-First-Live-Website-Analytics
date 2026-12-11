import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import request from 'supertest'
import app from '../src/app.js'
import { prisma } from '../src/db/prisma.js'

const websiteId = `privacy-check-${randomUUID()}`
const sensitiveMarker = `privacy-${randomUUID()}@example.com`
const sensitivePhone = '+40722123456'
const sensitiveValues = [
  sensitiveMarker,
  sensitiveMarker.replace('@', '%40'),
  encodeURIComponent(sensitiveMarker),
  sensitivePhone,
]
const testEvents = [
  {
    eventId: randomUUID(),
    sessionId: randomUUID(),
    eventType: 'page_view',
    path: `/contact/${sensitiveMarker}`,
    referrerDomain: 'google.com',
  },
  {
    eventId: randomUUID(),
    sessionId: randomUUID(),
    eventType: 'page_view',
    path: `/contact/${sensitivePhone}`,
    referrerDomain: 'google.com',
  },
  {
    eventId: randomUUID(),
    sessionId: randomUUID(),
    eventType: 'page_view',
    path: `/contact/${sensitiveMarker.replace('@', '%40')}`,
    referrerDomain: 'google.com',
  },
  {
    eventId: randomUUID(),
    sessionId: randomUUID(),
    eventType: 'page_view',
    path: `/products?email=${encodeURIComponent(sensitiveMarker)}`,
    referrerDomain: 'google.com',
  },
  {
    eventId: randomUUID(),
    sessionId: randomUUID(),
    eventType: 'page_view',
    path: '/products',
    referrerDomain: `https://google.com/search?q=${encodeURIComponent(
      sensitiveMarker,
    )}`,
  },
  {
    eventId: randomUUID(),
    sessionId: randomUUID(),
    eventType: 'page_view',
    path: '/products',
    referrerDomain: 'google.com',
    email: sensitiveMarker,
  },
]

const logEntries: unknown[][] = []
const originalLog = console.log
const originalWarn = console.warn
const originalError = console.error

console.log = (...args: unknown[]) => logEntries.push(args)
console.warn = (...args: unknown[]) => logEntries.push(args)
console.error = (...args: unknown[]) => logEntries.push(args)

async function main() {
  await prisma.website.create({
    data: {
      id: websiteId,
      name: 'Privacy & Security Verification',
      domain: 'localhost',
    },
  })

  try {
    for (const payload of testEvents) {
      const { eventId, sessionId, ...eventData } = payload
      const response = await request(app)
        .post('/api/events')
        .send({
          eventId,
          websiteId,
          sessionId,
          timestamp: new Date().toISOString(),
          ...eventData,
        })

      assert.equal(response.status, 400)
      assert.ok(!response.text.includes(sensitiveMarker))
      assert.ok(!response.text.includes(sensitivePhone))
      assert.equal(
        await prisma.event.findUnique({ where: { id: eventId } }),
        null,
      )
      assert.equal(
        await prisma.session.findUnique({ where: { id: sessionId } }),
        null,
      )
    }

    const storedEventId = randomUUID()
    const storedSessionId = randomUUID()
    const accepted = await request(app)
      .post('/api/events')
      .send({
        eventId: storedEventId,
        websiteId,
        sessionId: storedSessionId,
        eventType: 'page_view',
        path: '/products',
        referrerDomain: 'Google.COM',
        timestamp: new Date().toISOString(),
      })

    assert.equal(accepted.status, 201)

    const [storedEvent, storedSession] = await Promise.all([
      prisma.event.findUnique({ where: { id: storedEventId } }),
      prisma.session.findUnique({ where: { id: storedSessionId } }),
    ])

    assert.ok(storedEvent)
    assert.deepEqual(Object.keys(storedEvent).sort(), [
      'eventType',
      'id',
      'path',
      'receivedAt',
      'sessionId',
      'timestamp',
    ])
    assert.equal(storedEvent.path, '/products')
    assert.equal(storedEvent.sessionId, storedSessionId)
    assert.ok(storedSession)
    assert.equal(storedSession.referrerDomain, 'google.com')
    assert.ok(
      logEntries.every((args) =>
        args.every((entry) => {
          const serialized = String(JSON.stringify(entry))
          return sensitiveValues.every((value) => !serialized.includes(value))
        }),
      ),
    )

    originalLog('Privacy and security verification passed against PostgreSQL.')
  } finally {
    await prisma.session.deleteMany({ where: { websiteId } })
    await prisma.website.delete({ where: { id: websiteId } })
  }
}

main()
  .catch((error: unknown) => {
    originalError(error)
    process.exitCode = 1
  })
  .finally(async () => {
    console.log = originalLog
    console.warn = originalWarn
    console.error = originalError
    await prisma.$disconnect()
  })
