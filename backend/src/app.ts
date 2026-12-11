import cors from 'cors'
import express, { type ErrorRequestHandler } from 'express'
import swaggerUi from 'swagger-ui-express'
import openApiSpec from './docs/openapi.js'
import createEventRoutes from './events/event.routes.js'
import navigationRoutes from './navigation/navigation.routes.js'
import funnelRoutes, {
  funnelConfigurationRoutes,
} from './funnels/funnel.routes.js'
import path from 'node:path'
import trafficRoutes from './traffic/traffic.routes.js'
import realtimeRoutes from './realtime/realtime.routes.js'
import { publishAnalyticsUpdated } from './realtime/realtime.service.js'
import { collectorRateLimiter } from './security/collector-rate-limit.js'
import privacyRoutes from './privacy/privacy.routes.js'
import websiteRoutes from './websites/website.routes.js'
import {
  MAX_EVENT_PAYLOAD_BYTES,
  trackCollectorAudit,
} from './privacy/privacy.audit.js'

const app = express()

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://localhost:5174'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type'],
  }),
)
// Apply request limiting before parsing the body so excessive traffic does not
// consume JSON parsing work. CORS preflights do not count as collector events.
app.use('/api/events', trackCollectorAudit)
app.use('/api/events', collectorRateLimiter)
// Event payload fields have strict schema limits; keep the HTTP body limit
// similarly small to avoid buffering oversized requests.
app.use(express.json({ limit: MAX_EVENT_PAYLOAD_BYTES }))

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(openApiSpec))

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    data: { status: 'ok' },
  })
})

app.get('/tracker.js', (_req, res, next) => {
  res.sendFile(
    path.resolve(process.cwd(), '../tracking-sdk/tracker.js'),
    (error) => {
      if (error) next(error)
    },
  )
})

app.use('/api/events', createEventRoutes(publishAnalyticsUpdated))
app.use('/api/analytics', navigationRoutes)
app.use('/api/analytics', funnelRoutes)
app.use('/api/funnels', funnelConfigurationRoutes)
app.use('/api/analytics', trafficRoutes)
app.use('/api/analytics', realtimeRoutes)
app.use('/api/privacy', privacyRoutes)
app.use('/api/websites', websiteRoutes)

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: 'Route not found' },
  })
})

const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (
    typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    error.type === 'entity.too.large'
  ) {
    res.status(413).json({
      success: false,
      error: { code: 'PAYLOAD_TOO_LARGE', message: 'Request payload too large' },
    })
    return
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    error.type === 'entity.parse.failed'
  ) {
    res.status(400).json({
      success: false,
      error: { code: 'INVALID_JSON', message: 'Invalid JSON request body' },
    })
    return
  }

  const status =
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number'
      ? error.status
      : 500

  const isClientError = status >= 400 && status < 500

  res.status(status).json({
    success: false,
    error: {
      code: isClientError ? 'BAD_REQUEST' : 'INTERNAL_SERVER_ERROR',
      message: isClientError ? 'Invalid request' : 'Internal server error',
    },
  })
}

app.use(errorHandler)

export default app
