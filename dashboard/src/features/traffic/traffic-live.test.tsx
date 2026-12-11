import { act, cleanup, render } from '@testing-library/react'
import type { ComponentType } from 'react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useTrafficBreakdown } from './useTrafficBreakdown'
import {
  useTrafficOverview,
  type TrafficPeriod,
} from './useTrafficOverview'

class EventSourceStub extends EventTarget {
  static current: EventSourceStub
  readonly url: string
  close = vi.fn()

  constructor(url: string) {
    super()
    this.url = url
    EventSourceStub.current = this
  }
}

type ProbeProps = { period: TrafficPeriod }

function TrafficOverviewProbe({ period }: ProbeProps) {
  useTrafficOverview(period)
  return null
}

function TopPagesProbe({ period }: ProbeProps) {
  useTrafficBreakdown(period, 'pages')
  return null
}

function TrafficSourcesProbe({ period }: ProbeProps) {
  useTrafficBreakdown(period, 'sources')
  return null
}

const trafficHooks: Array<{
  name: string
  Probe: ComponentType<ProbeProps>
  endpoints: string[]
}> = [
  {
    name: 'Traffic Overview',
    Probe: TrafficOverviewProbe,
    endpoints: ['overview', 'pageviews'],
  },
  {
    name: 'Top Pages',
    Probe: TopPagesProbe,
    endpoints: ['pages'],
  },
  {
    name: 'Traffic Sources',
    Probe: TrafficSourcesProbe,
    endpoints: ['referrers'],
  },
]

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('EventSource', EventSourceStub)
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL) => {
      const endpoint = new URL(String(input)).pathname.split('/').at(-1)
      const data = {
        overview: { pageViews: 4, sessions: 2 },
        pageviews: [{ date: '2026-12-10', pageViews: 4 }],
        pages: { pages: [{ path: '/products', pageViews: 4 }] },
        referrers: {
          referrers: [
            { source: 'google.com', sessions: 2, percentage: 100 },
          ],
        },
      }[endpoint as 'overview' | 'pageviews' | 'pages' | 'referrers']

      return Promise.resolve(Response.json({ success: true, data }))
    }),
  )
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it.each(trafficHooks)(
  '$name refreshes once for an update burst and after SSE reconnection using the selected period',
  async ({ Probe, endpoints }) => {
    const { rerender, unmount } = render(<Probe period="7d" />)
    const fetchMock = vi.mocked(fetch)
    const initialRequestCount = endpoints.length

    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(fetchMock).toHaveBeenCalledTimes(initialRequestCount)

    rerender(<Probe period="24h" />)
    await act(async () => {
      await Promise.resolve()
      await Promise.resolve()
    })
    expect(fetchMock).toHaveBeenCalledTimes(initialRequestCount * 2)

    const source = EventSourceStub.current
    const streamUrl = new URL(source.url)
    expect(streamUrl.pathname).toBe('/api/analytics/live')
    expect(streamUrl.searchParams.get('websiteId')).toBe('demo-store')

    function notify(websiteId = 'demo-store') {
      source.dispatchEvent(
        new MessageEvent('analytics_updated', {
          data: JSON.stringify({ websiteId }),
        }),
      )
    }

    await act(async () => {
      notify('another-site')
      notify()
      notify()
      notify()
      await vi.advanceTimersByTimeAsync(199)
    })
    expect(fetchMock).toHaveBeenCalledTimes(initialRequestCount * 2)

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1)
    })
    expect(fetchMock).toHaveBeenCalledTimes(initialRequestCount * 3)

    await act(async () => {
      source.dispatchEvent(new Event('error'))
      source.dispatchEvent(new Event('open'))
      await vi.advanceTimersByTimeAsync(200)
    })
    expect(fetchMock).toHaveBeenCalledTimes(initialRequestCount * 4)

    for (const [address] of fetchMock.mock.calls.slice(initialRequestCount * 2)) {
      const url = new URL(String(address))
      expect(endpoints).toContain(url.pathname.split('/').at(-1))
      expect(url.searchParams.get('websiteId')).toBe('demo-store')
      expect(
        Date.parse(url.searchParams.get('to')!) -
          Date.parse(url.searchParams.get('from')!),
      ).toBe(24 * 60 * 60 * 1000)
    }

    unmount()
    expect(source.close).toHaveBeenCalledOnce()
  },
)
