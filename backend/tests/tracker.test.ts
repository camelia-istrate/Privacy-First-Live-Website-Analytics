import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { describe, expect, it, vi } from 'vitest'

const trackerSource = readFileSync(
  new URL('../../tracking-sdk/tracker.js', import.meta.url),
  'utf8',
)

const SESSION_STORAGE_KEY = 'privacyAnalytics.session'

function createBrowser(options: {
  configured?: boolean
  pathname?: string
  referrer?: string
  blockedStorage?: boolean
} = {}) {
  let currentTime = Date.parse('2026-12-11T12:00:00.000Z')
  let uuid = 0
  const storedValues = new Map<string, string>()
  const listeners = new Map<string, Array<() => void>>()
  const location = {
    hostname: 'shop.example.com',
    pathname: options.pathname ?? '/products',
    href: '',
  }
  location.href = `https://${location.hostname}${location.pathname}?campaign=private#details`

  const fetch = vi
    .fn<(url: string, init: RequestInit) => Promise<void>>()
    .mockResolvedValue(undefined)
  const sessionStorage = {
    getItem: vi.fn((key: string) => {
      if (options.blockedStorage) throw new Error('Storage unavailable')
      return storedValues.get(key) ?? null
    }),
    setItem: vi.fn((key: string, value: string) => {
      if (options.blockedStorage) throw new Error('Storage unavailable')
      storedValues.set(key, value)
    }),
  }

  const history = {
    pushState(_state: unknown, _title: string, url?: string | URL | null) {
      if (url) {
        const nextUrl = new URL(url.toString(), location.href)
        location.pathname = nextUrl.pathname
        location.href = nextUrl.href
      }
    },
    replaceState(_state: unknown, _title: string, url?: string | URL | null) {
      if (url) {
        const nextUrl = new URL(url.toString(), location.href)
        location.pathname = nextUrl.pathname
        location.href = nextUrl.href
      }
    },
  }

  const window = {
    crypto: { randomUUID: vi.fn(() => `uuid-${++uuid}`) },
    fetch,
    history,
    location,
    sessionStorage,
    addEventListener: vi.fn((type: string, listener: () => void) => {
      const callbacks = listeners.get(type) ?? []
      callbacks.push(listener)
      listeners.set(type, callbacks)
    }),
  }
  const browserWindow = window as typeof window & {
    analytics?: { track: (eventType: string) => void }
  }
  const script = {
    dataset: {
      websiteId: 'site-example',
      apiUrl: 'http://localhost:3000/api/events',
    },
  }
  const document = {
    currentScript: options.configured === false ? null : script,
    referrer: options.referrer ?? 'https://Google.com/search?q=private',
    querySelector: vi.fn(() => null),
  }

  class BrowserDate extends Date {
    static override now() {
      return currentTime
    }

    constructor(value?: string | number) {
      if (value === undefined) super(currentTime)
      else super(value)
    }
  }

  runInNewContext(trackerSource, {
    window: browserWindow,
    document,
    URL,
    Date: BrowserDate,
  })

  return {
    window: browserWindow,
    fetch,
    sessionStorage,
    location,
    storedValues,
    listeners,
    setTime: (time: number) => {
      currentTime = time
    },
    dispatch: (type: string) => {
      for (const listener of listeners.get(type) ?? []) listener()
    },
  }
}

function getPayload(fetch: ReturnType<typeof createBrowser>['fetch'], index = 0) {
  return JSON.parse(fetch.mock.calls[index][1].body as string) as {
    eventId: string
    websiteId: string
    sessionId: string
    eventType: string
    path: string
    referrerDomain: string | null
    timestamp: string
  }
}

describe('Tracking SDK', () => {
  it('sends an initial privacy-filtered page view to the configured collector', () => {
    const browser = createBrowser({
      pathname: '/products/item',
      referrer: 'https://Google.com/search?q=private',
    })

    expect(browser.fetch).toHaveBeenCalledOnce()
    expect(browser.fetch).toHaveBeenCalledWith(
      'http://localhost:3000/api/events',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true,
      }),
    )
    expect(getPayload(browser.fetch)).toEqual({
      eventId: 'uuid-1',
      websiteId: 'site-example',
      sessionId: 'uuid-2',
      eventType: 'page_view',
      path: '/products/item',
      referrerDomain: 'google.com',
      timestamp: '2026-12-11T12:00:00.000Z',
    })
    expect(browser.fetch.mock.calls[0][1].body).not.toContain('private')
  })

  it('tracks only allowed event types and reuses the active session', () => {
    const browser = createBrowser()

    browser.window.analytics?.track('purchase')
    browser.window.analytics?.track('email_submitted')

    expect(browser.fetch).toHaveBeenCalledTimes(2)
    expect(getPayload(browser.fetch, 1)).toMatchObject({
      eventType: 'purchase',
      sessionId: getPayload(browser.fetch, 0).sessionId,
    })
    expect(getPayload(browser.fetch, 1).eventId).not.toBe(
      getPayload(browser.fetch, 0).eventId,
    )
  })

  it('tracks SPA path changes and suppresses duplicate normalized paths', () => {
    const browser = createBrowser({ pathname: '/' })

    browser.window.history.pushState(null, '', '/products')
    browser.window.history.replaceState(null, '', '/products/')
    browser.location.pathname = '/'
    browser.dispatch('popstate')

    expect(browser.fetch).toHaveBeenCalledTimes(3)
    expect(getPayload(browser.fetch, 0).path).toBe('/')
    expect(getPayload(browser.fetch, 1).path).toBe('/products')
    expect(getPayload(browser.fetch, 2).path).toBe('/')
  })

  it('starts a new session after 30 minutes of inactivity', () => {
    const browser = createBrowser()
    const firstSessionId = getPayload(browser.fetch).sessionId

    browser.setTime(Date.parse('2026-12-11T12:29:59.999Z'))
    browser.window.analytics?.track('add_to_cart')
    expect(getPayload(browser.fetch, 1).sessionId).toBe(firstSessionId)

    browser.setTime(Date.parse('2026-12-11T12:59:59.999Z'))
    browser.window.analytics?.track('checkout_started')
    expect(getPayload(browser.fetch, 2).sessionId).not.toBe(firstSessionId)
  })

  it('continues tracking when browser storage is blocked', () => {
    const browser = createBrowser({ blockedStorage: true })
    const initialSessionId = getPayload(browser.fetch).sessionId

    browser.window.analytics?.track('add_to_cart')

    expect(browser.fetch).toHaveBeenCalledTimes(2)
    expect(getPayload(browser.fetch, 1).sessionId).toBe(initialSessionId)
    expect(browser.sessionStorage.setItem).toHaveBeenCalled()
  })

  it('does not expose a tracker when required script configuration is missing', () => {
    const browser = createBrowser({ configured: false })

    expect(browser.window.analytics).toBeUndefined()
    expect(browser.fetch).not.toHaveBeenCalled()
  })

  it('does not interrupt the host page when the collector request fails', async () => {
    const browser = createBrowser()
    browser.fetch.mockRejectedValueOnce(new Error('Network unavailable'))

    expect(() => browser.window.analytics?.track('purchase')).not.toThrow()
    await Promise.resolve()

    expect(browser.fetch).toHaveBeenCalledTimes(2)
  })

  it('persists the session identifier and activity timestamp in session storage', () => {
    const browser = createBrowser()

    expect(
      JSON.parse(browser.storedValues.get(SESSION_STORAGE_KEY) ?? '{}'),
    ).toEqual({
      id: 'uuid-2',
      lastActivityAt: Date.parse('2026-12-11T12:00:00.000Z'),
    })
  })
})
