import { Router } from 'express'
import { SessionWebsiteConflictError } from '../sessions/session.service.js'
import {
  collectEvent,
  DuplicateEventError,
  InvalidEventError,
  UnknownWebsiteError,
} from './event.service.js'

type EventSavedNotifier = (websiteId: string) => void

export default function createEventRoutes(
  notifyEventSaved: EventSavedNotifier,
) {
  const router = Router()

  router.post('/', async (req, res, next) => {
    try {
      const event = await collectEvent(req.body)

      res.status(201).json({
        success: true,
        data: {
          eventId: event.id,
          receivedAt: event.receivedAt,
        },
      })

      try {
        notifyEventSaved(event.websiteId)
      } catch {
        // Delivery is best effort. The event has already been committed.
      }
    } catch (error) {
      if (error instanceof InvalidEventError) {
        res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid event payload',
          },
        })
        return
      }

      if (error instanceof UnknownWebsiteError) {
        res.status(404).json({
          success: false,
          error: {
            code: 'WEBSITE_NOT_FOUND',
            message: 'Website not found',
          },
        })
        return
      }

      if (error instanceof SessionWebsiteConflictError) {
        res.status(409).json({
          success: false,
          error: {
            code: 'SESSION_WEBSITE_CONFLICT',
            message: 'Session belongs to a different website',
          },
        })
        return
      }

      if (error instanceof DuplicateEventError) {
        res.status(409).json({
          success: false,
          error: {
            code: 'DUPLICATE_EVENT',
            message: 'Event already received',
          },
        })
        return
      }

      next(error)
    }
  })

  return router
}
