import { useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import { useCart } from '../cart/CartContext'
import { getCartSummary } from '../cart/cartSummary'
import { productPriceFormatter } from '../data/products'
import { track } from '../tracking/track'
import './pages.css'

export default function CheckoutPage() {
  const { items, order, placeOrder } = useCart()
  const { lines, total } = getCartSummary(items)
  const navigate = useNavigate()
  const hasItems = lines.length > 0
  const checkoutStarted = useRef(false)
  const submission = useRef<{ previousOrder: typeof order } | null>(null)

  useEffect(() => {
    if (hasItems && !checkoutStarted.current) {
      checkoutStarted.current = true
      track('checkout_started')
    }
  }, [hasItems])

  useEffect(() => {
    if (
      submission.current &&
      order &&
      order !== submission.current.previousOrder
    ) {
      submission.current = null
      track('purchase')
      void navigate('/confirmation', { replace: true })
    }
  }, [order, navigate])

  if (!hasItems) {
    return (
      <section className="store-page message-page">
        <h1>Your bag is empty.</h1>
        <Link className="text-link" to="/products">
          Browse the collection
        </Link>
      </section>
    )
  }

  function completeCheckout() {
    if (submission.current) {
      return
    }

    submission.current = { previousOrder: order }
    placeOrder()
  }

  return (
    <section className="store-page cart-page">
      <h1>Checkout</h1>
      <ul className="cart-items" aria-label="Order summary">
        {lines.map(({ product, quantity, subtotal }) => (
          <li className="checkout-line" key={product.id}>
            <div>
              <h2>{product.name}</h2>
              <p>Quantity: {quantity}</p>
            </div>
            <strong>{productPriceFormatter.format(subtotal)}</strong>
          </li>
        ))}
      </ul>
      <p className="cart-total">
        <span>Total</span>
        <strong>{productPriceFormatter.format(total)}</strong>
      </p>
      <div className="checkout-actions">
        <Link className="text-link" to="/cart">
          ← Return to your bag
        </Link>
        <button
          className="store-button"
          type="button"
          onClick={completeCheckout}
        >
          Place simulated order
        </button>
      </div>
    </section>
  )
}
