import { useEffect, useRef, useState } from 'react'
import { API_BASE_URL } from './apiClient'

export type AnalyticsConnectionStatus =
  | 'connecting'
  | 'connected'
  | 'disconnected'

const UPDATE_DEBOUNCE_MS = 1_000

/** Subscribe to saved analytics events for one website. EventSource reconnects automatically. */
export function useAnalyticsUpdates(
  websiteId: string,
  onUpdate: () => void,
) {
  const [status, setStatus] = useState<AnalyticsConnectionStatus>('connecting')
  const onUpdateRef = useRef(onUpdate)

  useEffect(() => {
    onUpdateRef.current = onUpdate
  }, [onUpdate])

  useEffect(() => {
    let updateTimer: ReturnType<typeof setTimeout> | undefined
    const query = new URLSearchParams({ websiteId })
    const source = new EventSource(
      `${API_BASE_URL}/api/analytics/live?${query.toString()}`,
    )

    const handleOpen = () => setStatus('connected')
    const handleError = () => setStatus('disconnected')
    const handleUpdate = (event: Event) => {
      const message = event as MessageEvent<string>

      try {
        const payload = JSON.parse(message.data) as { websiteId?: unknown }
        if (payload.websiteId !== websiteId) return
      } catch {
        return
      }

      if (updateTimer) clearTimeout(updateTimer)
      updateTimer = setTimeout(() => {
        onUpdateRef.current()
        updateTimer = undefined
      }, UPDATE_DEBOUNCE_MS)
    }

    source.addEventListener('open', handleOpen)
    source.addEventListener('error', handleError)
    source.addEventListener('analytics_updated', handleUpdate)

    return () => {
      if (updateTimer) clearTimeout(updateTimer)
      source.removeEventListener('open', handleOpen)
      source.removeEventListener('error', handleError)
      source.removeEventListener('analytics_updated', handleUpdate)
      source.close()
    }
  }, [websiteId])

  return status
}
