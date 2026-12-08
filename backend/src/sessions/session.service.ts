import { prisma } from '../db/prisma.js'
import type { EventPayload } from '../events/event.schema.js'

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

export async function registerSessionActivity(activity: SessionActivity) {
  const eventTime = new Date(activity.timestamp)

  const existingSession = await prisma.session.findUnique({
    where: { id: activity.sessionId },
  })

  if (existingSession) {
    if (existingSession.websiteId !== activity.websiteId) {
      throw new SessionWebsiteConflictError()
    }

    if (eventTime > existingSession.lastActivityAt) {
      return prisma.session.update({
        where: { id: activity.sessionId },
        data: { lastActivityAt: eventTime },
      })
    }

    return existingSession
  }

  return prisma.session.create({
    data: {
      id: activity.sessionId,
      websiteId: activity.websiteId,
      startedAt: eventTime,
      lastActivityAt: eventTime,
      referrerDomain: activity.referrerDomain,
    },
  })
}
