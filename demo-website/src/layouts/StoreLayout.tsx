import { Link, NavLink, Outlet } from 'react-router'
import { useCart } from '../cart/CartContext'
import './StoreLayout.css'

export default function StoreLayout() {
  const { items } = useCart()
  const itemCount = items.reduce((total, item) => total + item.quantity, 0)

  return (
    <div className="store-shell">
      <div className="announcement-bar">
        Thoughtful things for everyday life <span aria-hidden="true">·</span>{' '}
        Free shipping over $50
      </div>

      <header className="store-header">
        <Link className="store-brand" to="/" aria-label="Fieldnotes home">
          <span className="store-brand-mark" aria-hidden="true">
            F.
          </span>
          <span>fieldnotes</span>
        </Link>

        <nav className="store-navigation" aria-label="Main navigation">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/products">Shop</NavLink>
        </nav>

        <Link
          className="cart-link"
          to="/cart"
          aria-label={`Shopping bag, ${itemCount} items`}
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M5.5 8.5h13l1 12h-15l1-12Z"
              stroke="currentColor"
              strokeLinejoin="round"
              strokeWidth="1.5"
            />
            <path
              d="M9 9V6a3 3 0 0 1 6 0v3"
              stroke="currentColor"
              strokeLinecap="round"
              strokeWidth="1.5"
            />
          </svg>
          <span>Bag ({itemCount})</span>
        </Link>
      </header>

      <main className="store-main">
        <Outlet />
      </main>

      <footer className="store-footer">
        <Link className="store-brand store-brand-footer" to="/">
          <span className="store-brand-mark" aria-hidden="true">
            F.
          </span>
          <span>fieldnotes</span>
        </Link>
        <p>A small collection of useful things, made to be kept.</p>
        <span className="footer-note">
          A fictional store for an analytics demo.
        </span>
      </footer>
    </div>
  )
}
