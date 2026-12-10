import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { NavigationPathsPage } from './index'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('shows ordered paths and reloads for a different period', async () => {
  const fetch = vi
    .fn()
    .mockResolvedValueOnce(
      Response.json({
        success: true,
        data: {
          paths: [
            {
              path: ['/', '/products', '/cart'],
              sessionCount: 2,
              lastObservedPage: '/cart',
            },
          ],
        },
      }),
    )
    .mockResolvedValueOnce(
      Response.json({ success: true, data: { paths: [] } }),
    )
  vi.stubGlobal('fetch', fetch)
  render(<NavigationPathsPage />)

  expect(screen.getByText('Loading navigation paths')).toBeInTheDocument()
  const sequence = await screen.findByRole('list', {
    name: 'Pages in visit order',
  })
  expect(
    Array.from(sequence.querySelectorAll('code'), (page) => page.textContent),
  ).toEqual(['/', '/products', '/cart'])
  expect(screen.getByText('2 sessions')).toBeInTheDocument()
  expect(
    within(screen.getByText('Last observed page')).getByText('/cart'),
  ).toBeInTheDocument()

  fireEvent.change(screen.getByLabelText('Period'), {
    target: { value: '24h' },
  })
  expect(await screen.findByText('No navigation paths')).toBeInTheDocument()
  const url = new URL(String(fetch.mock.calls[1][0]))
  expect(url.pathname).toBe('/api/analytics/paths')
  expect(url.searchParams.get('websiteId')).toBe('demo-store')
  expect(
    Date.parse(url.searchParams.get('to')!) -
      Date.parse(url.searchParams.get('from')!),
  ).toBe(86_400_000)
})

it('offers a retry when the API fails', async () => {
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(
        Response.json({ success: true, data: { paths: [] } }),
      ),
  )
  render(<NavigationPathsPage />)

  expect(
    await screen.findByText(/could not load navigation paths/i),
  ).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('No navigation paths')).toBeInTheDocument()
})
