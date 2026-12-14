import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { ConversionFunnelsPage } from './index'

vi.mock('recharts', async (importOriginal) => ({
  ...(await importOriginal<typeof import('recharts')>()),
  ResponsiveContainer: () => null,
}))

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('shows ordered stage counts and rates, then reloads for a different period', async () => {
  const steps = [
    { eventType: 'page_view', sessions: 5, dropOffRate: null },
    { eventType: 'product_view', sessions: 4, dropOffRate: 20 },
    { eventType: 'add_to_cart', sessions: 3, dropOffRate: 25 },
    { eventType: 'checkout_started', sessions: 2, dropOffRate: 100 / 3 },
    { eventType: 'purchase', sessions: 1, dropOffRate: 50 },
  ]
  const analyticsFetch = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({ success: true, data: { steps, conversionRate: 20 } }),
    )
    .mockResolvedValueOnce(
      Response.json({
        success: true,
        data: {
          steps: steps.map((step) => ({
            ...step,
            sessions: 0,
            dropOffRate: null,
          })),
          conversionRate: null,
        },
      }),
    )
  const fetch = vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
    new URL(String(input)).pathname === '/api/funnels'
      ? Promise.resolve(Response.json({ success: true, data: [] }))
      : analyticsFetch(input, init),
  )
  vi.stubGlobal('fetch', fetch)
  render(<ConversionFunnelsPage />)

  expect(screen.getByText('Loading conversion funnel')).toBeInTheDocument()
  const table = await screen.findByRole('table')
  expect(
    screen.getByRole('region', { name: 'Funnel stage table' }),
  ).toHaveAttribute('tabindex', '0')
  expect(
    within(table)
      .getAllByRole('cell')
      .map((cell) => cell.textContent),
  ).toEqual(['5', '—', '4', '20%', '3', '25%', '2', '33.3%', '1', '50%'])
  expect(screen.getAllByText('20%')).toHaveLength(2)
  fireEvent.change(screen.getByLabelText('Period'), {
    target: { value: '24h' },
  })
  expect(await screen.findByText('No funnel activity')).toBeInTheDocument()
  const url = new URL(String(analyticsFetch.mock.calls[1][0]))
  expect(url.pathname).toBe('/api/analytics/funnel')
  expect(
    Date.parse(url.searchParams.get('to')!) -
      Date.parse(url.searchParams.get('from')!),
  ).toBe(86_400_000)
})

it('can retry a failed request and displays a real zero rate', async () => {
  const analyticsFetch = vi
    .fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(
      Response.json({
        success: true,
        data: {
          steps: [{ eventType: 'page_view', sessions: 1, dropOffRate: null }],
          conversionRate: 0,
        },
      }),
    )
  vi.stubGlobal(
    'fetch',
    vi.fn((input: RequestInfo | URL, init?: RequestInit) =>
      new URL(String(input)).pathname === '/api/funnels'
        ? Promise.resolve(Response.json({ success: true, data: [] }))
        : analyticsFetch(input, init),
    ),
  )
  render(<ConversionFunnelsPage />)

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not load the conversion funnel',
  )
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('0%')).toBeInTheDocument()
})
