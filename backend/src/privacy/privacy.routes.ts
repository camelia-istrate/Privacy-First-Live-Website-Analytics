import { Router } from 'express'
import { allowedEventTypes } from '../events/event.schema.js'
import { getDataRetentionDays } from '../retention/retention.config.js'
import {
  getPrivacyAuditCounters,
  MAX_EVENT_PAYLOAD_BYTES,
} from './privacy.audit.js'

const router = Router()

router.get('/status', (_request, response) => {
  response.json({
    success: true,
    data: {
      retention: { days: getDataRetentionDays() },
      collection: {
        allowedEventTypes,
        maxPayloadBytes: MAX_EVENT_PAYLOAD_BYTES,
        path: {
          queryParametersAllowed: false,
          fragmentsAllowed: false,
          emailAddressesAllowed: false,
          phoneNumbersAllowed: false,
          malformedEncodingAllowed: false,
        },
        referrer: {
          hostnameOnly: true,
          normalizedToLowercase: true,
          emailAddressesAllowed: false,
          phoneNumbersAllowed: false,
        },
      },
    },
  })
})

router.get('/audit', (_request, response) => {
  response.json({
    success: true,
    data: {
      ...getPrivacyAuditCounters(),
      scope: 'since_process_start',
      storage: 'in_memory',
    },
  })
})

export default router
