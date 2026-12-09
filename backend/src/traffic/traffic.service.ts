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
