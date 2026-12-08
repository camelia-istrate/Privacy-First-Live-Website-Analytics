import { Link } from 'react-router'
import './pages.css'

export default function CartPage() {
  return (
    <section className="store-page message-page">
      <p className="store-eyebrow">Your selection</p>
      <h1>Your bag is taking shape.</h1>
      <p className="message-description">
        The shopping bag will be available in the next store update.
      </p>
      <Link className="store-button" to="/products">
        Browse the collection
      </Link>
    </section>
  )
}
