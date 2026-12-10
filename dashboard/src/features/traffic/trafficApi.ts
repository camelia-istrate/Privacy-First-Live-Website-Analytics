import { apiRequest } from '../../shared/apiClient'

export type TrafficFilters = {
  websiteId: string
  from: string
  to: string
}

export type TrafficOverview = {
  pageViews: number
  sessions: number
}

export type PageViewPoint = {
  date: string
  pageViews: number
}

function buildQuery(filters: TrafficFilters) {
  const query = new URLSearchParams(filters)
  return query.toString()
}

export function getTrafficOverview(
  filters: TrafficFilters,
  signal?: AbortSignal,
) {
  return apiRequest<TrafficOverview>(
    `/api/analytics/overview?${buildQuery(filters)}`,
    { signal },
  )
}

export function getPageViewsOverTime(
  filters: TrafficFilters,
  signal?: AbortSignal,
) {
  return apiRequest<PageViewPoint[]>(
    `/api/analytics/pageviews?${buildQuery(filters)}`,
    { signal },
  )
}
