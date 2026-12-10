import { apiRequest } from '../../shared/apiClient'

export type FunnelStep = {
  eventType:
    | 'page_view'
    | 'product_view'
    | 'add_to_cart'
    | 'checkout_started'
    | 'purchase'
  sessions: number
  dropOffRate: number | null
}

export type ConversionFunnel = {
  steps: FunnelStep[]
  conversionRate: number | null
}

export function getConversionFunnel(
  filters: { websiteId: string; from: string; to: string },
  signal: AbortSignal,
) {
  return apiRequest<ConversionFunnel>(
    `/api/analytics/funnel?${new URLSearchParams(filters)}`,
    { signal },
  )
}
