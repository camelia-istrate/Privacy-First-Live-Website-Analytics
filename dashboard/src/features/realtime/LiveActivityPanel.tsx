import { useEffect, useRef, useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import {
  EmptyState,
  ErrorState,
  LoadingState,
  StatCard,
} from '../../shared/components'
import { useAnalyticsStream } from '../../shared/useAnalyticsStream'
import { useWebsites } from '../../shared/WebsiteContext'
import { getRealtimeStatistics, type RealtimeStatistics } from './realtimeApi'
import './liveActivity.css'

const REFRESH_INTERVAL_MS = 15_000
const UPDATE_DELAY_MS = 200
const connectionLabels = {
  connecting: 'Connecting to live updates',
  connected: 'Live updates connected',
  disconnected: 'Live updates disconnected',
}
const time = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
})
const eventTime = new Intl.DateTimeFormat(undefined, {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

export default function LiveActivityPanel() {
  const { selectedWebsiteId } = useWebsites()
  const [result, setResult] = useState<RealtimeStatistics | null>()
  const requestRefresh = useRef<(() => void) | null>(null)
  const status = useAnalyticsStream(selectedWebsiteId, () =>
    requestRefresh.current?.(),
  )

  useEffect(() => {
    const controller = new AbortController()
    let updateTimer: number | undefined
    let loading = false
    let queued = false

    async function refresh() {
      loading = true
      try {
        const data = await getRealtimeStatistics(selectedWebsiteId, controller.signal)
        if (!controller.signal.aborted) setResult(data)
      } catch {
        if (!controller.signal.aborted) setResult(null)
      } finally {
        loading = false
        if (queued && !controller.signal.aborted) {
          queued = false
          scheduleRefresh()
        }
      }
    }

    function scheduleRefresh() {
      if (loading) {
        queued = true
      } else if (updateTimer === undefined) {
        updateTimer = window.setTimeout(() => {
          updateTimer = undefined
          void refresh()
        }, UPDATE_DELAY_MS)
      }
    }

    requestRefresh.current = scheduleRefresh
    const interval = window.setInterval(scheduleRefresh, REFRESH_INTERVAL_MS)
    void refresh()

    return () => {
      requestRefresh.current = null
      controller.abort()
      window.clearInterval(interval)
      window.clearTimeout(updateTimer)
    }
  }, [selectedWebsiteId])

  return (
    <>
      <p className="live-connection" data-status={status} role="status">
        <span className="live-connection-indicator" aria-hidden="true" />
        {connectionLabels[status]}
      </p>
      {result === undefined ? (
        <LoadingState label="Loading live activity" />
      ) : result === null ? (
        <ErrorState
          message="Could not load live activity. Check the API connection and try again."
          onRetry={() => requestRefresh.current?.()}
        />
      ) : (
        <>
          <section
            className="stat-grid"
            aria-label="Activity in the last five minutes"
          >
            <StatCard
              label="Active sessions"
              value={result.activeSessions.toLocaleString()}
              note="Observed in the last five minutes"
            />
            <StatCard
              label="Total events"
              value={result.totalEvents.toLocaleString()}
              note="Received in the last five minutes"
            />
          </section>
          {result.totalEvents === 0 ? (
            <EmptyState
              title="No recent activity"
              description="Events received in the last five minutes appear here."
            />
          ) : (
            <>
              <section className="content-panel live-panel">
                <h2>Events per minute</h2>
                <div className="live-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.eventsPerMinute}>
                      <XAxis
                        dataKey="minute"
                        tickFormatter={(minute: string) =>
                          time.format(new Date(minute))
                        }
                      />
                      <YAxis allowDecimals={false} width={32} />
                      <Bar
                        dataKey="count"
                        name="Events"
                        fill="var(--color-green)"
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
              <section className="content-panel live-panel">
                <h2>Recent events</h2>
                <ul className="live-events">
                  {result.recentEvents.map(
                    ({ eventType, path, receivedAt }, index) => (
                      <li key={`${receivedAt}-${index}`}>
                        <strong>{eventType.replaceAll('_', ' ')}</strong>
                        <code>{path}</code>
                        <time dateTime={receivedAt}>
                          {eventTime.format(new Date(receivedAt))}
                        </time>
                      </li>
                    ),
                  )}
                </ul>
              </section>
            </>
          )}
        </>
      )}
    </>
  )
}
