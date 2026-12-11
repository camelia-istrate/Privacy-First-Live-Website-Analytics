import { useEffect, useEffectEvent, useState } from 'react'
import { API_BASE_URL } from './apiClient'

export type AnalyticsStreamStatus = 'connecting' | 'connected' | 'disconnected'
export type AnalyticsRefreshReason = 'analytics_updated' | 'reconnected'

export function useAnalyticsStream(
  websiteId: string,
  onRefresh: (reason: AnalyticsRefreshReason) => void,
): AnalyticsStreamStatus {
  const [connection, setConnection] = useState<{
    websiteId: string
    status: AnalyticsStreamStatus
  }>({ websiteId, status: 'connecting' })
  const refresh = useEffectEvent(onRefresh)

  if (connection.websiteId !== websiteId) {
    setConnection({ websiteId, status: 'connecting' })
  }

  useEffect(() => {
    if (typeof EventSource === 'undefined') return

    const query = new URLSearchParams({ websiteId })
    const source = new EventSource(
      `${API_BASE_URL}/api/analytics/live?${query}`,
    )
    let disconnected = false

    function handleOpen() {
      setConnection({ websiteId, status: 'connected' })
      if (disconnected) {
        disconnected = false
        refresh('reconnected')
      }
    }

    function handleError() {
      disconnected = true
      setConnection({ websiteId, status: 'disconnected' })
    }

    function handleUpdate(event: MessageEvent<string>) {
      let payload: unknown
      try {
        payload = JSON.parse(event.data)
      } catch {
        return
      }

      if (
        typeof payload === 'object' &&
        payload !== null &&
        'websiteId' in payload &&
        payload.websiteId === websiteId
      ) {
        refresh('analytics_updated')
      }
    }

    source.addEventListener('open', handleOpen)
    source.addEventListener('error', handleError)
    source.addEventListener('analytics_updated', handleUpdate)

    return () => {
      source.removeEventListener('open', handleOpen)
      source.removeEventListener('error', handleError)
      source.removeEventListener('analytics_updated', handleUpdate)
      source.close()
    }
  }, [websiteId])

  if (typeof EventSource === 'undefined') return 'disconnected'
  return connection.websiteId === websiteId ? connection.status : 'connecting'
}
