import { useEffect, useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import {
  EmptyState,
  ErrorState,
  LoadingState,
  StatCard,
} from '../../shared/components'
import { getFilters, type TrafficPeriod } from '../traffic/useTrafficOverview'
import {
  getConversionFunnel,
  type ConversionFunnel,
  type FunnelStep,
} from './funnelApi'
import './funnel.css'

const labels: Record<FunnelStep['eventType'], string> = {
  page_view: 'Page view',
  product_view: 'Product view',
  add_to_cart: 'Add to cart',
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

export default function ConversionFunnelPanel({
  period,
}: {
  period: TrafficPeriod
}) {
  const [result, setResult] = useState<ConversionFunnel | null>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    void getConversionFunnel(getFilters(period), controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) setResult(data)
      },
      () => {
        if (!controller.signal.aborted) setResult(null)
      },
    )
    return () => controller.abort()
  }, [period, attempt])

  if (result === undefined)
    return <LoadingState label="Loading conversion funnel" />

  if (result === null) {
    return (
      <ErrorState
        message="Could not load the conversion funnel. Check the API connection and try again."
        onRetry={() => {
          setResult(undefined)
          setAttempt((count) => count + 1)
        }}
      />
    )
  }

  if (!result.steps.some(({ sessions }) => sessions > 0)) {
    return (
      <EmptyState
        title="No funnel activity"
        description="Try a different period or visit the demo website to generate activity."
      />
    )
  }

  const steps = result.steps.map((step) => ({
    ...step,
    label: labels[step.eventType],
  }))

  return (
    <div className="funnel-results">
      <StatCard
        label="Overall conversion"
        value={formatRate(result.conversionRate)}
        note="Share of entering sessions that completed the funnel"
        icon="%"
      />
      <section className="content-panel" aria-labelledby="funnel-steps-title">
        <h2 id="funnel-steps-title">Funnel stages</h2>
        <div className="funnel-chart" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={steps} layout="vertical" accessibilityLayer={false}>
              <XAxis type="number" allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="label"
                width={115}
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
        <table className="funnel-table">
          <thead>
            <tr>
              <th scope="col">Stage</th>
              <th scope="col">Sessions</th>
              <th scope="col">Drop-off from previous stage</th>
            </tr>
          </thead>
          <tbody>
            {steps.map(({ eventType, label, sessions, dropOffRate }) => (
              <tr key={eventType}>
                <th scope="row">{label}</th>
                <td>{sessions.toLocaleString()}</td>
                <td>{formatRate(dropOffRate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
