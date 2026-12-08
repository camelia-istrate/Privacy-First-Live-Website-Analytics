import { prisma } from '../src/db/prisma.js'
import type { EventType } from '../src/generated/prisma/client.js'

const WEBSITE_ID = 'demo-store'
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

// Each session ends after the specified number of events.
const eventCounts = [10, 8, 6, 4, 1]

async function main() {
  const sessions = eventCounts.map((eventCount, index) => {
    const sessionNumber = index + 1
    const sessionId = `c0400000-0000-4000-8000-00000000000${sessionNumber}`
    const startedAt = START_TIME + index * 15 * MINUTE
    const events = steps
      .slice(0, eventCount)
      .map(([eventType, path], stepIndex) => ({
        id: `c0400001-0000-4000-8000-${sessionNumber}${String(stepIndex + 1).padStart(11, '0')}`,
        sessionId,
        eventType,
        path,
        timestamp: new Date(startedAt + stepIndex * MINUTE),
      }))

    return {
      session: {
        id: sessionId,
        websiteId: WEBSITE_ID,
        startedAt: new Date(startedAt),
        lastActivityAt: new Date(startedAt + (eventCount - 1) * MINUTE),
      },
      events,
    }
  })

  const [, sessionResult, eventResult] = await prisma.$transaction([
    prisma.website.upsert({
      where: { id: WEBSITE_ID },
      update: {},
      create: { id: WEBSITE_ID, name: 'Demo Store', domain: 'localhost' },
    }),
    prisma.session.createMany({
      data: sessions.map(({ session }) => session),
      skipDuplicates: true,
    }),
    prisma.event.createMany({
      data: sessions.flatMap(({ events }) => events),
      skipDuplicates: true,
    }),
  ])

  console.log(
    `Synthetic dataset ready. Inserted ${sessionResult.count} sessions and ${eventResult.count} events.`,
  )
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
