import { apiRequest } from '../../shared/apiClient'

export type SimulatorEventType =
  | 'page_view'
  | 'product_view'
  | 'add_to_cart'
  | 'remove_from_cart'
  | 'checkout_started'
  | 'purchase'

export type SimulatorEvent = {
  eventType: SimulatorEventType
  path: string
}

export async function sendSimulatorEvent(
  websiteId: string,
  sessionId: string,
  event: SimulatorEvent,
  referrerDomain: string | null,
  signal: AbortSignal,
) {
  return apiRequest<{ eventId: string; receivedAt: string }>('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventId: crypto.randomUUID(),
      websiteId,
      sessionId,
      eventType: event.eventType,
      path: event.path,
      referrerDomain,
      timestamp: new Date().toISOString(),
    }),
    signal,
  })
}
