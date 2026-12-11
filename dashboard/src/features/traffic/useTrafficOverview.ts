import { useCallback, useEffect, useState } from 'react'
import { useAnalyticsUpdates } from '../../shared/useAnalyticsUpdates'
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

export function getFilters(period: TrafficPeriod) {
  const to = new Date()
  const durationMs = {
    '24h': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000,
  }[period]
  const from = new Date(to.getTime() - durationMs)

  return {
    websiteId: 'demo-store',
    from: from.toISOString(),
    to: to.toISOString(),
  }
}

export function useTrafficOverview(period: TrafficPeriod) {
  const [data, setData] = useState<TrafficData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [retryCount, setRetryCount] = useState(0)
  const [updateCount, setUpdateCount] = useState(0)
  const handleAnalyticsUpdate = useCallback(() => {
    setUpdateCount((count) => count + 1)
  }, [])
  const connectionStatus = useAnalyticsUpdates(
    'demo-store',
    handleAnalyticsUpdate,
  )

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      setLoading(true)
      setError(null)

      try {
        const filters = getFilters(period)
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
        if (active) {
          setLoading(false)
        }
      }
    }

    void load()

    return () => {
      active = false
      controller.abort()
    }
  }, [period, retryCount, updateCount])

  return {
    data,
    loading,
    error,
    connectionStatus,
    retry: () => setRetryCount((count) => count + 1),
  }
}
