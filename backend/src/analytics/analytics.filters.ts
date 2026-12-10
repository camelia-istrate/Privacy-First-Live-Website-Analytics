import { z } from 'zod'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000

export const analyticsWebsiteIdSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[a-zA-Z0-9-]+$/)
  .default('demo-store')

export const analyticsQuerySchema = z.strictObject({
  websiteId: analyticsWebsiteIdSchema,
  from: z.iso.datetime({ offset: true }).optional(),
  to: z.iso.datetime({ offset: true }).optional(),
})

export function resolveAnalyticsFilters({
  websiteId,
  from,
  to,
}: z.output<typeof analyticsQuerySchema>) {
  const end = to
    ? Date.parse(to)
    : from
      ? Date.parse(from) + WEEK_MS
      : Date.now()
  const start = from ? Date.parse(from) : end - WEEK_MS

  return start < end
    ? { websiteId, from: new Date(start), to: new Date(end) }
    : null
}
