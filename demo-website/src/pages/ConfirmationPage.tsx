import { Link } from 'react-router'
import './pages.css'

export default function ConfirmationPage() {
  return (
    <section className="store-page message-page">
      <p className="store-eyebrow">Thank you</p>
      <h1>Your order confirmation will appear here.</h1>
      <p className="message-description">
        Orders are simulated in this demo. No payment is collected.
      </p>
      <Link className="text-link" to="/products">
        Continue browsing →
      </Link>
    </section>
  )
}
