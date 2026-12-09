export type StoreEvent =
  | 'product_view'
  | 'add_to_cart'
  | 'remove_from_cart'
  | 'checkout_started'
  | 'purchase'

declare global {
  interface Window {
    analytics?: {
      track: (eventType: StoreEvent) => void
    }
  }
}

export function track(eventType: StoreEvent) {
  try {
    window.analytics?.track(eventType)
  } catch {
    // Tracking failures must not interrupt store actions.
  }
}
