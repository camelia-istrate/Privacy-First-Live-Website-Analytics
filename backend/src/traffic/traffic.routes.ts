import { Router } from 'express'
import { z } from 'zod'
import {
  analyticsQuerySchema,
  resolveAnalyticsFilters,
} from '../analytics/analytics.filters.js'

import {
  getPageViewsOverTime,
  getReferrerAnalytics,
  getTopPages,
  getTrafficOverview,
} from './traffic.service.js'

const router = Router()

const pagesQuerySchema = analyticsQuerySchema.extend({
  limit: z
    .string()
    .regex(/^\d+$/)
    .default('10')
    .transform(Number)
    .pipe(z.number().int().min(1).max(100)),
})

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

router.get('/pages', async (req, res) => {
  const parsed = pagesQuerySchema.safeParse(req.query)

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

  const pages = await getTopPages(filters, parsed.data.limit)
  res.json({ success: true, data: { pages } })
})

router.get('/referrers', async (req, res) => {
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

  const referrers = await getReferrerAnalytics(filters)
  res.json({ success: true, data: { referrers } })
})

export default router
