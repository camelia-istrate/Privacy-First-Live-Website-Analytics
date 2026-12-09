import { Router } from 'express'
import {
  analyticsQuerySchema,
  resolveAnalyticsFilters,
} from '../analytics/analytics.filters.js'

import { getPageViewsOverTime, getTrafficOverview } from './traffic.service.js'

const router = Router()

router.get('/overview', async (req, res) => {
  const parsed = analyticsQuerySchema.safeParse(req.query)

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid traffic filters',
      },
    })
    return
  }

  const filters = resolveAnalyticsFilters(parsed.data)

  if (!filters) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'from must be earlier than to',
      },
    })
    return
  }

  const data = await getTrafficOverview(filters)
  res.json({ success: true, data })
})

router.get('/pageviews', async (req, res) => {
  const parsed = analyticsQuerySchema.safeParse(req.query)

  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid traffic filters',
      },
    })
    return
  }

  const filters = resolveAnalyticsFilters(parsed.data)

  if (!filters) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'from must be earlier than to',
      },
    })
    return
  }

  const data = await getPageViewsOverTime(filters)
  res.json({ success: true, data })
})

export default router
