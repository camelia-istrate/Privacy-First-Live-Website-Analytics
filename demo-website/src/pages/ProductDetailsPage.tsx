import { Link, useParams } from 'react-router'
import './pages.css'

export default function ProductDetailsPage() {
  const { id } = useParams()
  return (
    <section className="store-page message-page">
      <p className="store-eyebrow">Product {id}</p>
      <h1>Product details are coming soon.</h1>
      <p className="message-description">
        Product pages will be added with the catalog in a later task.
      </p>
      <Link className="text-link" to="/products">
        ← Back to the collection
      </Link>
    </section>
  )
}
