import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { buildSyntheticTraffic } from './synthetic-traffic.js'
import { prisma } from '../src/db/prisma.js'
import {
  getPageViewsOverTime,
  getReferrerAnalytics,
  getTopPages,
  getTrafficOverview,
} from '../src/traffic/traffic.service.js'

const websiteId = `traffic-check-${randomUUID()}`
const sessions = buildSyntheticTraffic(websiteId, {
  sessionIdFor: () => randomUUID(),
  eventIdFor: () => randomUUID(),
})
const filters = {
  websiteId,
  from: new Date('2026-12-08T10:00:00Z'),
  to: new Date('2026-12-08T11:01:00Z'),
}

async function main() {
  await prisma.website.create({
    data: { id: websiteId, name: 'Traffic Analytics Verification', domain: 'localhost' },
  })

  try {
    await prisma.session.createMany({
      data: sessions.map(({ session }) => session),
    })
    await prisma.event.createMany({
      data: sessions.flatMap(({ events }) => events),
    })

    assert.deepEqual(await getTrafficOverview(filters), {
      pageViews: 19,
      sessions: 5,
    })
    assert.deepEqual(await getPageViewsOverTime(filters), [
      { date: '2026-12-08', pageViews: 19 },
    ])
    assert.deepEqual(await getTopPages(filters, 10), [
      { path: '/', pageViews: 5 },
      { path: '/products', pageViews: 4 },
      { path: '/products/clay-vase', pageViews: 4 },
      { path: '/cart', pageViews: 3 },
      { path: '/checkout', pageViews: 2 },
      { path: '/confirmation', pageViews: 1 },
    ])
    assert.deepEqual(await getReferrerAnalytics(filters), [
      { source: 'Direct / Unknown', sessions: 5, percentage: 100 },
    ])

    const emptyInterval = {
      websiteId,
      from: new Date('2026-12-09T00:00:00Z'),
      to: new Date('2026-12-10T00:00:00Z'),
    }
    assert.deepEqual(await getTrafficOverview(emptyInterval), {
      pageViews: 0,
      sessions: 0,
    })
    assert.deepEqual(await getPageViewsOverTime(emptyInterval), [
      { date: '2026-12-09', pageViews: 0 },
    ])
    assert.deepEqual(await getTopPages(emptyInterval, 10), [])
    assert.deepEqual(await getReferrerAnalytics(emptyInterval), [])

    console.log('Traffic analytics verification passed against PostgreSQL.')
  } finally {
    await prisma.session.deleteMany({ where: { websiteId } })
    await prisma.website.delete({ where: { id: websiteId } })
  }
}

main()
  .catch((error: unknown) => {
    console.error(error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
