import { prisma } from '../db/prisma.js'

export type RetentionCleanupResult = {
  cutoff: Date
  deletedEvents: number
  deletedSessions: number
}

export async function cleanupExpiredData(
  retentionDays: number,
  now = new Date(),
): Promise<RetentionCleanupResult> {
  if (!Number.isSafeInteger(retentionDays) || retentionDays < 1) {
    throw new Error('Retention days must be a positive whole number')
  }

  const cutoff = new Date(now.getTime() - retentionDays * 24 * 60 * 60 * 1000)

  return prisma.$transaction(async (tx) => {
    const expiredEvents = await tx.event.deleteMany({
      where: { receivedAt: { lt: cutoff } },
    })

    const expiredSessions = await tx.session.deleteMany({
      where: {
        startedAt: { lt: cutoff },
        events: { none: {} },
      },
    })

    return {
      cutoff,
      deletedEvents: expiredEvents.count,
      deletedSessions: expiredSessions.count,
    }
  })
}
