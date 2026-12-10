import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import {
  TopPagesPage,
  TrafficOverviewPage,
  TrafficSourcesPage,
} from './index'
import type {
  PageViewPoint,
  ReferrerSource,
  TopPage,
} from '../features/traffic/trafficApi'
import type { TrafficPeriod } from '../features/traffic/useTrafficOverview'

const mocks = vi.hoisted(() => ({
  useTrafficOverview: vi.fn(),
  useTrafficBreakdown: vi.fn(),
}))

vi.mock('../features/traffic/useTrafficOverview', () => ({
  useTrafficOverview: mocks.useTrafficOverview,
}))

vi.mock('../features/traffic/PageViewsChart', () => ({
  default: () => <div data-testid="pageviews-chart" />,
}))

vi.mock('../features/traffic/useTrafficBreakdown', () => ({
  useTrafficBreakdown: mocks.useTrafficBreakdown,
}))

vi.mock('../features/traffic/TrafficSourcesChart', () => ({
  default: () => <div data-testid="traffic-sources-chart" />,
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

afterEach(() => {
  cleanup()
})

const samplePages: TopPage[] = [
  { path: '/products', pageViews: 18 },
  { path: '/', pageViews: 12 },
]

const sampleSources: ReferrerSource[] = [
  { source: 'google.com', sessions: 8, percentage: 80 },
  { source: 'Direct / Unknown', sessions: 2, percentage: 20 },
]

describe('TrafficOverviewPage', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.useTrafficOverview.mockReturnValue(loadedState)
    mocks.useTrafficBreakdown.mockReturnValue({
      data: [],
      loading: false,
      error: null,
      retry: vi.fn(),
    })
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

describe('TopPagesPage', () => {
  it('shows the popular pages and their page view counts', () => {
    mocks.useTrafficBreakdown.mockReturnValue({
      data: samplePages,
      loading: false,
      error: null,
      retry: vi.fn(),
    })

    render(<TopPagesPage />)

    expect(screen.getByRole('heading', { name: 'Top pages' })).toBeInTheDocument()
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByText('/products')).toBeInTheDocument()
    expect(screen.getByText('18')).toBeInTheDocument()
    expect(mocks.useTrafficBreakdown).toHaveBeenCalledWith('7d', 'pages')
  })

  it('shows loading and empty states', () => {
    mocks.useTrafficBreakdown.mockReturnValue({
      data: null,
      loading: true,
      error: null,
      retry: vi.fn(),
    })

    const { rerender } = render(<TopPagesPage />)
    expect(screen.getByRole('status')).toHaveTextContent('Loading top pages')

    mocks.useTrafficBreakdown.mockReturnValue({
      data: [],
      loading: false,
      error: null,
      retry: vi.fn(),
    })
    rerender(<TopPagesPage />)

    expect(screen.getByText('No page views in this period')).toBeInTheDocument()
  })

  it('changes the selected period and lets the user retry after an error', () => {
    const retry = vi.fn()
    mocks.useTrafficBreakdown.mockReturnValue({
      data: null,
      loading: false,
      error: 'Could not load top pages.',
      retry,
    })

    render(<TopPagesPage />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not load top pages.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledOnce()

    fireEvent.change(screen.getByLabelText('Period'), {
      target: { value: '30d' satisfies TrafficPeriod },
    })
    expect(mocks.useTrafficBreakdown).toHaveBeenLastCalledWith('30d', 'pages')
  })
})

describe('TrafficSourcesPage', () => {
  it('shows the traffic sources chart, sessions and percentages', () => {
    mocks.useTrafficBreakdown.mockReturnValue({
      data: sampleSources,
      loading: false,
      error: null,
      retry: vi.fn(),
    })

    render(<TrafficSourcesPage />)

    expect(screen.getByRole('heading', { name: 'Traffic sources' })).toBeInTheDocument()
    expect(screen.getByTestId('traffic-sources-chart')).toBeInTheDocument()
    expect(screen.getByText('google.com')).toBeInTheDocument()
    expect(screen.getByText('Direct / Unknown')).toBeInTheDocument()
    expect(screen.getByText('80%')).toBeInTheDocument()
    expect(mocks.useTrafficBreakdown).toHaveBeenCalledWith('7d', 'sources')
  })

  it('shows loading and empty states', () => {
    mocks.useTrafficBreakdown.mockReturnValue({
      data: null,
      loading: true,
      error: null,
      retry: vi.fn(),
    })

    const { rerender } = render(<TrafficSourcesPage />)
    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading traffic sources',
    )

    mocks.useTrafficBreakdown.mockReturnValue({
      data: [],
      loading: false,
      error: null,
      retry: vi.fn(),
    })
    rerender(<TrafficSourcesPage />)

    expect(
      screen.getByText('No traffic sources in this period'),
    ).toBeInTheDocument()
  })

  it('changes the selected period and lets the user retry after an error', () => {
    const retry = vi.fn()
    mocks.useTrafficBreakdown.mockReturnValue({
      data: null,
      loading: false,
      error: 'Could not load traffic sources.',
      retry,
    })

    render(<TrafficSourcesPage />)

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not load traffic sources.',
    )
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(retry).toHaveBeenCalledOnce()

    fireEvent.change(screen.getByLabelText('Period'), {
      target: { value: '30d' satisfies TrafficPeriod },
    })
    expect(mocks.useTrafficBreakdown).toHaveBeenLastCalledWith('30d', 'sources')
  })
})
