import type { ReactNode } from 'react'
import { EmptyState, PeriodFilter, StatCard } from '../shared/components'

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
  return (
    <>
      <PageHeading
        eyebrow="Your website at a glance"
        title="Traffic overview"
        description="A clear view of visitor activity, built around privacy-first analytics."
      >
        <PeriodFilter />
      </PageHeading>

      <section className="stat-grid" aria-label="Key traffic statistics">
        <StatCard label="Total visitors" value="—" note="No data available yet" icon="01" />
        <StatCard label="Page views" value="—" note="No data available yet" icon="02" />
        <StatCard label="Average session" value="—" note="No data available yet" icon="03" />
      </section>

      <section className="content-panel" aria-labelledby="activity-heading">
        <div className="content-panel-heading">
          <div>
            <h2 id="activity-heading">Visitor activity</h2>
            <p>Traffic over the selected period</p>
          </div>
          <span className="panel-tag">Coming soon</span>
        </div>
        <EmptyState
          title="Your traffic story starts here"
          description="Once your website sends events, this space will show visitor activity over time."
          icon="↗"
          compact
        />
      </section>
    </>
  )
}

export function TopPagesPage() {
  return <PlaceholderPage eyebrow="Content" title="Top pages" description="See which pages attract the most visitor attention." />
}

export function TrafficSourcesPage() {
  return <PlaceholderPage eyebrow="Acquisition" title="Traffic sources" description="Understand where visits to your website come from." />
}

export function NavigationPathsPage() {
  return <PlaceholderPage eyebrow="Behavior" title="Navigation paths" description="Explore the page journeys visitors take through your website." />
}

export function ConversionFunnelsPage() {
  return <PlaceholderPage eyebrow="Behavior" title="Conversion funnels" description="See how visitors move through important steps on your website." />
}

export function LiveActivityPage() {
  return <PlaceholderPage eyebrow="Real time" title="Live activity" description="Follow recent visitor activity as it happens." />
}

export function PrivacyCenterPage() {
  return <PlaceholderPage eyebrow="Workspace" title="Privacy center" description="Review the privacy choices and data practices for your analytics setup." />
}

export function WebsiteIntegrationPage() {
  return <PlaceholderPage eyebrow="Workspace" title="Website integration" description="Find the information needed to connect a website to analytics." />
}

export function NotFoundPage() {
  return <PlaceholderPage eyebrow="Page not found" title="We couldn't find that page" description="The address may be incorrect, or the page may have moved." />
}
