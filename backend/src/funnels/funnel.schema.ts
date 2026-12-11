import { z } from 'zod'
import { allowedEventTypes } from '../events/event.schema.js'

const websiteIdSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[a-zA-Z0-9-]+$/)

const funnelStepsSchema = z
  .array(
    z.strictObject({
      eventType: z.enum(allowedEventTypes),
    }),
  )
  .min(2)
  .max(10)

export const funnelWebsiteQuerySchema = z.strictObject({
  websiteId: websiteIdSchema,
})

export const customFunnelAnalyticsQuerySchema = z.strictObject({
  websiteId: websiteIdSchema,
  from: z.iso.datetime({ offset: true }).optional(),
  to: z.iso.datetime({ offset: true }).optional(),
})

export const createFunnelSchema = z.strictObject({
  websiteId: websiteIdSchema,
  name: z.string().trim().min(1).max(100),
  steps: funnelStepsSchema,
})

export const updateFunnelSchema = createFunnelSchema

export const funnelIdParamsSchema = z.strictObject({
  funnelId: z.uuid(),
})

export type SaveFunnelInput = z.infer<typeof createFunnelSchema>
