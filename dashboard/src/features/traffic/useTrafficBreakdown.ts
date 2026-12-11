import { useEffect, useRef, useState } from 'react'
import { useAnalyticsStream } from '../../shared/useAnalyticsStream'
import { useWebsites } from '../../shared/WebsiteContext'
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

const REFRESH_DELAY_MS = 200

export function useTrafficBreakdown(
  period: TrafficPeriod,
  mode: BreakdownMode,
) {
  const { selectedWebsiteId } = useWebsites()
  const [data, setData] = useState<BreakdownData | null>(null)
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
  }, [period, mode, retryCount, selectedWebsiteId])

  return {
    data,
    loading,
    error,
    connectionStatus,
    retry: () => setRetryCount((count) => count + 1),
  }
}
