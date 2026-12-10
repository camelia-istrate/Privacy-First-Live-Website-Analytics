import { prisma } from '../db/prisma.js'
import type { Prisma } from '../generated/prisma/client.js'

const MINUTE_MS = 60_000
const WINDOW_MINUTES = 5
const RECENT_EVENTS_LIMIT = 10

export async function getRealtimeStatistics(
  websiteId: string,
  to = new Date(),
  db: Pick<Prisma.TransactionClient, 'event'> = prisma,
) {
  const end = to.getTime()
  const from = new Date(end - WINDOW_MINUTES * MINUTE_MS)
  const events = await db.event.findMany({
    where: { receivedAt: { gte: from, lt: to }, session: { websiteId } },
    orderBy: [{ receivedAt: 'desc' }, { id: 'desc' }],
    select: { sessionId: true, eventType: true, path: true, receivedAt: true },
  })

  const eventsByMinute = new Map<number, number>()
  for (
    let minute = Math.floor(from.getTime() / MINUTE_MS) * MINUTE_MS;
    minute < end;
    minute += MINUTE_MS
  ) {
    eventsByMinute.set(minute, 0)
  }

  const sessions = new Set<string>()
  for (const { sessionId, receivedAt } of events) {
    sessions.add(sessionId)
    const minute = Math.floor(receivedAt.getTime() / MINUTE_MS) * MINUTE_MS
    eventsByMinute.set(minute, (eventsByMinute.get(minute) ?? 0) + 1)
  }

  return {
    activeSessions: sessions.size,
    totalEvents: events.length,
    eventsPerMinute: Array.from(eventsByMinute, ([minute, count]) => ({
      minute: new Date(minute).toISOString(),
      count,
    })),
    recentEvents: events
      .slice(0, RECENT_EVENTS_LIMIT)
      .map(({ eventType, path, receivedAt }) => ({
        eventType,
        path,
        receivedAt: receivedAt.toISOString(),
      })),
  }
}
