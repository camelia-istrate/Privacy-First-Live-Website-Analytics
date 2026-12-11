import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useAnalyticsStream } from './useAnalyticsStream'

class EventSourceStub extends EventTarget {
  static instances: EventSourceStub[] = []
  url: string
  close = vi.fn()

  constructor(url: string) {
    super()
    this.url = url
    EventSourceStub.instances.push(this)
  }
}

beforeEach(() => {
  EventSourceStub.instances = []
  vi.stubGlobal('EventSource', EventSourceStub)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('tracks connection state and asks for fresh data after native reconnection', () => {
  const refresh = vi.fn()
  const { result } = renderHook(() => useAnalyticsStream('demo-store', refresh))
  const [source] = EventSourceStub.instances
  const url = new URL(source.url)
  expect(url.pathname).toBe('/api/analytics/live')
  expect(url.searchParams.get('websiteId')).toBe('demo-store')
  expect(result.current).toBe('connecting')

  act(() => {
    source.dispatchEvent(new Event('open'))
  })
  expect(result.current).toBe('connected')
  expect(refresh).not.toHaveBeenCalled()

  act(() => {
    source.dispatchEvent(new Event('error'))
  })
  expect(result.current).toBe('disconnected')
  expect(source.close).not.toHaveBeenCalled()

  act(() => {
    source.dispatchEvent(new Event('open'))
  })
  expect(result.current).toBe('connected')
  expect(refresh).toHaveBeenCalledExactlyOnceWith('reconnected')
  expect(EventSourceStub.instances).toHaveLength(1)
})

it('uses the latest callback and accepts only valid messages for the selected site', () => {
  const original = vi.fn()
  const current = vi.fn()
  const { rerender } = renderHook(
    ({ refresh }) => useAnalyticsStream('demo-store', refresh),
    { initialProps: { refresh: original } },
  )
  rerender({ refresh: current })
  expect(EventSourceStub.instances).toHaveLength(1)
  const [source] = EventSourceStub.instances
  for (const data of [
    'bad JSON',
    'null',
    '{"websiteId":"other"}',
    '{"websiteId":"demo-store"}',
  ]) {
    act(() => {
      source.dispatchEvent(new MessageEvent('analytics_updated', { data }))
    })
  }
  expect(original).not.toHaveBeenCalled()
  expect(current).toHaveBeenCalledExactlyOnceWith('analytics_updated')
})

it('closes the old stream on a site change and closes the current one on unmount', () => {
  const refresh = vi.fn()
  const { rerender, result, unmount } = renderHook(
    ({ websiteId }) => useAnalyticsStream(websiteId, refresh),
    { initialProps: { websiteId: 'demo-store' } },
  )
  const [first] = EventSourceStub.instances
  act(() => {
    first.dispatchEvent(new Event('open'))
  })
  rerender({ websiteId: 'other-store' })

  expect(result.current).toBe('connecting')
  expect(first.close).toHaveBeenCalledOnce()
  act(() => {
    first.dispatchEvent(
      new MessageEvent('analytics_updated', {
        data: '{"websiteId":"demo-store"}',
      }),
    )
  })
  expect(refresh).not.toHaveBeenCalled()

  const [, second] = EventSourceStub.instances
  expect(new URL(second.url).searchParams.get('websiteId')).toBe('other-store')
  unmount()
  expect(second.close).toHaveBeenCalledOnce()
})
