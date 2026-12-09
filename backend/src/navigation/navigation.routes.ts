import { Router } from 'express'
import { z } from 'zod'
import {
  analyticsQuerySchema,
  resolveAnalyticsFilters,
} from '../analytics/analytics.filters.js'
import { getNavigationPaths } from './navigation.service.js'

const querySchema = analyticsQuerySchema.extend({
  limit: z
    .string()
    .regex(/^\d+$/)
    .transform(Number)
    .pipe(z.number().int().min(1).max(100))
    .default(10),
})

const router = Router()

router.get('/paths', async (req, res) => {
  const parsed = querySchema.safeParse(req.query)
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid navigation filters',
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

  const paths = await getNavigationPaths(filters)
  res.json({
    success: true,
    data: { paths: paths.slice(0, parsed.data.limit) },
  })
})

export default router
