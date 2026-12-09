import { Router } from 'express'
import { z } from 'zod'
import { getNavigationPaths } from './navigation.service.js'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const querySchema = z.strictObject({
  websiteId: z
    .string()
    .min(1)
    .max(64)
    .regex(/^[a-zA-Z0-9-]+$/)
    .default('demo-store'),
  from: z.iso.datetime({ offset: true }).optional(),
  to: z.iso.datetime({ offset: true }).optional(),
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

  const { websiteId, from, to, limit } = parsed.data
  const end = to
    ? Date.parse(to)
    : from
      ? Date.parse(from) + WEEK_MS
      : Date.now()
  const start = from ? Date.parse(from) : end - WEEK_MS

  if (!(start < end)) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'from must be earlier than to',
      },
    })
    return
  }

  const paths = await getNavigationPaths({
    websiteId,
    from: new Date(start),
    to: new Date(end),
  })
  res.json({ success: true, data: { paths: paths.slice(0, limit) } })
})

export default router
