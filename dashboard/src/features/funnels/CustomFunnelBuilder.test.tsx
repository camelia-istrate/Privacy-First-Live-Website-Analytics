import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import CustomFunnelBuilder from './CustomFunnelBuilder'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('shows a loading state while retrying the saved funnel request', async () => {
  let finishRetry: (response: Response) => void = () => undefined
  const fetch = vi
    .fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          finishRetry = resolve
        }),
    )
  vi.stubGlobal('fetch', fetch)

  render(<CustomFunnelBuilder period="7d" />)

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not load saved funnels',
  )
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }))
  expect(screen.getByText('Loading custom funnels')).toBeInTheDocument()

  await act(async () => {
    finishRetry(Response.json({ success: true, data: [] }))
  })

  expect(
    await screen.findByRole('heading', { name: 'Custom funnels' }),
  ).toBeInTheDocument()
})
