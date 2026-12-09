import { prisma } from '../db/prisma.js'
import type { Prisma } from '../generated/prisma/client.js'

type NavigationFilters = {
  websiteId: string
  from: Date
  to: Date
}

export type NavigationPath = {
  path: string[]
  sessionCount: number
  lastObservedPage: string
}

export async function getNavigationPaths(
  { websiteId, from, to }: NavigationFilters,
  db: Pick<Prisma.TransactionClient, 'event'> = prisma,
): Promise<NavigationPath[]> {
  const views = await db.event.findMany({
    where: {
      eventType: 'page_view',
      timestamp: { lt: to },
      session: { websiteId, startedAt: { gte: from, lt: to } },
    },
    orderBy: [{ timestamp: 'asc' }, { receivedAt: 'asc' }, { id: 'asc' }],
    select: { sessionId: true, path: true },
  })

  const pathsBySession = new Map<string, string[]>()
  for (const { sessionId, path } of views) {
    const pages = pathsBySession.get(sessionId)
    if (pages) {
      pages.push(path)
    } else {
      pathsBySession.set(sessionId, [path])
    }
  }

  const groupedPaths = new Map<string, NavigationPath>()
  for (const path of pathsBySession.values()) {
    const key = JSON.stringify(path)
    const existing = groupedPaths.get(key)
    if (existing) {
      existing.sessionCount += 1
    } else {
      groupedPaths.set(key, {
        path,
        sessionCount: 1,
        lastObservedPage: path[path.length - 1],
      })
    }
  }

  return [...groupedPaths.values()].sort(
    (first, second) => second.sessionCount - first.sessionCount,
  )
}
