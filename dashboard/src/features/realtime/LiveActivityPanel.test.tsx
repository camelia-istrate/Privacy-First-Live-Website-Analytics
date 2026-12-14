import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import LiveActivityPanel from './LiveActivityPanel'

vi.mock('recharts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('recharts')>()),
  ResponsiveContainer: () => null,
}))

class EventSourceStub extends EventTarget {
  static current: EventSourceStub
  close = vi.fn()

  constructor() {
    super()
    EventSourceStub.current = this
  }
}

function statistics(totalEvents = 0) {
  return Response.json({
    success: true,
    data: {
      activeSessions: totalEvents ? 1 : 0,
      totalEvents,
      eventsPerMinute: [],
      recentEvents: totalEvents
        ? [
            {
              eventType: 'page_view',
              path: '/products',
              receivedAt: '2026-12-11T12:00:00Z',
            },
          ]
        : [],
    },
  })
}

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

it('loads activity, groups updates, refreshes on reconnect and expires data on the timer', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('EventSource', EventSourceStub)
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(statistics())
    .mockResolvedValueOnce(statistics(2))
    .mockResolvedValueOnce(statistics(3))
    .mockResolvedValueOnce(statistics())
  vi.stubGlobal('fetch', fetch)
  const { unmount } = render(<LiveActivityPanel />)
  expect(screen.getByText('Loading live activity')).toBeInTheDocument()
  expect(screen.getByText('Connecting to live updates')).toHaveAttribute(
    'data-status',
    'connecting',
  )
  await act(async () => {})
  expect(screen.getByText('No recent activity')).toBeInTheDocument()
  expect(new URL(String(fetch.mock.calls[0][0])).pathname).toBe(
    '/api/analytics/realtime',
  )

  const source = EventSourceStub.current
  const update = () =>
    source.dispatchEvent(
      new MessageEvent('analytics_updated', {
        data: '{"websiteId":"demo-store"}',
      }),
    )
  await act(async () => {
    source.dispatchEvent(new Event('open'))
    update()
    update()
    await vi.advanceTimersByTimeAsync(200)
  })
  expect(fetch).toHaveBeenCalledTimes(2)
  expect(screen.getByText('Live updates connected')).toBeInTheDocument()
  expect(screen.getByText('Live updates connected')).toHaveAttribute(
    'data-status',
    'connected',
  )
  expect(screen.getByText('/products')).toBeInTheDocument()

  act(() => {
    source.dispatchEvent(new Event('error'))
  })
  expect(screen.getByText('Live updates disconnected')).toBeInTheDocument()
  expect(screen.getByText('Live updates disconnected')).toHaveAttribute(
    'data-status',
    'disconnected',
  )
  await act(async () => {
    source.dispatchEvent(new Event('open'))
    await vi.advanceTimersByTimeAsync(200)
  })
  expect(fetch).toHaveBeenCalledTimes(3)

  await act(async () => {
    await vi.advanceTimersByTimeAsync(15_000)
  })
  expect(fetch).toHaveBeenCalledTimes(4)
  expect(screen.getByText('No recent activity')).toBeInTheDocument()

  unmount()
  await vi.advanceTimersByTimeAsync(30_000)
  expect(fetch).toHaveBeenCalledTimes(4)
  expect(source.close).toHaveBeenCalledOnce()
})

it('offers a retry after the REST request fails', async () => {
  vi.useFakeTimers()
  vi.stubGlobal('EventSource', EventSourceStub)
  const fetch = vi
    .fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(statistics())
  vi.stubGlobal('fetch', fetch)
  render(<LiveActivityPanel />)
  await act(async () => {})
  expect(screen.getByRole('alert')).toHaveTextContent(
    'Could not load live activity',
  )
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  await act(async () => {
    await vi.advanceTimersByTimeAsync(200)
  })
  expect(screen.getByText('No recent activity')).toBeInTheDocument()
})
