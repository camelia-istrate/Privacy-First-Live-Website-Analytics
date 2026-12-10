import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ConversionFunnelsPage, NavigationPathsPage } from './index'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it.each([
  {
    Page: NavigationPathsPage,
    emptyTitle: 'No navigation paths',
    empty: { paths: [] },
    stale: {
      paths: [{ path: ['/old'], sessionCount: 1, lastObservedPage: '/old' }],
    },
  },
  {
    Page: ConversionFunnelsPage,
    emptyTitle: 'No funnel activity',
    empty: { steps: [], conversionRate: null },
    stale: {
      steps: [{ eventType: 'page_view', sessions: 1, dropOffRate: null }],
      conversionRate: 0,
    },
  },
])(
  'keeps the selected period results on $emptyTitle after an older request settles',
  async ({ Page, emptyTitle, empty, stale }) => {
    let resolvePrevious!: (response: Response) => void
    const previous = new Promise<Response>((resolve) => {
      resolvePrevious = resolve
    })
    const fetch = vi
      .fn()
      .mockReturnValueOnce(previous)
      .mockResolvedValueOnce(Response.json({ success: true, data: empty }))
    vi.stubGlobal('fetch', fetch)
    render(<Page />)

    fireEvent.change(screen.getByLabelText('Period'), {
      target: { value: '24h' },
    })
    expect(await screen.findByText(emptyTitle)).toBeInTheDocument()
    expect(fetch.mock.calls[0][1].signal.aborted).toBe(true)

    await act(async () => {
      resolvePrevious(Response.json({ success: true, data: stale }))
    })

    expect(screen.getByLabelText('Period')).toHaveValue('24h')
    expect(screen.getByText(emptyTitle)).toBeInTheDocument()
  },
)
