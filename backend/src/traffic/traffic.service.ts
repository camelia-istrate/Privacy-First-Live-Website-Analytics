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

export type TopPage = {
  path: string
  pageViews: number
}

export async function getTopPages(
  { websiteId, from, to }: TrafficFilters,
  limit: number,
  db: Pick<Prisma.TransactionClient, 'event'> = prisma,
): Promise<TopPage[]> {
  const pages = await db.event.groupBy({
    by: ['path'],
    where: {
      eventType: 'page_view',
      timestamp: { gte: from, lt: to },
      session: { websiteId },
    },
    _count: { _all: true },
    orderBy: [{ _count: { path: 'desc' } }, { path: 'asc' }],
    take: limit,
  })

  return pages.map(({ path, _count }) => ({
    path,
    pageViews: _count._all,
  }))
}

export type ReferrerSource = {
  source: string
  sessions: number
  percentage: number
}

export async function getReferrerAnalytics(
  { websiteId, from, to }: TrafficFilters,
  db: Pick<Prisma.TransactionClient, 'session'> = prisma,
): Promise<ReferrerSource[]> {
  const groups = await db.session.groupBy({
    by: ['referrerDomain'],
    where: {
      websiteId,
      startedAt: { gte: from, lt: to },
    },
    _count: { _all: true },
  })

  const totalSessions = groups.reduce(
    (total, group) => total + group._count._all,
    0,
  )

  return groups
    .map(({ referrerDomain, _count }) => ({
      source: referrerDomain ?? 'Direct / Unknown',
      sessions: _count._all,
      percentage:
        totalSessions === 0
          ? 0
          : Math.round((_count._all / totalSessions) * 10000) / 100,
    }))
    .sort((a, b) => b.sessions - a.sessions || a.source.localeCompare(b.source))
}
