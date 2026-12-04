import {
  describe,
  it,
  expect,
  vi,
  beforeEach
} from 'vitest'

import {
  render,
  screen
} from '@testing-library/react'

import userEvent from '@testing-library/user-event'

import SemanticSearch from '../components/SemanticSearch.jsx'

import {
  searchProductsAI
} from '../services/aiService.js'

vi.mock('../services/aiService.js', () => ({
  searchProductsAI: vi.fn()
}))

const mockProduct = {
  _id: 'test-product-001',
  name: 'Wireless Keyboard',
  sku: 'TEST-KEYBOARD',
  category: 'Electronics',
  description: 'Wireless keyboard for office work',
  price: 4500,
  costPrice: 3000,
  quantity: 25,
  minimum: 5,
  unit: 'pcs',
  similarityScore: 0.852
}

async function submitSearch(user) {

  await user.type(
    screen.getByRole('searchbox', {
      name: 'Smart product search'
    }),
    'Office equipment'
  )

  await user.click(
    screen.getByRole('button', {
      name: 'Search',
      exact: true
    })
  )

}

describe('StockFlow smart product search', () => {

  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('renders the smart search interface', () => {

    render(<SemanticSearch />)

    expect(
      screen.getByRole('heading', {
        name: 'Smart Product Search'
      })
    ).toBeInTheDocument()

    expect(
      screen.getByRole('searchbox', {
        name: 'Smart product search'
      })
    ).toBeInTheDocument()

  })

  it('disables search when the query is empty', () => {

    render(<SemanticSearch />)

    expect(
      screen.getByRole('button', {
        name: 'Search',
        exact: true
      })
    ).toBeDisabled()

    expect(searchProductsAI).not.toHaveBeenCalled()

  })

  it('displays relevant products after searching', async () => {

    searchProductsAI.mockResolvedValue({
      total: 1,
      products: [mockProduct]
    })

    const user = userEvent.setup()

    render(<SemanticSearch />)

    await submitSearch(user)

    expect(
      await screen.findByText('Wireless Keyboard')
    ).toBeInTheDocument()

    expect(searchProductsAI).toHaveBeenCalledWith(
      'Office equipment',
      20
    )

  })

  it('hides similarity scores until details are requested', async () => {

    searchProductsAI.mockResolvedValue({
      total: 1,
      products: [mockProduct]
    })

    const user = userEvent.setup()

    render(<SemanticSearch />)

    await submitSearch(user)

    await screen.findByText('Wireless Keyboard')

    expect(
      screen.queryByText('Similarity: 0.852')
    ).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: 'Search details'
      })
    )

    expect(
      screen.getByText('Similarity: 0.852')
    ).toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: 'Hide details'
      })
    )

    expect(
      screen.queryByText('Similarity: 0.852')
    ).not.toBeInTheDocument()

  })

  it('displays an empty result state', async () => {

    searchProductsAI.mockResolvedValue({
      total: 0,
      products: []
    })

    const user = userEvent.setup()

    render(<SemanticSearch />)

    await submitSearch(user)

    expect(
      await screen.findByText(
        'No matching products found.'
      )
    ).toBeInTheDocument()

  })

  it('handles smart search service errors', async () => {

    searchProductsAI.mockRejectedValue({
      response: {
        data: {
          message: 'AI search is temporarily unavailable'
        }
      }
    })

    const user = userEvent.setup()

    render(<SemanticSearch />)

    await submitSearch(user)

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'AI search is temporarily unavailable'
    )

  })

  it('fills the input when a suggested query is selected', async () => {

    const user = userEvent.setup()

    render(<SemanticSearch />)

    await user.click(
      screen.getByRole('button', {
        name: 'Laptop accessories'
      })
    )

    expect(
      screen.getByRole('searchbox', {
        name: 'Smart product search'
      })
    ).toHaveValue('Laptop accessories')

  })

  it('opens the existing product editor from a result', async () => {

    searchProductsAI.mockResolvedValue({
      total: 1,
      products: [mockProduct]
    })

    const onSelectProduct = vi.fn()
    const user = userEvent.setup()

    render(
      <SemanticSearch
        onSelectProduct={onSelectProduct}
      />
    )

    await submitSearch(user)

    await user.click(
      await screen.findByRole('button', {
        name: 'View / Edit'
      })
    )

    expect(onSelectProduct).toHaveBeenCalledWith(
      mockProduct
    )

  })

  it('clears the query and search results', async () => {

    searchProductsAI.mockResolvedValue({
      total: 1,
      products: [mockProduct]
    })

    const user = userEvent.setup()

    render(<SemanticSearch />)

    await submitSearch(user)

    await screen.findByText('Wireless Keyboard')

    await user.click(
      screen.getByRole('button', {
        name: 'Clear smart search'
      })
    )

    expect(
      screen.queryByText('Wireless Keyboard')
    ).not.toBeInTheDocument()

    expect(
      screen.getByRole('searchbox', {
        name: 'Smart product search'
      })
    ).toHaveValue('')

  })

  it('allows the search panel to collapse and expand', async () => {

    const user = userEvent.setup()

    render(<SemanticSearch />)

    await user.click(
      screen.getByRole('button', {
        name: 'Collapse smart search'
      })
    )

    expect(
      screen.queryByRole('searchbox', {
        name: 'Smart product search'
      })
    ).not.toBeInTheDocument()

    await user.click(
      screen.getByRole('button', {
        name: 'Expand smart search'
      })
    )

    expect(
      screen.getByRole('searchbox', {
        name: 'Smart product search'
      })
    ).toBeInTheDocument()

  })

  it('initially displays only five search results', async () => {

    const products = Array.from(
      { length: 12 },
      (_, index) => ({
        ...mockProduct,
        _id: `product-${index}`,
        name: `Product ${index + 1}`
      })
    )

    searchProductsAI.mockResolvedValue({
      total: products.length,
      products
    })

    const user = userEvent.setup()

    render(<SemanticSearch />)

    await submitSearch(user)

    await screen.findByText('Product 1')

    expect(
      screen.getAllByRole('article')
    ).toHaveLength(5)

    expect(
      screen.queryByText('Product 6')
    ).not.toBeInTheDocument()

  })

  it('supports showing more and fewer search results', async () => {

    const products = Array.from(
      { length: 12 },
      (_, index) => ({
        ...mockProduct,
        _id: `product-${index}`,
        name: `Product ${index + 1}`
      })
    )

    searchProductsAI.mockResolvedValue({
      total: products.length,
      products
    })

    const user = userEvent.setup()

    render(<SemanticSearch />)

    await submitSearch(user)

    await screen.findByText('Product 1')

    await user.click(
      screen.getByRole('button', {
        name: 'Show more results'
      })
    )

    expect(
      screen.getAllByRole('article')
    ).toHaveLength(10)

    await user.click(
      screen.getByRole('button', {
        name: 'Show more results'
      })
    )

    expect(
      screen.getAllByRole('article')
    ).toHaveLength(12)

    await user.click(
      screen.getByRole('button', {
        name: 'Show less'
      })
    )

    expect(
      screen.getAllByRole('article')
    ).toHaveLength(5)

  })

})
