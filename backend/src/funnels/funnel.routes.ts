import { Router } from 'express'
import {
  analyticsQuerySchema,
  resolveAnalyticsFilters,
} from '../analytics/analytics.filters.js'
import {
  getConversionFunnel,
  getCustomFunnelResults,
} from './funnel.service.js'
import {
  createFunnel,
  deleteFunnel,
  FunnelWebsiteNotFoundError,
  getFunnel,
  listFunnels,
  updateFunnel,
} from './funnel-configuration.service.js'
import {
  customFunnelAnalyticsQuerySchema,
  createFunnelSchema,
  funnelIdParamsSchema,
  funnelWebsiteQuerySchema,
  updateFunnelSchema,
} from './funnel.schema.js'

const router = Router()
export const funnelConfigurationRoutes = Router()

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

router.get('/funnels/:funnelId', async (req, res, next) => {
  const params = funnelIdParamsSchema.safeParse(req.params)
  const parsed = customFunnelAnalyticsQuerySchema.safeParse(req.query)
  if (!params.success || !parsed.success) {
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

  try {
    const funnel = await getFunnel(params.data.funnelId, filters.websiteId)
    if (!funnel) {
      res.status(404).json({
        success: false,
        error: { code: 'FUNNEL_NOT_FOUND', message: 'Funnel not found' },
      })
      return
    }

    const results = await getCustomFunnelResults(filters, funnel.steps)
    res.json({
      success: true,
      data: {
        id: funnel.id,
        websiteId: funnel.websiteId,
        name: funnel.name,
        steps: results.steps.map((step, position) => ({
          ...step,
          position,
        })),
        conversionRate: results.conversionRate,
      },
    })
  } catch (error) {
    next(error)
  }
})

funnelConfigurationRoutes.get('/', async (req, res) => {
  const parsed = funnelWebsiteQuerySchema.safeParse(req.query)
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Invalid website filter' },
    })
    return
  }

  const data = await listFunnels(parsed.data.websiteId)
  res.json({ success: true, data })
})

funnelConfigurationRoutes.post('/', async (req, res, next) => {
  const parsed = createFunnelSchema.safeParse(req.body)
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Invalid funnel details' },
    })
    return
  }

  try {
    const data = await createFunnel(parsed.data)
    res.status(201).json({ success: true, data })
  } catch (error) {
    if (error instanceof FunnelWebsiteNotFoundError) {
      res.status(404).json({
        success: false,
        error: { code: 'WEBSITE_NOT_FOUND', message: 'Website not found' },
      })
      return
    }
    next(error)
  }
})

funnelConfigurationRoutes.put('/:funnelId', async (req, res, next) => {
  const params = funnelIdParamsSchema.safeParse(req.params)
  const parsed = updateFunnelSchema.safeParse(req.body)
  if (!params.success || !parsed.success) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Invalid funnel details' },
    })
    return
  }

  try {
    const data = await updateFunnel(params.data.funnelId, parsed.data)
    if (!data) {
      res.status(404).json({
        success: false,
        error: { code: 'FUNNEL_NOT_FOUND', message: 'Funnel not found' },
      })
      return
    }
    res.json({ success: true, data })
  } catch (error) {
    if (error instanceof FunnelWebsiteNotFoundError) {
      res.status(404).json({
        success: false,
        error: { code: 'WEBSITE_NOT_FOUND', message: 'Website not found' },
      })
      return
    }
    next(error)
  }
})

funnelConfigurationRoutes.delete('/:funnelId', async (req, res) => {
  const params = funnelIdParamsSchema.safeParse(req.params)
  const query = funnelWebsiteQuerySchema.safeParse(req.query)
  if (!params.success || !query.success) {
    res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: 'Invalid funnel filter' },
    })
    return
  }

  const deleted = await deleteFunnel(params.data.funnelId, query.data.websiteId)
  if (!deleted) {
    res.status(404).json({
      success: false,
      error: { code: 'FUNNEL_NOT_FOUND', message: 'Funnel not found' },
    })
    return
  }
  res.json({ success: true, data: { id: params.data.funnelId } })
})

export default router
