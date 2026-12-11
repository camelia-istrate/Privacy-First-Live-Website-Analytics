import { apiRequest } from '../../shared/apiClient'

export type RealtimeStatistics = {
  activeSessions: number
  totalEvents: number
  eventsPerMinute: { minute: string; count: number }[]
  recentEvents: { eventType: string; path: string; receivedAt: string }[]
}

export function getRealtimeStatistics(websiteId: string, signal: AbortSignal) {
  const query = new URLSearchParams({ websiteId })
  return apiRequest<RealtimeStatistics>(`/api/analytics/realtime?${query}`, {
    signal,
  })
}
