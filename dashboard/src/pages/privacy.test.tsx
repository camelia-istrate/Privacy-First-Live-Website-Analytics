import { afterEach, expect, it, vi } from 'vitest'
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import { PrivacyCenterPage, WebsiteIntegrationPage } from './index'

const status = {
  retention: { days: 90 },
  collection: {
    allowedEventTypes: ['page_view', 'product_view', 'purchase'],
    maxPayloadBytes: 8192,
    path: {
      queryParametersAllowed: false,
      fragmentsAllowed: false,
      emailAddressesAllowed: false,
      phoneNumbersAllowed: false,
      malformedEncodingAllowed: false,
    },
    referrer: {
      hostnameOnly: true,
      normalizedToLowercase: true,
      emailAddressesAllowed: false,
      phoneNumbersAllowed: false,
    },
  },
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('shows retention, collection rules, and collector counters', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation((input: RequestInfo | URL) => {
      const url = String(input)
      return Promise.resolve(
        url.endsWith('/status')
          ? Response.json({ success: true, data: status })
          : Response.json({
              success: true,
              data: {
                acceptedEvents: 12,
                rejectedEvents: 3,
                scope: 'since_process_start',
                storage: 'in_memory',
              },
            }),
      )
    }),
  )

  render(<PrivacyCenterPage />)

  expect(await screen.findByText('90 days')).toBeInTheDocument()
  expect(screen.getByText('8 KB')).toBeInTheDocument()
  expect(screen.getByText('Accepted events')).toBeInTheDocument()
  expect(screen.getByText('12')).toBeInTheDocument()
  expect(screen.getByText('Rejected requests')).toBeInTheDocument()
  expect(
    within(screen.getByText('Rejected requests').parentElement!).getByText('3'),
  ).toBeInTheDocument()
  expect(screen.getByText('Email addresses in paths')).toBeInTheDocument()
})

it('keeps the privacy rules visible when audit counters are unavailable', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation((input: RequestInfo | URL) => {
      if (String(input).endsWith('/status')) {
        return Promise.resolve(Response.json({ success: true, data: status }))
      }
      return Promise.resolve(
        Response.json(
          {
            success: false,
            error: { code: 'UNAVAILABLE', message: 'Unavailable' },
          },
          { status: 503 },
        ),
      )
    }),
  )

  render(<PrivacyCenterPage />)

  expect(await screen.findByText('90 days')).toBeInTheDocument()
  expect(
    screen.getByText(
      'Audit counters are not available from the current backend.',
    ),
  ).toBeInTheDocument()
})

it('builds a configurable integration snippet and copies it', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', {
    configurable: true,
    value: { writeText },
  })
  const { container } = render(<WebsiteIntegrationPage />)
  const script = container.querySelector('pre')

  expect(script?.textContent).toContain('data-website-id="demo-store"')
  expect(script?.textContent).toContain(
    'data-api-url="http://localhost:3000/api/events"',
  )

  fireEvent.change(screen.getByLabelText('Website ID'), {
    target: { value: 'my-store' },
  })
  expect(script?.textContent).toContain('data-website-id="my-store"')
  fireEvent.click(screen.getByRole('button', { name: 'Copy script' }))

  await waitFor(() =>
    expect(writeText).toHaveBeenCalledWith(script?.textContent),
  )
  expect(
    await screen.findByText('Integration script copied.'),
  ).toBeInTheDocument()
})
