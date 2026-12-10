import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { TrafficOverviewPage } from './index'
import type { PageViewPoint } from '../features/traffic/trafficApi'
import type { TrafficPeriod } from '../features/traffic/useTrafficOverview'

const mocks = vi.hoisted(() => ({
  useTrafficOverview: vi.fn(),
}))

vi.mock('../features/traffic/useTrafficOverview', () => ({
  useTrafficOverview: mocks.useTrafficOverview,
}))

vi.mock('../features/traffic/PageViewsChart', () => ({
  default: () => <div data-testid="pageviews-chart" />,
}))

const samplePoints: PageViewPoint[] = [
  { date: '2026-12-01', pageViews: 12 },
  { date: '2026-12-02', pageViews: 8 },
]

const loadedState = {
  data: {
    overview: { pageViews: 20, sessions: 5 },
    pageViewsOverTime: samplePoints,
  },
  loading: false,
  error: null,
  retry: vi.fn(),
}

describe('TrafficOverviewPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.useTrafficOverview.mockReturnValue(loadedState)
  })

  afterEach(() => {
    cleanup()
  })

  it('shows a loading state while traffic data is being fetched', () => {
    mocks.useTrafficOverview.mockReturnValue({
      data: null,
      loading: true,
      error: null,
      retry: vi.fn(),
    })

    render(<TrafficOverviewPage />)

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading traffic analytics',
    )
  })

  it('shows traffic statistics and the page views chart', () => {
    render(<TrafficOverviewPage />)

    expect(screen.getByText('20')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
    expect(screen.getByTestId('pageviews-chart')).toBeInTheDocument()
  })

  it('reloads the data when the selected period changes', () => {
    render(<TrafficOverviewPage />)

    fireEvent.change(screen.getByLabelText('Period'), {
      target: { value: '30d' satisfies TrafficPeriod },
    })

    expect(mocks.useTrafficOverview).toHaveBeenLastCalledWith('30d')
  })

  it('shows an error and lets the user retry', () => {
    const retry = vi.fn()
    mocks.useTrafficOverview.mockReturnValue({
      data: null,
      loading: false,
      error: 'Could not load traffic analytics.',
      retry,
    })

    render(<TrafficOverviewPage />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not load traffic analytics.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledOnce()
  })

  it('shows an empty state when the selected period has no traffic', () => {
    mocks.useTrafficOverview.mockReturnValue({
      data: {
        overview: { pageViews: 0, sessions: 0 },
        pageViewsOverTime: [
          { date: '2026-12-01', pageViews: 0 },
        ],
      },
      loading: false,
      error: null,
      retry: vi.fn(),
    })

    render(<TrafficOverviewPage />)

    expect(screen.getByText('No traffic in this period')).toBeInTheDocument()
    expect(screen.queryByTestId('pageviews-chart')).not.toBeInTheDocument()
  })
})
