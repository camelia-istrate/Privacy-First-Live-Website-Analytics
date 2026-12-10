import type { RequestHandler } from 'express'

export type PrivacyAuditCounters = {
  acceptedEvents: number
  rejectedEvents: number
}

export const MAX_EVENT_PAYLOAD_BYTES = 8 * 1024

export function createPrivacyAuditTracker() {
  const counters: PrivacyAuditCounters = {
    acceptedEvents: 0,
    rejectedEvents: 0,
  }

  const middleware: RequestHandler = (request, response, next) => {
    if (request.method !== 'POST') {
      next()
      return
    }

    response.once('finish', () => {
      if (response.statusCode === 201) {
        counters.acceptedEvents += 1
      } else if (response.statusCode >= 400 && response.statusCode < 500) {
        counters.rejectedEvents += 1
      }
    })

    next()
  }

  return {
    middleware,
    getCounters: (): Readonly<PrivacyAuditCounters> => ({ ...counters }),
  }
}

const tracker = createPrivacyAuditTracker()

export const trackCollectorAudit = tracker.middleware
export const getPrivacyAuditCounters = tracker.getCounters
