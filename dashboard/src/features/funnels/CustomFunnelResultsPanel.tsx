import { useCallback } from 'react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import {
  EmptyState,
  ErrorState,
  LoadingState,
  StatCard,
} from '../../shared/components'
import { useLiveBehaviorData } from '../behavior/useLiveBehaviorData'
import type { TrafficPeriod } from '../traffic/useTrafficOverview'
import { getCustomFunnelResults, type FunnelEventType } from './funnelApi'
import './funnel.css'

const eventLabels: Record<FunnelEventType, string> = {
  page_view: 'Page view',
  product_view: 'Product view',
  add_to_cart: 'Add to cart',
  remove_from_cart: 'Remove from cart',
  checkout_started: 'Checkout started',
  purchase: 'Purchase',
}

const percent = new Intl.NumberFormat(undefined, {
  style: 'percent',
  maximumFractionDigits: 1,
})

function formatRate(rate: number | null) {
  return rate === null ? '—' : percent.format(rate / 100)
}

export default function CustomFunnelResultsPanel({
  funnelId,
  websiteId,
  period,
}: {
  funnelId: string
  websiteId: string
  period: TrafficPeriod
}) {
  const loadResults = useCallback(
    (filters: { websiteId: string; from: string; to: string }, signal: AbortSignal) =>
      getCustomFunnelResults(funnelId, filters, signal),
    [funnelId],
  )
  const { data: result, retry } = useLiveBehaviorData(period, loadResults)

  if (result === null) {
    return (
      <ErrorState
        message="Could not load these funnel results. Check the API connection and try again."
        onRetry={retry}
      />
    )
  }

  if (
    result === undefined ||
    result.websiteId !== websiteId ||
    result.id !== funnelId
  ) {
    return <LoadingState label="Loading custom funnel results" />
  }

  if (!result.steps.some(({ sessions }) => sessions > 0)) {
    return (
      <EmptyState
        title="No activity reached this funnel yet"
        description="Try a different period or visit the demo website to generate activity."
      />
    )
  }

  const steps = result.steps.map((step) => ({
    ...step,
    label: `${step.position + 1}. ${eventLabels[step.eventType]}`,
  }))

  return (
    <div className="funnel-results">
      <StatCard
        label="Overall conversion"
        value={formatRate(result.conversionRate)}
        note="Share of sessions that reached the final step"
        icon="%"
      />
      <section className="content-panel" aria-labelledby="custom-funnel-results-title">
        <h3 id="custom-funnel-results-title">Results for {result.name}</h3>
        <div className="funnel-chart" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={steps} layout="vertical" accessibilityLayer={false}>
              <XAxis type="number" allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="label"
                width={160}
                interval={0}
                tick={{ fontSize: 11 }}
              />
              <Bar
                dataKey="sessions"
                fill="var(--color-green)"
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div
          className="funnel-table-scroll"
          role="region"
          aria-label="Funnel stage table"
          tabIndex={0}
        >
          <table className="funnel-table">
            <thead>
              <tr>
                <th scope="col">Stage</th>
                <th scope="col">Sessions</th>
                <th scope="col">Drop-off from previous stage</th>
              </tr>
            </thead>
            <tbody>
              {steps.map(({ position, label, sessions, dropOffRate }) => (
                <tr key={position}>
                  <th scope="row">{label}</th>
                  <td>{sessions.toLocaleString()}</td>
                  <td>{formatRate(dropOffRate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
