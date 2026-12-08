import { Link } from 'react-router'
import { useCart } from '../cart/CartContext'
import { productPriceFormatter, products } from '../data/products'
import './pages.css'

export default function CartPage() {
  const { items, changeQuantity, removeItem } = useCart()
  const lines = items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId)
    return product
      ? [{ ...item, product, subtotal: item.quantity * product.price }]
      : []
  })
  const total = lines.reduce((sum, line) => sum + line.subtotal, 0)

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

  return (
    <section className="store-page cart-page">
      <h1>Your bag</h1>
      <ul className="cart-items">
        {lines.map(({ product, quantity, subtotal }) => (
          <li className="cart-item" key={product.id}>
            <div>
              <h2>
                <Link to={`/products/${product.id}`}>{product.name}</Link>
              </h2>
              <p>{productPriceFormatter.format(product.price)} each</p>
            </div>
            <div className="cart-quantity">
              <button
                type="button"
                aria-label={`Decrease quantity of ${product.name}`}
                disabled={quantity === 1}
                onClick={() => changeQuantity(product.id, -1)}
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                aria-label={`Increase quantity of ${product.name}`}
                onClick={() => changeQuantity(product.id, 1)}
              >
                +
              </button>
            </div>
            <strong>{productPriceFormatter.format(subtotal)}</strong>
            <button
              className="cart-remove"
              type="button"
              aria-label={`Remove ${product.name}`}
              onClick={() => removeItem(product.id)}
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
      <p className="cart-total">
        <span>Total</span>
        <strong>{productPriceFormatter.format(total)}</strong>
      </p>
      <Link className="text-link" to="/products">
        Continue shopping
      </Link>
    </section>
  )
}
