import { useEffect, useRef, useState } from 'react'
import { useAnalyticsStream } from '../../shared/useAnalyticsStream'
import { useWebsites } from '../../shared/WebsiteContext'
import { getFilters, type TrafficPeriod } from '../traffic/useTrafficOverview'

const REFRESH_DELAY_MS = 200

export function useLiveBehaviorData<T>(
  period: TrafficPeriod,
  load: (
    filters: ReturnType<typeof getFilters>,
    signal: AbortSignal,
  ) => Promise<T>,
) {
  const { selectedWebsiteId } = useWebsites()
  const [result, setResult] = useState<{
    period: TrafficPeriod
    data: T | null | undefined
  }>({
    period,
    data: undefined,
  })
  const refreshRef = useRef<(() => void) | null>(null)

  if (result.period !== period) {
    setResult({ period, data: undefined })
  }

  useAnalyticsStream(selectedWebsiteId, () => refreshRef.current?.())

  useEffect(() => {
    const controller = new AbortController()
    let timer: number | undefined
    let loading = false
    let queued = false

    async function refresh() {
      loading = true
      try {
        const data = await load(getFilters(period, selectedWebsiteId), controller.signal)
        if (!controller.signal.aborted) setResult({ period, data })
      } catch {
        if (!controller.signal.aborted) setResult({ period, data: null })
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
      } else if (timer === undefined) {
        timer = window.setTimeout(() => {
          timer = undefined
          void refresh()
        }, REFRESH_DELAY_MS)
      }
    }

    refreshRef.current = scheduleRefresh
    void refresh()
    return () => {
      refreshRef.current = null
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [period, load, selectedWebsiteId])

  return {
    data: result.period === period ? result.data : undefined,
    retry: () => {
      setResult({ period, data: undefined })
      refreshRef.current?.()
    },
  }
}
