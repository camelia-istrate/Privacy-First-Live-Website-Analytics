import { Router } from 'express'
import { createWebsiteSchema } from './website.schema.js'
import {
  createWebsite,
  listWebsites,
  WebsiteConflictError,
} from './website.service.js'

const router = Router()

router.get('/', async (_request, response, next) => {
  try {
    const data = await listWebsites()
    response.json({ success: true, data })
  } catch (error) {
    next(error)
  }
})

router.post('/', async (request, response, next) => {
  const parsed = createWebsiteSchema.safeParse(request.body)

  if (!parsed.success) {
    response.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid website details',
      },
    })
    return
  }

  try {
    const data = await createWebsite(parsed.data)
    response.status(201).json({ success: true, data })
  } catch (error) {
    if (error instanceof WebsiteConflictError) {
      response.status(409).json({
        success: false,
        error: {
          code: 'WEBSITE_ID_CONFLICT',
          message: 'Could not generate a unique website identifier',
        },
      })
      return
    }

    next(error)
  }
})

export default router
