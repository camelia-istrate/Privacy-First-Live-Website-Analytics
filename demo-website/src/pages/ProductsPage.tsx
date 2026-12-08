import { Link } from 'react-router'
import { productPriceFormatter, products } from '../data/products'
import './pages.css'

export default function ProductsPage() {
  return (
    <section className="store-page catalog-page">
      <h1>The collection</h1>
      <ul className="product-grid">
        {products.map((product) => (
          <li key={product.id}>
            <Link className="product-card" to={`/products/${product.id}`}>
              <div
                className={`product-art product-art--${product.art}`}
                aria-hidden="true"
              />
              <p className="product-category">{product.category}</p>
              <h2>{product.name}</h2>
              <p className="product-price">
                {productPriceFormatter.format(product.price)}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
