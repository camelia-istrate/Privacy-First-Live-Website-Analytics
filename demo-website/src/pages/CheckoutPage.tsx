import { Link, useNavigate } from 'react-router'
import { useCart } from '../cart/CartContext'
import { getCartSummary } from '../cart/cartSummary'
import { productPriceFormatter } from '../data/products'
import './pages.css'

export default function CheckoutPage() {
  const { items, placeOrder } = useCart()
  const { lines, total } = getCartSummary(items)
  const navigate = useNavigate()

  if (lines.length === 0) {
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
    placeOrder()
    void navigate('/confirmation', { replace: true })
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
