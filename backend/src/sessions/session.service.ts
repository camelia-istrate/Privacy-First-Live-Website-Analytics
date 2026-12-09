import { prisma } from '../db/prisma.js'
import type { EventPayload } from '../events/event.schema.js'
import type { Prisma } from '../generated/prisma/client.js'

type SessionDb = Pick<Prisma.TransactionClient, 'session'>

type SessionActivity = Pick<
  EventPayload,
  'sessionId' | 'websiteId' | 'timestamp' | 'referrerDomain'
>

export class SessionWebsiteConflictError extends Error {
  constructor() {
    super('Session belongs to a different website')
    this.name = 'SessionWebsiteConflictError'
  }
}

export async function registerSessionActivity(
  activity: SessionActivity,
  db: SessionDb = prisma,
) {
  const eventTime = new Date(activity.timestamp)

  let existingSession = await db.session.findUnique({
    where: { id: activity.sessionId },
  })

  if (!existingSession) {
    // Let PostgreSQL arbitrate simultaneous first events for the same session.
    // The losing insert is ignored, then both requests continue against the
    // same persisted session.
    await db.session.createMany({
      data: [
        {
          id: activity.sessionId,
          websiteId: activity.websiteId,
          startedAt: eventTime,
          lastActivityAt: eventTime,
          referrerDomain: activity.referrerDomain,
        },
      ],
      skipDuplicates: true,
    })

    existingSession = await db.session.findUnique({
      where: { id: activity.sessionId },
    })
  }

  if (!existingSession) {
    throw new Error('Session could not be created or loaded')
  }

  if (existingSession.websiteId !== activity.websiteId) {
    throw new SessionWebsiteConflictError()
  }

  if (eventTime > existingSession.lastActivityAt) {
    await db.session.updateMany({
      where: {
        id: activity.sessionId,
        lastActivityAt: { lt: eventTime },
      },
      data: { lastActivityAt: eventTime },
    })

    return db.session.findUniqueOrThrow({
      where: { id: activity.sessionId },
    })
  }

  return existingSession
}
