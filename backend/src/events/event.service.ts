import { Prisma } from '../generated/prisma/client.js'
import { prisma } from '../db/prisma.js'
import { eventSchema, type EventPayload } from './event.schema.js'
import {
  registerSessionActivity,
  SessionWebsiteConflictError,
} from '../sessions/session.service.js'

export class InvalidEventError extends Error {
  constructor() {
    super('Invalid event payload')
    this.name = 'InvalidEventError'
  }
}

export class UnknownWebsiteError extends Error {
  constructor() {
    super('Website does not exist')
    this.name = 'UnknownWebsiteError'
  }
}

export class DuplicateEventError extends Error {
  constructor() {
    super('Event already exists')
    this.name = 'DuplicateEventError'
  }
}

export async function collectEvent(input: unknown) {
  const parsed = eventSchema.safeParse(input)

  if (!parsed.success) {
    throw new InvalidEventError()
  }

  const event: EventPayload = parsed.data

  try {
    const savedEvent = await prisma.$transaction(async (tx) => {
      const website = await tx.website.findUnique({
        where: { id: event.websiteId },
      })

      if (!website) {
        throw new UnknownWebsiteError()
      }

      await registerSessionActivity(event, tx)

      return tx.event.create({
        data: {
          id: event.eventId,
          sessionId: event.sessionId,
          eventType: event.eventType,
          path: event.path,
          timestamp: new Date(event.timestamp),
        },
      })
    })
    return { ...savedEvent, websiteId: event.websiteId }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2002'
    ) {
      throw new DuplicateEventError()
    }

    if (error instanceof SessionWebsiteConflictError) {
      throw error
    }

    throw error
  }
}
