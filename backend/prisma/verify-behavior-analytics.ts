import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { prisma } from '../src/db/prisma.js'
import { getConversionFunnel } from '../src/funnels/funnel.service.js'
import { getNavigationPaths } from '../src/navigation/navigation.service.js'
import { buildSyntheticTraffic } from './synthetic-traffic.js'

const websiteId = `behavior-check-${randomUUID()}`
const dataset = buildSyntheticTraffic(websiteId, {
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
    data: {
      id: websiteId,
      name: 'Behavior Analytics Verification',
      domain: 'localhost',
    },
  })

  try {
    await prisma.session.createMany({
      data: dataset.map(({ session }) => session),
    })
    await prisma.event.createMany({
      data: dataset.flatMap(({ events }) => events),
    })

    const journey = [
      '/',
      '/products',
      '/products/clay-vase',
      '/cart',
      '/checkout',
      '/confirmation',
    ]
    const expectedPaths = [6, 5, 4, 3, 1].map((length) => ({
      path: journey.slice(0, length),
      sessionCount: 1,
      lastObservedPage: journey[length - 1],
    }))
    const paths = await getNavigationPaths(filters)
    assert.deepEqual(
      paths.sort((a, b) => b.path.length - a.path.length),
      expectedPaths,
    )

    const funnel = await getConversionFunnel(filters)
    assert.deepEqual(
      funnel.steps.map(({ sessions }) => sessions),
      [5, 4, 3, 2, 1],
    )
    assert.equal(funnel.conversionRate, 20)
    assert.deepEqual(
      funnel.steps.map(({ dropOffRate }) =>
        dropOffRate === null ? null : Number(dropOffRate.toFixed(2)),
      ),
      [null, 20, 25, 33.33, 50],
    )

    const checkoutBoundary = {
      ...filters,
      to: new Date('2026-12-08T10:06:00Z'),
    }
    assert.deepEqual(await getNavigationPaths(checkoutBoundary), [
      expectedPaths[2],
    ])
    const purchaseBoundary = {
      ...filters,
      to: new Date('2026-12-08T10:08:00Z'),
    }
    const clippedFunnel = await getConversionFunnel(purchaseBoundary)
    assert.deepEqual(
      clippedFunnel.steps.map(({ sessions }) => sessions),
      [1, 1, 1, 1, 0],
    )
    assert.equal(clippedFunnel.conversionRate, 0)

    const emptyInterval = {
      websiteId,
      from: new Date('2026-12-09T00:00:00Z'),
      to: new Date('2026-12-10T00:00:00Z'),
    }
    assert.deepEqual(await getNavigationPaths(emptyInterval), [])
    const emptyFunnel = await getConversionFunnel(emptyInterval)
    assert.deepEqual(
      emptyFunnel.steps.map(({ sessions, dropOffRate }) => [
        sessions,
        dropOffRate,
      ]),
      [
        [0, null],
        [0, null],
        [0, null],
        [0, null],
        [0, null],
      ],
    )
    assert.equal(emptyFunnel.conversionRate, null)

    console.log('Behavior analytics verification passed against PostgreSQL.')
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
