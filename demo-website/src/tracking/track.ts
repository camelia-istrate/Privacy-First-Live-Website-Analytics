export type StoreEvent =
  | 'product_view'
  | 'add_to_cart'
  | 'remove_from_cart'
  | 'checkout_started'
  | 'purchase'

export function track(eventType: StoreEvent) {
  console.info('[Mock tracking]', eventType)
}
