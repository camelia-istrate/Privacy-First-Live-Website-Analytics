import { once } from 'node:events'
import { get, type IncomingMessage } from 'node:http'
import request from 'supertest'
import { expect, it, vi } from 'vitest'
import app from '../src/app.js'
import {
  publishAnalyticsUpdated,
  subscribeToAnalytics,
} from '../src/realtime/realtime.service.js'

it('publishes only to active subscribers of the selected website', () => {
  const first = vi.fn()
  const second = vi.fn()
  const unsubscribeFirst = subscribeToAnalytics('first', first)
  const unsubscribeSecond = subscribeToAnalytics('second', second)

  try {
    publishAnalyticsUpdated('first')
    unsubscribeFirst()
    publishAnalyticsUpdated('first')
    expect(first).toHaveBeenCalledExactlyOnceWith(
      'event: analytics_updated\ndata: {"websiteId":"first"}\n\n',
    )
    expect(second).not.toHaveBeenCalled()
  } finally {
    unsubscribeFirst()
    unsubscribeSecond()
  }
})

it('rejects invalid filters before opening a stream and rejects HEAD', async () => {
  const invalid = await request(app).get(
    '/api/analytics/live?websiteId=one&websiteId=two',
  )
  expect(invalid.status).toBe(400)
  expect(invalid.body.error.code).toBe('VALIDATION_ERROR')
  const head = await request(app).head('/api/analytics/live')
  expect(head.status).toBe(405)
  expect(head.headers.allow).toBe('GET')
})

it('streams events and heartbeats and clears their timer on disconnect', async () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
  const server = app.listen(0, '127.0.0.1')
  let stream: IncomingMessage | undefined

  try {
    await once(server, 'listening')
    const address = server.address()
    if (!address || typeof address === 'string')
      throw new Error('Expected TCP address')
    const req = get(`http://127.0.0.1:${address.port}/api/analytics/live`)
    const [response] = await once(req, 'response')
    stream = response as IncomingMessage
    stream.setEncoding('utf8')
    expect(stream.statusCode).toBe(200)
    expect(stream.headers['content-type']).toContain('text/event-stream')
    expect(stream.headers['cache-control']).toBe('no-cache, no-transform')
    expect(stream.headers['x-accel-buffering']).toBe('no')

    let received = ''
    const frames = new Promise<string>((resolve) => {
      stream!.on('data', (chunk: string) => {
        received += chunk
        if (received.endsWith(': heartbeat\n\n')) resolve(received)
      })
    })
    publishAnalyticsUpdated('another-store')
    publishAnalyticsUpdated('demo-store')
    vi.advanceTimersByTime(15_000)
    expect(await frames).toBe(
      ': connected\n\nevent: analytics_updated\ndata: {"websiteId":"demo-store"}\n\n: heartbeat\n\n',
    )

    const closed = once(stream, 'close')
    stream.destroy()
    await closed
    await vi.waitFor(() => expect(vi.getTimerCount()).toBe(0))
    await new Promise<void>((resolve) => server.close(() => resolve()))
  } finally {
    stream?.destroy()
    server.closeAllConnections()
    server.close()
    vi.useRealTimers()
  }
})
