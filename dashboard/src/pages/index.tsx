import { useState, type ReactNode } from 'react'
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PeriodFilter,
  StatCard,
} from '../shared/components'
import PageViewsChart from '../features/traffic/PageViewsChart'
import TrafficSourcesChart from '../features/traffic/TrafficSourcesChart'
import {
  useTrafficBreakdown,
} from '../features/traffic/useTrafficBreakdown'
import type {
  ReferrerSource,
  TopPage,
} from '../features/traffic/trafficApi'
import {
  useTrafficOverview,
  type TrafficPeriod,
} from '../features/traffic/useTrafficOverview'
import '../features/traffic/traffic.css'

function PageHeading({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string
  title: string
  description: string
  children?: ReactNode
}) {
  return (
    <div className="page-heading">
      <div className="page-heading-copy">
        <p className="page-kicker">{eyebrow}</p>
        <h1 className="page-title">{title}</h1>
        <p className="page-description">{description}</p>
      </div>
      {children}
    </div>
  )
}

function PlaceholderPage({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description: string
}) {
  return (
    <>
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      <EmptyState
        title="This page is ready for analytics"
        description="The shared dashboard layout is in place. Data and page-specific features will be added in upcoming tasks."
        icon="PF"
      />
    </>
  )
}

export function TrafficOverviewPage() {
  const [period, setPeriod] = useState<TrafficPeriod>('7d')
  const { data, loading, error, retry } = useTrafficOverview(period)

  const pageViews = data?.overview.pageViews ?? 0
  const sessions = data?.overview.sessions ?? 0
  const viewsPerSession =
    sessions === 0 ? 0 : Number((pageViews / sessions).toFixed(2))
  const hasActivity = pageViews > 0 || sessions > 0

  return (
    <>
      <PageHeading
        eyebrow="Your website at a glance"
        title="Traffic overview"
        description="A clear view of visitor activity, built around privacy-first analytics."
      >
        <PeriodFilter
          defaultValue={period}
          onChange={(value) => setPeriod(value as TrafficPeriod)}
        />
      </PageHeading>

      {loading ? (
        <LoadingState label="Loading traffic analytics" />
      ) : error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : (
        <>
          <section className="stat-grid" aria-label="Key traffic statistics">
            <StatCard
              label="Page views"
              value={pageViews.toLocaleString()}
              note="In the selected period"
              icon="PV"
            />
            <StatCard
              label="Sessions"
              value={sessions.toLocaleString()}
              note="Sessions started in this period"
              icon="SE"
            />
            <StatCard
              label="Page views per session"
              value={viewsPerSession.toLocaleString()}
              note="Average page views in each session"
              icon="AV"
            />
          </section>

          <section className="content-panel" aria-labelledby="activity-heading">
            <div className="content-panel-heading">
              <div>
                <h2 id="activity-heading">Visitor activity</h2>
                <p>Daily page views in the selected period</p>
              </div>
            </div>

            {hasActivity && (data?.pageViewsOverTime.length ?? 0) > 0 ? (
              <PageViewsChart data={data?.pageViewsOverTime ?? []} />
            ) : (
              <EmptyState
                title="No traffic in this period"
                description="Page views and sessions will appear here after your website sends events."
                icon="PV"
                compact
              />
            )}
          </section>
        </>
      )}
    </>
  )
}

