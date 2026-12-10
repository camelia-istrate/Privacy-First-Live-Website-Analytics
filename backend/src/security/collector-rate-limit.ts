import { rateLimit } from 'express-rate-limit'

export function createCollectorRateLimiter(limit = 120) {
  return rateLimit({
    windowMs: 60_000,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: (request) => request.method !== 'POST',
    handler: (_request, response) => {
      response.status(429).json({
        success: false,
        error: {
          code: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many event submissions; try again later',
        },
      })
    },
  })
}

export const collectorRateLimiter = createCollectorRateLimiter()
