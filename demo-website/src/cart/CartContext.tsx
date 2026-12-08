import { createContext, useContext, useState, type ReactNode } from 'react'
import { getCartSummary } from './cartSummary'

export type CartItem = {
  productId: string
  quantity: number
}

type CartState = {
  items: CartItem[]
  order: ReturnType<typeof getCartSummary> | null
}

type CartContextValue = CartState & {
  addItem: (productId: string) => void
  changeQuantity: (productId: string, change: -1 | 1) => void
  removeItem: (productId: string) => void
  placeOrder: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartState>({ items: [], order: null })

  function setItems(update: (items: CartItem[]) => CartItem[]) {
    setCart((current) => ({ ...current, items: update(current.items) }))
  }

  function addItem(productId: string) {
    setItems((current) => {
      if (current.some((item) => item.productId === productId)) {
        return current.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        )
      }

      return [...current, { productId, quantity: 1 }]
    })
  }

  function changeQuantity(productId: string, change: -1 | 1) {
    setItems((current) =>
      current.map((item) =>
        item.productId === productId
          ? { ...item, quantity: Math.max(1, item.quantity + change) }
          : item,
      ),
    )
  }

  function removeItem(productId: string) {
    setItems((current) =>
      current.filter((item) => item.productId !== productId),
    )
  }

  function placeOrder() {
    setCart((current) => {
      const order = getCartSummary(current.items)

      if (order.lines.length === 0) {
        return current
      }

      return { items: [], order }
    })
  }

  return (
    <CartContext.Provider
      value={{ ...cart, addItem, changeQuantity, removeItem, placeOrder }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const cart = useContext(CartContext)

  if (!cart) {
    throw new Error('useCart must be used within CartProvider')
  }

  return cart
}
