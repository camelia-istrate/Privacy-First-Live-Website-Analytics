import { StrictMode } from 'react'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../App'

function openStore(path = '/') {
  window.history.replaceState(null, '', path)
  const user = userEvent.setup()
  render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
  return user
}

function heading(name: string | RegExp) {
  return screen.getByRole('heading', { level: 1, name })
}

const productName = 'Sculpted clay vase'
const productPath = '/products/clay-vase'

afterEach(() => {
  cleanup()
  delete window.analytics
  window.history.replaceState(null, '', '/')
})

describe('catalog navigation', () => {
  it('opens the catalog from Home and returns from product details', async () => {
    const user = openStore()
    expect(heading(/good things for the everyday/i)).toBeInTheDocument()

    await user.click(
      screen.getByRole('link', { name: /explore the collection/i }),
    )
    expect(heading('The collection')).toBeInTheDocument()
    const catalog = screen.getByRole('list')
    expect(within(catalog).getAllByRole('listitem')).toHaveLength(3)

    await user.click(
      within(catalog).getByRole('link', { name: new RegExp(productName) }),
    )
    expect(window.location.pathname).toBe(productPath)
    expect(heading(productName)).toBeInTheDocument()
    expect(screen.getByText('$38.00')).toBeInTheDocument()

    await user.click(
      screen.getByRole('link', { name: /back to the collection/i }),
    )
    expect(heading('The collection')).toBeInTheDocument()
  })

  it('opens a product directly and tracks its view once in StrictMode', () => {
    const track = vi.fn()
    window.analytics = { track }
    openStore(productPath)

    expect(heading(productName)).toBeInTheDocument()
    expect(track.mock.calls).toEqual([['product_view']])
  })

  it('offers a return link for an unknown product without tracking a view', async () => {
    const track = vi.fn()
    window.analytics = { track }
    const user = openStore('/products/unknown')

    expect(heading('Product not found')).toBeInTheDocument()
    expect(track).not.toHaveBeenCalled()
    await user.click(
      screen.getByRole('link', { name: /back to the collection/i }),
    )
    expect(heading('The collection')).toBeInTheDocument()
  })
})

describe('shopping bag', () => {
  it('combines repeated additions, recalculates totals, and removes the last item', async () => {
    const user = openStore(productPath)
    const add = screen.getByRole('button', { name: 'Add to bag' })
    await user.click(add)
    await user.click(add)
    await user.click(
      screen.getByRole('link', { name: 'Shopping bag, 2 items' }),
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getAllByText('$76.00')).toHaveLength(2)
    const decrease = screen.getByRole('button', {
      name: `Decrease quantity of ${productName}`,
    })
    await user.click(decrease)
    expect(decrease).toBeDisabled()
    expect(screen.getAllByText('$38.00')).toHaveLength(2)
    await user.click(
      screen.getByRole('button', {
        name: `Increase quantity of ${productName}`,
      }),
    )
    expect(screen.getAllByText('$76.00')).toHaveLength(2)

    await user.click(
      screen.getByRole('button', { name: `Remove ${productName}` }),
    )
    expect(heading('Your bag is empty.')).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Browse the collection' }),
    ).toBeInTheDocument()
  })
})

async function addItemAndOpenCheckout(
  user: ReturnType<typeof userEvent.setup>,
) {
  await user.click(screen.getByRole('button', { name: 'Add to bag' }))
  await user.click(screen.getByRole('link', { name: 'Shopping bag, 1 items' }))
  await user.click(screen.getByRole('link', { name: 'Proceed to checkout' }))
}

describe('simulated checkout', () => {
  it.each([
    ['/checkout', 'Your bag is empty.'],
    ['/confirmation', 'No order to confirm'],
  ])('handles direct access to %s without an active order', (path, title) => {
    openStore(path)
    expect(heading(title)).toBeInTheDocument()
    expect(
      screen.queryByRole('button', { name: 'Place simulated order' }),
    ).not.toBeInTheDocument()
  })

  it('preserves the bag after abandonment and tracks one purchase on double click', async () => {
    const track = vi.fn()
    window.analytics = { track }
    const user = openStore(productPath)

    await user.click(screen.getByRole('button', { name: 'Add to bag' }))
    await user.click(
      screen.getByRole('link', { name: /shopping bag, 1 items/i }),
    )
    await user.click(
      screen.getByRole('button', { name: `Remove ${productName}` }),
    )
    await user.click(
      screen.getByRole('link', { name: 'Browse the collection' }),
    )
    await user.click(
      screen.getByRole('link', { name: new RegExp(productName) }),
    )
    await addItemAndOpenCheckout(user)

    const summary = screen.getByRole('list', { name: 'Order summary' })
    expect(within(summary).getByText(productName)).toBeInTheDocument()
    expect(within(summary).getByText('Quantity: 1')).toBeInTheDocument()
    expect(within(summary).getByText('$38.00')).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: /return to your bag/i }))
    expect(screen.getByRole('link', { name: productName })).toBeInTheDocument()
    expect(track).not.toHaveBeenCalledWith('purchase')
    await user.click(screen.getByRole('link', { name: 'Proceed to checkout' }))
    await user.dblClick(
      screen.getByRole('button', { name: 'Place simulated order' }),
    )

    expect(heading('Simulated order confirmed')).toBeInTheDocument()
    expect(screen.getByText(/1 item.*\$38\.00/)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: 'Shopping bag, 0 items' }),
    ).toBeInTheDocument()
    expect(track.mock.calls).toEqual([
      ['product_view'],
      ['add_to_cart'],
      ['remove_from_cart'],
      ['product_view'],
      ['add_to_cart'],
      ['checkout_started'],
      ['checkout_started'],
      ['purchase'],
    ])
  })

  it.each(['missing', 'throwing'])(
    'completes checkout with a %s SDK',
    async (mode) => {
      if (mode === 'throwing') {
        window.analytics = {
          track: vi.fn(() => {
            throw new Error('SDK unavailable')
          }),
        }
      }

      const user = openStore(productPath)
      await addItemAndOpenCheckout(user)
      await user.click(
        screen.getByRole('button', { name: 'Place simulated order' }),
      )
      expect(heading('Simulated order confirmed')).toBeInTheDocument()
    },
  )
})
