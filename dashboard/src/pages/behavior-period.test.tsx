import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ConversionFunnelsPage, NavigationPathsPage } from './index'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const pages = [
  {
    Page: NavigationPathsPage,
    endpoint: 'paths',
    visibleValue: '1 session',
    emptyTitle: 'No navigation paths',
    empty: { paths: [] },
    stale: {
      paths: [{ path: ['/old'], sessionCount: 1, lastObservedPage: '/old' }],
    },
  },
  {
    Page: ConversionFunnelsPage,
    endpoint: 'funnel',
    visibleValue: '0%',
    emptyTitle: 'No funnel activity',
    empty: { steps: [], conversionRate: null },
    stale: {
      steps: [{ eventType: 'page_view', sessions: 1, dropOffRate: null }],
      conversionRate: 0,
    },
  },
]

it.each(pages)(
  'keeps the selected period results on $emptyTitle after an older request settles',
  async ({ Page, emptyTitle, empty, stale }) => {
    let resolvePrevious!: (response: Response) => void
    const previous = new Promise<Response>((resolve) => {
      resolvePrevious = resolve
    })
    const fetch = vi
      .fn()
      .mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
        if (new URL(String(input)).pathname === '/api/funnels') {
          return Promise.resolve(Response.json({ success: true, data: [] }))
        }
        return fetchAnalytics(input, init)
      })
    const fetchAnalytics = vi
      .fn()
      .mockReturnValueOnce(previous)
      .mockResolvedValueOnce(Response.json({ success: true, data: empty }))
    vi.stubGlobal('fetch', fetch)
    render(<Page />)

    fireEvent.change(screen.getByLabelText('Period'), {
      target: { value: '24h' },
    })
    expect(await screen.findByText(emptyTitle)).toBeInTheDocument()
    expect(fetchAnalytics.mock.calls[0][1].signal.aborted).toBe(true)

    await act(async () => {
      resolvePrevious(Response.json({ success: true, data: stale }))
    })

    expect(screen.getByLabelText('Period')).toHaveValue('24h')
    expect(screen.getByText(emptyTitle)).toBeInTheDocument()
  },
)

class EventSourceStub extends EventTarget {
  static current: EventSourceStub
  close = vi.fn()

  constructor() {
    super()
    EventSourceStub.current = this
  }
}

it.each(pages)(
  'groups live updates for $endpoint and refreshes the selected period after reconnecting',
  async ({ Page, endpoint, emptyTitle, empty, stale, visibleValue }) => {
    vi.useFakeTimers()
    vi.stubGlobal('EventSource', EventSourceStub)
    const response = (data: unknown) => Response.json({ success: true, data })
    let finishRefresh!: (value: Response) => void
    const pending = new Promise<Response>((resolve) => {
      finishRefresh = resolve
    })
    const fetch = vi
      .fn()
      .mockImplementation((input: RequestInfo | URL, init?: RequestInit) => {
        if (new URL(String(input)).pathname === '/api/funnels') {
          return Promise.resolve(response([]))
        }
        return fetchAnalytics(input, init)
      })
    const fetchAnalytics = vi
      .fn()
      .mockImplementationOnce(() => Promise.resolve(response(empty)))
      .mockImplementationOnce(() => Promise.resolve(response(stale)))
      .mockReturnValueOnce(pending)
      .mockImplementationOnce(() => Promise.resolve(response(empty)))
    vi.stubGlobal('fetch', fetch)
    const { unmount } = render(<Page />)
    await act(async () => {})
    const source = EventSourceStub.current

    fireEvent.change(screen.getByLabelText('Period'), {
      target: { value: '24h' },
    })
    await act(async () => {})
    expect(EventSourceStub.current).toBe(source)
    expect(screen.getByText(visibleValue)).toBeInTheDocument()

    function notify() {
      source.dispatchEvent(
        new MessageEvent('analytics_updated', {
          data: '{"websiteId":"demo-store"}',
        }),
      )
    }

    await act(async () => {
      source.dispatchEvent(new Event('open'))
      notify()
      notify()
      await vi.advanceTimersByTimeAsync(200)
    })
    expect(fetchAnalytics).toHaveBeenCalledTimes(3)
    expect(screen.getByText(visibleValue)).toBeInTheDocument()
    await act(async () => {
      notify()
      source.dispatchEvent(new Event('error'))
      source.dispatchEvent(new Event('open'))
      await vi.advanceTimersByTimeAsync(200)
    })
    expect(fetchAnalytics).toHaveBeenCalledTimes(3)

    await act(async () => {
      finishRefresh(response(stale))
    })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200)
    })
    expect(fetchAnalytics).toHaveBeenCalledTimes(4)
    expect(screen.getByText(emptyTitle)).toBeInTheDocument()

    for (const [address] of fetchAnalytics.mock.calls.slice(2)) {
      const url = new URL(String(address))
      expect(url.pathname).toBe(`/api/analytics/${endpoint}`)
      expect(url.searchParams.get('websiteId')).toBe('demo-store')
      expect(
        Date.parse(url.searchParams.get('to')!) -
          Date.parse(url.searchParams.get('from')!),
      ).toBe(86_400_000)
    }

    act(notify)
    unmount()
    await vi.advanceTimersByTimeAsync(200)
    expect(fetchAnalytics).toHaveBeenCalledTimes(4)
    expect(source.close).toHaveBeenCalledOnce()
  },
)
