import { Link } from 'react-router'
import './pages.css'

export default function NotFoundPage() {
  return (
    <section className="store-page message-page">
      <p className="store-eyebrow">A little off the map</p>
      <h1>We couldn't find that page.</h1>
      <Link className="text-link" to="/">
        Return home →
      </Link>
    </section>
  )
}
