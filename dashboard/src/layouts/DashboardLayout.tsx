import { Link, NavLink, Outlet } from 'react-router'
import { BackendConnectionStatus } from '../shared/components'
import './DashboardLayout.css'
import { useWebsites } from '../shared/WebsiteContext'

type NavigationItem = {
  to: string
  label: string
  abbreviation: string
  end?: boolean
}

const navigationItems: NavigationItem[] = [
  { to: '/', label: 'Traffic overview', abbreviation: 'TO', end: true },
  { to: '/pages', label: 'Top pages', abbreviation: 'TP' },
  { to: '/sources', label: 'Traffic sources', abbreviation: 'TS' },
  { to: '/navigation', label: 'Navigation paths', abbreviation: 'NP' },
  { to: '/funnels', label: 'Conversion funnels', abbreviation: 'CF' },
  { to: '/live', label: 'Live activity', abbreviation: 'LA' },
  { to: '/simulator', label: 'Traffic simulator', abbreviation: 'SIM' },
]

const workspaceItems: NavigationItem[] = [
  { to: '/privacy', label: 'Privacy center', abbreviation: 'PC' },
  { to: '/integration', label: 'Website integration', abbreviation: 'WI' },
  { to: '/websites', label: 'Website management', abbreviation: 'WM' },
]

function NavigationLinks({ items }: { items: NavigationItem[] }) {
  return (
    <ul className="navigation-list">
      {items.map((item) => (
        <li key={item.to}>
          <NavLink
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `navigation-link${isActive ? ' is-active' : ''}`
            }
          >
            <span className="navigation-abbreviation" aria-hidden="true">
              {item.abbreviation}
            </span>
            <span>{item.label}</span>
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

export default function DashboardLayout() {
  const { websites, selectedWebsiteId, selectWebsite, loading } = useWebsites()
  const selectedWebsite = websites.find(({ id }) => id === selectedWebsiteId)
  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <Link
          className="dashboard-brand"
          to="/"
          aria-label="Privacy First home"
        >
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" fill="none">
              <path
                d="M16 3.5 26 7v7.4c0 6.1-4.1 11.6-10 14.1-5.9-2.5-10-8-10-14.1V7l10-3.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="m11.5 15.8 3 3 6-6.2"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.8"
              />
            </svg>
          </span>
          <span className="brand-copy">
            <strong>Privacy First</strong>
            <span>Analytics</span>
          </span>
        </Link>

        <div className="sidebar-section">
          <p className="sidebar-label">ANALYTICS</p>
          <nav aria-label="Analytics navigation">
            <NavigationLinks items={navigationItems} />
          </nav>
        </div>

        <div className="sidebar-section workspace-navigation">
          <p className="sidebar-label">WORKSPACE</p>
          <nav aria-label="Workspace navigation">
            <NavigationLinks items={workspaceItems} />
          </nav>
        </div>

        <div className="sidebar-footer">
          <span className="sidebar-footer-mark" aria-hidden="true">
            PF
          </span>
          <span>
            <strong>Privacy by design</strong>
            <small>Simple, respectful analytics</small>
          </span>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-header">
          <div className="header-context">
            <span className="header-context-dot" aria-hidden="true" />
            <span>Analytics workspace</span>
          </div>
          <BackendConnectionStatus />
          <label className="website-selector" aria-label="Select website">
            <span className="website-avatar" aria-hidden="true">
              {(selectedWebsite?.name ?? selectedWebsiteId)
                .slice(0, 1)
                .toUpperCase()}
            </span>
            <span className="website-selector-copy">
              <small>WEBSITE</small>
              <select
                aria-label="Selected website"
                value={selectedWebsiteId}
                disabled={loading || websites.length === 0}
                onChange={(event) => selectWebsite(event.target.value)}
              >
                {websites.length === 0 && (
                  <option value={selectedWebsiteId}>
                    {loading ? 'Loading websites…' : selectedWebsiteId}
                  </option>
                )}
                {websites.map((website) => (
                  <option key={website.id} value={website.id}>
                    {website.name}
                  </option>
                ))}
              </select>
            </span>
          </label>
        </header>

        <main className="dashboard-content">
          <Outlet />
        </main>
        <footer className="dashboard-footer">
          <span>Privacy First Analytics</span>
          <span>Understand what visitors do, not who they are.</span>
        </footer>
      </div>
    </div>
  )
}
