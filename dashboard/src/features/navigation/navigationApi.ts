import { apiRequest } from '../../shared/apiClient'

export type NavigationPath = {
  path: string[]
  sessionCount: number
  lastObservedPage: string
}

export function getNavigationPaths(
  filters: { websiteId: string; from: string; to: string },
  signal: AbortSignal,
) {
  const query = new URLSearchParams(filters)
  return apiRequest<{ paths: NavigationPath[] }>(
    `/api/analytics/paths?${query}`,
    { signal },
  )
}
