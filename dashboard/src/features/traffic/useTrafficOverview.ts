import { useEffect, useRef, useState } from 'react'
import { useAnalyticsStream } from '../../shared/useAnalyticsStream'
import { useWebsites } from '../../shared/WebsiteContext'
import {
  getPageViewsOverTime,
  getTrafficOverview,
  type PageViewPoint,
  type TrafficOverview,
} from './trafficApi'

export type TrafficPeriod = '24h' | '7d' | '30d'

type TrafficData = {
  overview: TrafficOverview
  pageViewsOverTime: PageViewPoint[]
}

const REFRESH_DELAY_MS = 200

export function getFilters(period: TrafficPeriod, websiteId = 'demo-store') {
  const to = new Date()
  const durationMs = {
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000,
  }[period]
  const from = new Date(to.getTime() - durationMs)

  return {
    websiteId,
    from: from.toISOString(),
    to: to.toISOString(),
  }
}

export function useTrafficOverview(period: TrafficPeriod) {
  const { selectedWebsiteId } = useWebsites()
  const [data, setData] = useState<TrafficData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const refreshRef = useRef<(() => void) | null>(null)

  const connectionStatus = useAnalyticsStream(
    selectedWebsiteId,
    () => refreshRef.current?.(),
  )

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    let requestInFlight = false
    let refreshQueued = false
    let refreshTimer: number | undefined

    async function load() {
      if (requestInFlight) {
        refreshQueued = true
        return
      }

      requestInFlight = true
      setLoading(true)
      setError(null)

      try {
        const filters = getFilters(period, selectedWebsiteId)
        const [overview, pageViewsOverTime] = await Promise.all([
          getTrafficOverview(filters, controller.signal),
          getPageViewsOverTime(filters, controller.signal),
        ])

        if (active) {
          setData({ overview, pageViewsOverTime })
        }
      } catch {
        if (active && !controller.signal.aborted) {
          setError(
            'Could not load traffic analytics. Check the API connection and try again.',
          )
        }
      } finally {
        requestInFlight = false
        if (active) {
          setLoading(false)
          if (refreshQueued) {
            refreshQueued = false
            scheduleRefresh()
          }
        }
      }
    }

    function scheduleRefresh() {
      if (requestInFlight) {
        refreshQueued = true
        return
      }

      window.clearTimeout(refreshTimer)
      refreshTimer = window.setTimeout(() => {
        refreshTimer = undefined
        void load()
      }, REFRESH_DELAY_MS)
    }

    refreshRef.current = scheduleRefresh
    void load()

    return () => {
      active = false
      refreshRef.current = null
      window.clearTimeout(refreshTimer)
      controller.abort()
    }
  }, [period, retryCount, selectedWebsiteId])

  return {
    data,
    loading,
    error,
    connectionStatus,
    retry: () => setRetryCount((count) => count + 1),
  }
}
