import { useState, type ReactNode } from 'react'
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PeriodFilter,
  StatCard,
} from '../shared/components'
import PageViewsChart from '../features/traffic/PageViewsChart'
import {
  useTrafficOverview,
  type TrafficPeriod,
} from '../features/traffic/useTrafficOverview'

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
  return (
    <PlaceholderPage
      eyebrow="Content"
      title="Top pages"
      description="See which pages attract the most visitor attention."
    />
  )
}

export function TrafficSourcesPage() {
  return (
    <PlaceholderPage
      eyebrow="Acquisition"
      title="Traffic sources"
      description="Understand where visits to your website come from."
    />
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
