import { Router } from 'express'
import {
  analyticsQuerySchema,
  resolveAnalyticsFilters,
} from '../analytics/analytics.filters.js'
import { getConversionFunnel } from './funnel.service.js'

const router = Router()

router.get('/funnel', async (req, res) => {
  const parsed = analyticsQuerySchema.safeParse(req.query)
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Invalid funnel filters' },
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

  const data = await getConversionFunnel(filters)
  res.json({ success: true, data })
})

export default router
