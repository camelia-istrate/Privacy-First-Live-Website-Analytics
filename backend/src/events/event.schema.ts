import { z } from 'zod'

export const allowedEventTypes = [
  'page_view',
  'product_view',
  'add_to_cart',
  'remove_from_cart',
  'checkout_started',
  'purchase',
] as const

function containsPersonalContactInfo(path: string) {
  // URL.pathname can contain percent-encoded characters, so inspect its
  // decoded form before allowing it to be stored or used in analytics.
  const decodedPath = (() => {
    try {
      return decodeURIComponent(path)
    } catch {
      return null
    }
  })()

  if (decodedPath === null) {
    return true
  }

  return (
    /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(decodedPath) ||
    /(?:\+?\d[\d\s().-]{7,}\d)/.test(decodedPath)
  )
}

const pathSchema = z
  .string()
  .min(1)
  .max(2048)
  .regex(/^\/(?!\/)[^\s?#]*$/, {
    message:
      'Path must be a relative route without query parameters or fragments',
  })
  .refine((path) => !containsPersonalContactInfo(path), {
    message:
      'Path must not contain an email address, phone number, or malformed encoding',
  })

const referrerDomainSchema = z
  .string()
  .max(253)
  .regex(
    /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/,
    { message: 'Expected a domain name, not a full URL' },
  )
  .nullable()
  .refine(
    (domain) => domain === null || !containsPersonalContactInfo(domain),
    { message: 'Referrer domain must not contain personal contact details' },
  )
  .transform((domain) => domain?.toLowerCase() ?? null)

export const eventSchema = z.strictObject({
  eventId: z.uuid(),
  websiteId: z
    .string()
    .min(1)
    .max(64)
    .regex(/^[a-zA-Z0-9-]+$/),
  sessionId: z.uuid(),
  eventType: z.enum(allowedEventTypes),
  path: pathSchema,
  referrerDomain: referrerDomainSchema,
  timestamp: z.iso.datetime(),
})

export type EventPayload = z.infer<typeof eventSchema>