export function TopPagesPage() {
  const [period, setPeriod] = useState<TrafficPeriod>('7d')
  const { data, loading, error, retry } = useTrafficBreakdown(period, 'pages')
  const pages = (data ?? []) as TopPage[]

  return (
    <>
      <PageHeading
        eyebrow="Content"
        title="Top pages"
        description="See which pages attract the most visitor attention."
      >
        <PeriodFilter
          defaultValue={period}
          onChange={(value) => setPeriod(value as TrafficPeriod)}
        />
      </PageHeading>

      {loading ? (
        <LoadingState label="Loading top pages" />
      ) : error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : pages.length === 0 ? (
        <EmptyState
          title="No page views in this period"
          description="Popular pages will appear here after your website sends page view events."
          icon="TP"
        />
      ) : (
        <section className="content-panel" aria-labelledby="top-pages-heading">
          <div className="content-panel-heading">
            <div>
              <h2 id="top-pages-heading">Most viewed pages</h2>
              <p>Page views in the selected period</p>
            </div>
          </div>

          <div className="analytics-table-wrap">
            <table className="analytics-table">
              <thead>
                <tr>
                  <th scope="col">Page</th>
                  <th scope="col">Page views</th>
                </tr>
              </thead>
              <tbody>
                {pages.map((page, index) => (
                  <tr key={page.path}>
                    <td>
                      <span className="table-rank">{index + 1}</span>
                      <code>{page.path}</code>
                    </td>
                    <td>{page.pageViews.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}

export function TrafficSourcesPage() {
  const [period, setPeriod] = useState<TrafficPeriod>('7d')
  const { data, loading, error, retry } = useTrafficBreakdown(
    period,
    'sources',
  )
  const sources = (data ?? []) as ReferrerSource[]

  return (
    <>
      <PageHeading
        eyebrow="Acquisition"
        title="Traffic sources"
        description="Understand where visits to your website come from."
      >
        <PeriodFilter
          defaultValue={period}
          onChange={(value) => setPeriod(value as TrafficPeriod)}
        />
      </PageHeading>

      {loading ? (
        <LoadingState label="Loading traffic sources" />
      ) : error ? (
        <ErrorState message={error} onRetry={retry} />
      ) : sources.length === 0 ? (
        <EmptyState
          title="No traffic sources in this period"
          description="Traffic sources will appear here after sessions have been recorded."
          icon="TS"
        />
      ) : (
        <section
          className="content-panel"
          aria-labelledby="traffic-sources-heading"
        >
          <div className="content-panel-heading">
            <div>
              <h2 id="traffic-sources-heading">Sessions by source</h2>
              <p>Share of sessions in the selected period</p>
            </div>
          </div>

          <div className="sources-panel-content">
            <TrafficSourcesChart data={sources} />
            <ul className="source-list">
              {sources.map((source, index) => (
                <li key={source.source}>
                  <span
                    className="source-color"
                    style={{
                      backgroundColor: [
                        '#147d63',
                        '#63a68d',
                        '#a8cbb9',
                        '#d2e4d8',
                        '#e6eee8',
                      ][index % 5],
                    }}
                    aria-hidden="true"
                  />
                  <span className="source-name">{source.source}</span>
                  <span className="source-sessions">
                    {source.sessions.toLocaleString()}
                  </span>
                  <span className="source-percentage">
                    {source.percentage}%
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  )
}

export function NavigationPathsPage() {
  return (
    <PlaceholderPage
      eyebrow="Behavior"
      title="Navigation paths"
      description="Explore the page journeys visitors take through your website."
    />
  )
}

export function ConversionFunnelsPage() {
  return (
    <PlaceholderPage
      eyebrow="Behavior"
      title="Conversion funnels"
      description="See how visitors move through important steps on your website."
    />
  )
}

export function LiveActivityPage() {
  return (
    <PlaceholderPage
      eyebrow="Real time"
      title="Live activity"
      description="Follow recent visitor activity as it happens."
    />
  )
}

export function PrivacyCenterPage() {
  return (
    <PlaceholderPage
      eyebrow="Workspace"
      title="Privacy center"
      description="Review the privacy choices and data practices for your analytics setup."
    />
  )
}

export function WebsiteIntegrationPage() {
  return (
    <PlaceholderPage
      eyebrow="Workspace"
      title="Website integration"
      description="Find the information needed to connect a website to analytics."
    />
  )
}

export function NotFoundPage() {
  return (
    <PlaceholderPage
      eyebrow="Page not found"
      title="We couldn't find that page"
      description="The address may be incorrect, or the page may have moved."
    />
  )
}
