import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router'
import { useCart } from '../cart/CartContext'
import { productPriceFormatter, products } from '../data/products'
import { track } from '../tracking/track'
import './pages.css'

export default function ProductDetailsPage() {
  const { id } = useParams()
  const { items, addItem } = useCart()
  const product = products.find((item) => item.id === id)
  const productId = product?.id
  const viewedProduct = useRef<string | undefined>(undefined)

  useEffect(() => {
    if (productId && viewedProduct.current !== productId) {
      track('product_view')
    }

    viewedProduct.current = productId
  }, [productId])

  if (!product) {
    return (
      <section className="store-page message-page">
        <h1>Product not found</h1>
        <Link className="text-link" to="/products">
          ← Back to the collection
        </Link>
      </section>
    )
  }

  const quantity =
    items.find((item) => item.productId === product.id)?.quantity ?? 0

  return (
    <section className="store-page product-page">
      <Link className="text-link" to="/products">
        ← Back to the collection
      </Link>
      <div className="product-details">
        <div
          className={`product-art product-art--${product.art}`}
          aria-hidden="true"
        />
        <div>
          <p className="product-category">{product.category}</p>
          <h1>{product.name}</h1>
          <p className="product-price">
            {productPriceFormatter.format(product.price)}
          </p>
          <p className="product-description">{product.description}</p>
          <button
            className="store-button"
            type="button"
            onClick={() => {
              addItem(product.id)
              track('add_to_cart')
            }}
          >
            Add to bag
          </button>
          <p className="product-bag-status" role="status">
            {quantity > 0 && `${quantity} in your bag`}
          </p>
        </div>
      </div>
    </section>
  )
}
