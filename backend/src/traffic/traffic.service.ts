import { prisma } from '../db/prisma.js'
import type { Prisma } from '../generated/prisma/client.js'

type TrafficFilters = {
  websiteId: string
  from: Date
  to: Date
}

export async function getTrafficOverview(
  { websiteId, from, to }: TrafficFilters,
  db: Pick<Prisma.TransactionClient, 'event' | 'session'> = prisma,
) {
  const [pageViews, sessions] = await Promise.all([
    db.event.count({
      where: {
        eventType: 'page_view',
        timestamp: { gte: from, lt: to },
        session: { websiteId },
      },
    }),
    db.session.count({
      where: {
        websiteId,
        startedAt: { gte: from, lt: to },
      },
    }),
  ])

  return { pageViews, sessions }
}

export async function getPageViewsOverTime(
  { websiteId, from, to }: TrafficFilters,
  db: Pick<Prisma.TransactionClient, 'event'> = prisma,
) {
  const events = await db.event.findMany({
    where: {
      eventType: 'page_view',
      timestamp: { gte: from, lt: to },
      session: { websiteId },
    },
    select: { timestamp: true },
  })

  const pageViewsByDate = new Map<string, number>()

  for (
    let day = Date.UTC(
      from.getUTCFullYear(),
      from.getUTCMonth(),
      from.getUTCDate(),
    );
    day < to.getTime();
    day += 24 * 60 * 60 * 1000
  ) {
    pageViewsByDate.set(new Date(day).toISOString().slice(0, 10), 0)
  }

  for (const event of events) {
    const date = event.timestamp.toISOString().slice(0, 10)
    pageViewsByDate.set(date, (pageViewsByDate.get(date) ?? 0) + 1)
  }

  return [...pageViewsByDate].map(([date, pageViews]) => ({
    date,
    pageViews,
  }))
}