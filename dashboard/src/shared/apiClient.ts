export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:3000'
).replace(/\/+$/, '')

export async function checkApiHealth(signal?: AbortSignal): Promise<boolean> {
  const response = await fetch(`${API_BASE_URL}/api/health`, {
    headers: { Accept: 'application/json' },
    cache: 'no-store',
    signal,
  })

  return response.ok
}

type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } }

export class ApiError extends Error {
  public readonly status: number
  public readonly code: string

  constructor(message: string, status: number, code: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export async function apiRequest<T>(
  path: `/api/${string}`,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  const body = (await response
    .json()
    .catch(() => null)) as ApiResponse<T> | null

  if (
    body?.success === false &&
    typeof body.error?.code === 'string' &&
    typeof body.error?.message === 'string'
  ) {
    throw new ApiError(body.error.message, response.status, body.error.code)
  }

  if (!response.ok) {
    throw new ApiError(
      `Request failed (${response.status})`,
      response.status,
      'HTTP_ERROR',
    )
  }

  if (body?.success !== true || !('data' in body)) {
    throw new ApiError(
      'Invalid API response',
      response.status,
      'INVALID_RESPONSE',
    )
  }

  return body.data
}
