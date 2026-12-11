import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import { setTimeout as delay } from 'node:timers/promises'
import app from '../src/app.js'
import { prisma } from '../src/db/prisma.js'
import { getRealtimeStatistics } from '../src/realtime/realtime-statistics.service.js'

const websiteId = `realtime-check-${randomUUID()}`
const otherWebsiteId = `realtime-check-${randomUUID()}`
const websiteIds = [websiteId, otherWebsiteId]

async function waitFor(condition: () => boolean) {
  const deadline = Date.now() + 5_000
  while (!condition()) {
    assert.ok(Date.now() < deadline, 'Timed out waiting for an SSE frame')
    await delay(20)
  }
}

async function main() {
  const server = app.listen(0, '127.0.0.1')
  const streams: AbortController[] = []

  try {
    await once(server, 'listening')
    const address = server.address()
    assert.ok(address && typeof address !== 'string')
    const base = `http://127.0.0.1:${address.port}/api`

    await prisma.website.createMany({
      data: websiteIds.map((id) => ({
        id,
        name: 'Real-Time Verification',
        domain: 'localhost',
      })),
    })

    async function subscribe(site: string) {
      const controller = new AbortController()
      streams.push(controller)
      const response = await fetch(`${base}/analytics/live?websiteId=${site}`, {
        signal: controller.signal,
      })
      assert.equal(response.status, 200)
      assert.match(
        response.headers.get('content-type') ?? '',
        /^text\/event-stream/,
      )
      assert.ok(response.body)
      const messages: string[] = []
      let connected = false
      let streamError: unknown
      const reading = (async () => {
        let pending = ''
        for await (const chunk of response.body!.pipeThrough(
          new TextDecoderStream(),
        )) {
          pending += chunk
          const frames = pending.split('\n\n')
          pending = frames.pop() ?? ''
          for (const frame of frames) {
            if (frame === ': connected') connected = true
            else if (!frame.startsWith(':')) messages.push(frame)
          }
        }
      })().catch((error: unknown) => {
        if (!controller.signal.aborted) streamError = error
      })

      async function waitForMessages(count: number) {
        await waitFor(() => {
          if (streamError) throw streamError
          return connected && messages.length >= count
        })
      }

      await waitForMessages(0)
      return {
        messages,
        waitForMessages,
        async close() {
          controller.abort()
          await reading
        },
      }
    }

    const first = await subscribe(websiteId)
    const second = await subscribe(websiteId)
    const other = await subscribe(otherWebsiteId)
    const frame = (site: string) =>
      `event: analytics_updated\ndata: ${JSON.stringify({ websiteId: site })}`
    const event = {
      eventId: randomUUID(),
      sessionId: randomUUID(),
      websiteId,
      eventType: 'page_view',
      path: '/products',
      referrerDomain: null,
      timestamp: new Date().toISOString(),
    }
    async function collect(payload: object, status: number) {
      const response = await fetch(`${base}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5_000),
      })
      assert.equal(response.status, status)
      await response.json()
    }

    await collect(event, 201)
    await Promise.all([first.waitForMessages(1), second.waitForMessages(1)])
    const persisted = await prisma.event.findUnique({
      where: { id: event.eventId },
    })
    assert.equal(persisted?.sessionId, event.sessionId)

    await collect(event, 409)
    await collect(
      { ...event, eventId: randomUUID(), eventType: 'invalid' },
      400,
    )
    await first.close()
    const reconnected = await subscribe(websiteId)
    await collect({ ...event, eventId: randomUUID() }, 201)
    await collect(
      {
        ...event,
        websiteId: otherWebsiteId,
        sessionId: randomUUID(),
        eventId: randomUUID(),
      },
      201,
    )
    await Promise.all([
      second.waitForMessages(2),
      reconnected.waitForMessages(1),
      other.waitForMessages(1),
    ])
    assert.deepEqual(first.messages, [frame(websiteId)])
    assert.deepEqual(second.messages, [frame(websiteId), frame(websiteId)])
    assert.deepEqual(reconnected.messages, [frame(websiteId)])
    assert.deepEqual(other.messages, [frame(otherWebsiteId)])

    const response = await fetch(
      `${base}/analytics/realtime?websiteId=${websiteId}`,
      {
        signal: AbortSignal.timeout(5_000),
      },
    )
    assert.equal(response.status, 200)
    const { data } = await response.json()
    assert.equal(data.totalEvents, 2)
    assert.equal(data.activeSessions, 1)
    assert.equal(data.recentEvents.length, 2)
    assert.deepEqual(Object.keys(data.recentEvents[0]).sort(), [
      'eventType',
      'path',
      'receivedAt',
    ])

    const afterExpiry = new Date(
      Date.parse(data.recentEvents[0].receivedAt) + 300_001,
    )
    const expired = await getRealtimeStatistics(websiteId, afterExpiry)
    assert.equal(expired.totalEvents, 0)
    assert.equal(expired.activeSessions, 0)
    assert.deepEqual(expired.recentEvents, [])
    assert.ok(expired.eventsPerMinute.every(({ count }) => count === 0))

    console.log(
      'Real-time analytics verification passed against PostgreSQL and HTTP SSE.',
    )
  } finally {
    streams.forEach((controller) => controller.abort())
    server.close()
    server.closeAllConnections()
    await prisma.session.deleteMany({
      where: { websiteId: { in: websiteIds } },
    })
    await prisma.website.deleteMany({ where: { id: { in: websiteIds } } })
  }
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
