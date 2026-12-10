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

export type TopPage = {
  path: string
  pageViews: number
}

export type ReferrerSource = {
  source: string
  sessions: number
  percentage: number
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

export function getTopPages(
  filters: TrafficFilters,
  limit = 10,
  signal?: AbortSignal,
) {
  const query = new URLSearchParams({
    ...filters,
    limit: String(limit),
  })

  return apiRequest<{ pages: TopPage[] }>(
    `/api/analytics/pages?${query.toString()}`,
    { signal },
  )
}

export function getTrafficSources(
  filters: TrafficFilters,
  signal?: AbortSignal,
) {
  return apiRequest<{ referrers: ReferrerSource[] }>(
    `/api/analytics/referrers?${buildQuery(filters)}`,
    { signal },
  )
}
