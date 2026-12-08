import { Link } from 'react-router'
import { useCart } from '../cart/CartContext'
import { productPriceFormatter } from '../data/products'
import './pages.css'

export default function ConfirmationPage() {
  const { order } = useCart()

  return (
    <section className="store-page message-page">
      <h1>{order ? 'Simulated order confirmed' : 'No order to confirm'}</h1>
      {order && (
        <p className="message-description">
          {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'} ·{' '}
          {productPriceFormatter.format(order.total)}
        </p>
      )}
      <Link className="text-link" to="/products">
        Continue browsing →
      </Link>
    </section>
  )
}
