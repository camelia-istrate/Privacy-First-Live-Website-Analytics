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

export type FunnelEventType =
  | 'page_view'
  | 'product_view'
  | 'add_to_cart'
  | 'remove_from_cart'
  | 'checkout_started'
  | 'purchase'

export type CustomFunnelStep = {
  position: number
  eventType: FunnelEventType
}

export type CustomFunnel = {
  id: string
  websiteId: string
  name: string
  createdAt: string
  steps: CustomFunnelStep[]
}

export type CustomFunnelResults = {
  id: string
  websiteId: string
  name: string
  steps: (CustomFunnelStep & {
    sessions: number
    dropOffRate: number | null
  })[]
  conversionRate: number | null
}

export type SaveCustomFunnelInput = {
  websiteId: string
  name: string
  steps: { eventType: FunnelEventType }[]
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

export function getCustomFunnels(websiteId: string, signal: AbortSignal) {
  const query = new URLSearchParams({ websiteId })
  return apiRequest<CustomFunnel[]>(`/api/funnels?${query}`, { signal })
}

export function createCustomFunnel(
  input: SaveCustomFunnelInput,
  signal?: AbortSignal,
) {
  return apiRequest<CustomFunnel>('/api/funnels', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    signal,
  })
}

export function updateCustomFunnel(
  funnelId: string,
  input: SaveCustomFunnelInput,
  signal?: AbortSignal,
) {
  return apiRequest<CustomFunnel>(`/api/funnels/${funnelId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
    signal,
  })
}

export function deleteCustomFunnel(
  funnelId: string,
  websiteId: string,
  signal?: AbortSignal,
) {
  const query = new URLSearchParams({ websiteId })
  return apiRequest<{ id: string }>(
    `/api/funnels/${funnelId}?${query}`,
    { method: 'DELETE', signal },
  )
}

export function getCustomFunnelResults(
  funnelId: string,
  filters: { websiteId: string; from: string; to: string },
  signal: AbortSignal,
) {
  const query = new URLSearchParams(filters)
  return apiRequest<CustomFunnelResults>(
    `/api/analytics/funnels/${funnelId}?${query}`,
    { signal },
  )
}
