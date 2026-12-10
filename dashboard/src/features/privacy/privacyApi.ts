import { apiRequest } from '../../shared/apiClient'

export type PrivacyStatus = {
  retention: { days: number }
  collection: {
    allowedEventTypes: string[]
    maxPayloadBytes: number
    path: {
      queryParametersAllowed: boolean
      fragmentsAllowed: boolean
      emailAddressesAllowed: boolean
      phoneNumbersAllowed: boolean
      malformedEncodingAllowed: boolean
    }
    referrer: {
      hostnameOnly: boolean
      normalizedToLowercase: boolean
      emailAddressesAllowed: boolean
      phoneNumbersAllowed: boolean
    }
  }
}

export type PrivacyAudit = {
  acceptedEvents: number
  rejectedEvents: number
  scope: string
  storage: string
}

export function getPrivacyStatus(signal?: AbortSignal) {
  return apiRequest<PrivacyStatus>('/api/privacy/status', { signal })
}

export function getPrivacyAudit(signal?: AbortSignal) {
  return apiRequest<PrivacyAudit>('/api/privacy/audit', { signal })
}
