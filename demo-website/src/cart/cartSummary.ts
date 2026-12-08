import { products } from '../data/products'
import type { CartItem } from './CartContext'

export function getCartSummary(items: CartItem[]) {
  const lines = items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId)
    return product
      ? [{ ...item, product, subtotal: item.quantity * product.price }]
      : []
  })

  return {
    lines,
    itemCount: lines.reduce((sum, line) => sum + line.quantity, 0),
    total: lines.reduce((sum, line) => sum + line.subtotal, 0),
  }
}
