import { z } from 'zod'

const eventTypes = [
  'page_view',
  'product_view',
  'add_to_cart',
  'remove_from_cart',
  'checkout_started',
  'purchase',
] as const

const pathSchema = z
  .string()
  .min(1)
  .max(2048)
  .regex(/^\/(?!\/)[^\s?#]*$/, {
    message:
      'Path must be a relative route without query parameters or fragments',
  })
  .refine(
    (path) =>
      !/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(path) &&
      !/(?:\+?\d[\d\s().-]{7,}\d)/.test(path),
    { message: 'Path must not contain an email address or phone number' },
  )

const referrerDomainSchema = z
  .string()
  .max(253)
  .regex(
    /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/,
    { message: 'Expected a domain name, not a full URL' },
  )
  .nullable()

export const eventSchema = z.strictObject({
  eventId: z.uuid(),
  websiteId: z
    .string()
    .min(1)
    .max(64)
    .regex(/^[a-zA-Z0-9-]+$/),
  sessionId: z.uuid(),
  eventType: z.enum(eventTypes),
  path: pathSchema,
  referrerDomain: referrerDomainSchema,
  timestamp: z.iso.datetime(),
})

export type EventPayload = z.infer<typeof eventSchema>
