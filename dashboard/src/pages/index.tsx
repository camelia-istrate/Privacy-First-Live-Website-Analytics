import { useState, type ReactNode } from 'react'
import { useLiveBehaviorData } from '../features/behavior/useLiveBehaviorData'
import LiveActivityPanel from '../features/realtime/LiveActivityPanel'
import ConversionFunnelPanel from '../features/funnels/ConversionFunnelPanel'
import CustomFunnelBuilder from '../features/funnels/CustomFunnelBuilder'
import PrivacyCenterPage from '../features/privacy/PrivacyCenterPage'
import WebsiteIntegrationPage from '../features/privacy/WebsiteIntegrationPage'
import WebsiteManagementPage from '../features/websites/WebsiteManagementPage'
import { getNavigationPaths } from '../features/navigation/navigationApi'
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PeriodFilter,
  StatCard,
} from '../shared/components'
import PageViewsChart from '../features/traffic/PageViewsChart'
import TrafficSourcesChart from '../features/traffic/TrafficSourcesChart'
import { useTrafficBreakdown } from '../features/traffic/useTrafficBreakdown'
import type { ReferrerSource, TopPage } from '../features/traffic/trafficApi'
import {
  useTrafficOverview,
  type TrafficPeriod,
} from '../features/traffic/useTrafficOverview'
import '../features/traffic/traffic.css'
import '../features/navigation/navigation.css'
import '../features/export/export.css'
import { useWebsites } from '../shared/WebsiteContext'
import {
  getPageViewsOverTime,
  getTopPages,
  getTrafficOverview,
  getTrafficSources,
} from '../features/traffic/trafficApi'
import { getFilters } from '../features/traffic/useTrafficOverview'
import {
  downloadStatisticsCsv,
  type StatisticsCsvRow,
} from '../features/export/statisticsCsv'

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
  const { selectedWebsite, selectedWebsiteId } = useWebsites()
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState<string | null>(null)

  async function exportStatistics() {
    setExporting(true)
    setExportError(null)

    try {
      const filters = getFilters(period, selectedWebsiteId)
      const [overview, pageViews, topPages, trafficSources] = await Promise.all([
        getTrafficOverview(filters),
        getPageViewsOverTime(filters),
        getTopPages(filters, 100),
        getTrafficSources(filters),
      ])

      const rows: StatisticsCsvRow[] = [
        {
          category: 'filters',
          metric: 'website',
          dimension: 'id',
          value: filters.websiteId,
        },
        {
          category: 'filters',
          metric: 'website',
          dimension: 'domain',
          value: selectedWebsite?.domain ?? selectedWebsiteId,
        },
        {
          category: 'filters',
          metric: 'period',
          dimension: 'from',
          value: filters.from,
        },
        {
          category: 'filters',
          metric: 'period',
          dimension: 'to',
          value: filters.to,
        },
        {
          category: 'overview',
          metric: 'page_views',
          dimension: 'all',
          value: overview.pageViews,
        },
        {
          category: 'overview',
          metric: 'sessions',
          dimension: 'all',
          value: overview.sessions,
        },
        ...pageViews.map(({ date, pageViews: count }) => ({
          category: 'daily',
          metric: 'page_views',
          dimension: date,
          value: count,
        })),
        ...topPages.pages.map(({ path, pageViews: count }) => ({
          category: 'top_page',
          metric: 'page_views',
          dimension: path,
          value: count,
        })),
        ...trafficSources.referrers.map(({ source, sessions }) => ({
          category: 'traffic_source',
          metric: 'sessions',
          dimension: source,
          value: sessions,
        })),
        ...trafficSources.referrers.map(({ source, percentage }) => ({
          category: 'traffic_source',
          metric: 'share_percent',
          dimension: source,
          value: percentage,
        })),
      ]

      const date = new Date().toISOString().slice(0, 10)
      const websiteSlug = (selectedWebsite?.domain ?? selectedWebsiteId)
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
      downloadStatisticsCsv(rows, `analytics-${websiteSlug}-${period}-${date}.csv`)
    } catch {
      setExportError('Could not export statistics. Check the API connection and try again.')
    } finally {
      setExporting(false)
    }
  }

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
        <div className="statistics-export">
          <button
            className="statistics-export-button"
            type="button"
            onClick={() => void exportStatistics()}
            disabled={exporting}
          >
            {exporting ? 'Preparing CSV…' : 'Export statistics CSV'}
          </button>
          {exportError && (
            <p className="statistics-export-message" role="alert">
              {exportError}
            </p>
          )}
        </div>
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
  const { data, loading, error, retry } = useTrafficBreakdown(period, 'sources')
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
  const [period, setPeriod] = useState<TrafficPeriod>('7d')
  const { data, retry } = useLiveBehaviorData(period, getNavigationPaths)

  return (
    <>
      <PageHeading
        eyebrow="Behavior"
        title="Navigation paths"
        description="See the most frequent page sequences and where each sequence ends."
      >
        <PeriodFilter
          defaultValue={period}
          onChange={(value) => setPeriod(value as TrafficPeriod)}
        />
      </PageHeading>

      {data === undefined ? (
        <LoadingState label="Loading navigation paths" />
      ) : data === null ? (
        <ErrorState
          message="Could not load navigation paths. Check the API connection and try again."
          onRetry={retry}
        />
      ) : data.paths.length === 0 ? (
        <EmptyState
          title="No navigation paths"
          description="Try a different period or visit the demo website to generate activity."
        />
      ) : (
        <section className="content-panel" aria-label="Most frequent paths">
          <ul className="navigation-paths">
            {data.paths.map(({ path, sessionCount, lastObservedPage }) => (
              <li className="navigation-path" key={JSON.stringify(path)}>
                <ol
                  className="navigation-path-steps"
                  aria-label="Pages in visit order"
                >
                  {path.map((page, index) => (
                    <li key={index}>
                      {index > 0 && <span aria-hidden="true">→</span>}
                      <code>{page}</code>
                    </li>
                  ))}
                </ol>
                <strong>
                  {sessionCount.toLocaleString()}{' '}
                  {sessionCount === 1 ? 'session' : 'sessions'}
                </strong>
                <p>
                  Last observed page <code>{lastObservedPage}</code>
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

export function ConversionFunnelsPage() {
  const [period, setPeriod] = useState<TrafficPeriod>('7d')

  return (
    <>
      <PageHeading
        eyebrow="Behavior"
        title="Conversion funnels"
        description="Explore the standard funnel or create a custom event sequence for your website."
      >
        <PeriodFilter
          defaultValue={period}
          onChange={(value) => setPeriod(value as TrafficPeriod)}
        />
      </PageHeading>
      <ConversionFunnelPanel period={period} />
      <CustomFunnelBuilder period={period} />
    </>
  )
}

export function LiveActivityPage() {
  return (
    <>
      <PageHeading
        eyebrow="Real time"
        title="Live activity"
        description="Follow activity received in the last five minutes."
      />
      <LiveActivityPanel />
    </>
  )
}

export { PrivacyCenterPage, WebsiteIntegrationPage, WebsiteManagementPage }

export function NotFoundPage() {
  return (
    <PlaceholderPage
      eyebrow="Page not found"
      title="We couldn't find that page"
      description="The address may be incorrect, or the page may have moved."
    />
  )
}
