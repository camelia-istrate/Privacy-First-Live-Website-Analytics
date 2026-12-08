import { Link } from 'react-router'
import './pages.css'

export default function CheckoutPage() {
  return (
    <section className="store-page message-page">
      <p className="store-eyebrow">Almost yours</p>
      <h1>Checkout is on its way.</h1>
      <p className="message-description">
        This demo will use a simulated checkout and will never ask for personal
        or payment details.
      </p>
      <Link className="text-link" to="/cart">
        ← Return to your bag
      </Link>
    </section>
  )
}
