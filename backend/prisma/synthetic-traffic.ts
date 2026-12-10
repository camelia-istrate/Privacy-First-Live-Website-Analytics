import type { EventType } from '../src/generated/prisma/client.js'

const START_TIME = Date.parse('2026-12-08T10:00:00Z')
const MINUTE = 60_000
const PRODUCT_PATH = '/products/clay-vase'

const steps: ReadonlyArray<readonly [EventType, string]> = [
  ['page_view', '/'],
  ['page_view', '/products'],
  ['page_view', PRODUCT_PATH],
  ['product_view', PRODUCT_PATH],
  ['add_to_cart', PRODUCT_PATH],
  ['page_view', '/cart'],
  ['page_view', '/checkout'],
  ['checkout_started', '/checkout'],
  ['purchase', '/checkout'],
  ['page_view', '/confirmation'],
]

const eventCounts = [10, 8, 6, 4, 1]

type SyntheticIdFactories = {
  sessionIdFor?: (sessionNumber: number) => string
  eventIdFor?: (sessionNumber: number, eventNumber: number) => string
}

export function buildSyntheticTraffic(
  websiteId: string,
  {
    sessionIdFor = (sessionNumber) =>
      `c0400000-0000-4000-8000-00000000000${sessionNumber}`,
    eventIdFor = (sessionNumber, eventNumber) =>
      `c0400001-0000-4000-8000-${sessionNumber}${String(eventNumber).padStart(11, '0')}`,
  }: SyntheticIdFactories = {},
) {
  return eventCounts.map((eventCount, index) => {
    const sessionNumber = index + 1
    const sessionId = sessionIdFor(sessionNumber)
    const startedAt = START_TIME + index * 15 * MINUTE
    const events = steps
      .slice(0, eventCount)
      .map(([eventType, path], stepIndex) => ({
        id: eventIdFor(sessionNumber, stepIndex + 1),
        sessionId,
        eventType,
        path,
        timestamp: new Date(startedAt + stepIndex * MINUTE),
      }))

    return {
      session: {
        id: sessionId,
        websiteId,
        startedAt: new Date(startedAt),
        lastActivityAt: new Date(startedAt + (eventCount - 1) * MINUTE),
      },
      events,
    }
  })
}
