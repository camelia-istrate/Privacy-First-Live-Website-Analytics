import { useCallback, useEffect, useState } from 'react'
import { useAnalyticsUpdates } from '../../shared/useAnalyticsUpdates'
import {
  getTopPages,
  getTrafficSources,
  type ReferrerSource,
  type TopPage,
} from './trafficApi'
import {
  getFilters,
  type TrafficPeriod,
} from './useTrafficOverview'

type BreakdownMode = 'pages' | 'sources'
type BreakdownData = TopPage[] | ReferrerSource[]

export function useTrafficBreakdown(
  period: TrafficPeriod,
  mode: BreakdownMode,
) {
  const [data, setData] = useState<BreakdownData | null>(null)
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
        if (mode === 'pages') {
          const result = await getTopPages(filters, 10, controller.signal)
          if (active) setData(result.pages)
        } else {
          const result = await getTrafficSources(filters, controller.signal)
          if (active) setData(result.referrers)
        }
      } catch {
        if (active && !controller.signal.aborted) {
          setError(
            mode === 'pages'
              ? 'Could not load top pages. Check the API connection and try again.'
              : 'Could not load traffic sources. Check the API connection and try again.',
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
  }, [period, mode, retryCount, updateCount])

  return {
    data,
    loading,
    error,
    connectionStatus,
    retry: () => setRetryCount((count) => count + 1),
  }
}
