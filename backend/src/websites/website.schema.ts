import { z } from 'zod'

const domainPattern =
  /^(?=.{1,253}$)(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)*[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/

export const createWebsiteSchema = z.strictObject({
  name: z.string().trim().min(1).max(100),
  domain: z
    .string()
    .trim()
    .max(253)
    .regex(domainPattern, 'Expected a hostname, not a URL')
    .transform((domain) => domain.toLowerCase()),
})

export type CreateWebsiteInput = z.infer<typeof createWebsiteSchema>
