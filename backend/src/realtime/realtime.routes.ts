import { Router } from 'express'
import { z } from 'zod'
import { analyticsWebsiteIdSchema } from '../analytics/analytics.filters.js'
import { subscribeToAnalytics } from './realtime.service.js'
import { getRealtimeStatistics } from './realtime-statistics.service.js'

const HEARTBEAT_INTERVAL_MS = 15_000
const querySchema = z.strictObject({ websiteId: analyticsWebsiteIdSchema })
const router = Router()

router
  .route('/live')
  .head((_req, res) => {
    res.set('Allow', 'GET').sendStatus(405)
  })
  .get((req, res) => {
    const query = querySchema.safeParse(req.query)
    if (!query.success) {
      res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Invalid live analytics filters',
        },
      })
      return
    }

    res.set({
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
    })

    function send(message: string) {
      if (res.destroyed || res.writableEnded) return

      // Reconnect slow clients instead of accumulating buffered updates.
      if (!res.write(message)) res.destroy()
    }

    const unsubscribe = subscribeToAnalytics(query.data.websiteId, send)
    const heartbeat = setInterval(
      () => send(': heartbeat\n\n'),
      HEARTBEAT_INTERVAL_MS,
    )
    res.once('close', () => {
      clearInterval(heartbeat)
      unsubscribe()
    })

    res.flushHeaders()
    send(': connected\n\n')
  })

router.get('/realtime', async (req, res) => {
  const query = querySchema.safeParse(req.query)
  if (!query.success) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid real-time analytics filters',
      },
    })
    return
  }

  const data = await getRealtimeStatistics(query.data.websiteId)
  res.json({ success: true, data })
})

export default router
