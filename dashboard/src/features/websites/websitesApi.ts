import { apiRequest } from '../../shared/apiClient'

export type Website = {
  id: string
  name: string
  domain: string
  createdAt: string
}

export function getWebsites(signal?: AbortSignal) {
  return apiRequest<Website[]>('/api/websites', { signal })
}

export function createWebsite(input: { name: string; domain: string }) {
  return apiRequest<Website>('/api/websites', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
}
