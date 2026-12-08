import { Link, useParams } from 'react-router'
import { productPriceFormatter, products } from '../data/products'
import './pages.css'

export default function ProductDetailsPage() {
  const { id } = useParams()
  const product = products.find((item) => item.id === id)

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
        </div>
      </div>
    </section>
  )
}
