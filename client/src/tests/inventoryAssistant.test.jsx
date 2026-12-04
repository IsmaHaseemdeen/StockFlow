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

import InventoryAssistant from '../pages/InventoryAssistant.jsx'

import {
  askInventoryAssistant
} from '../services/assistantService.js'

vi.mock('../services/assistantService.js', () => ({
  askInventoryAssistant: vi.fn()
}))

const mockResponse = {

  intent: 'restocking',

  summary:
    '41 products require restocking attention: 15 out of stock and 26 low stock.',

  answer:
    'Prioritize unavailable products.',

  generationStatus: 'ai_selected',

  source: 'MongoDB',

  totalMatches: 41,

  currency: 'LKR',

  metrics: {

    totalProducts: 200,

    inStockCount: 159,

    lowStockCount: 26,

    outOfStockCount: 15,

    restockCount: 41,

    inventoryValue: 110265902

  },

  products: [

    {

      id: 'test-001',

      name: 'Wireless Keyboard',

      sku: 'TEST-001',

      category: 'Electronics',

      quantity: 0,

      minimum: 10,

      unit: 'pcs',

      price: 3500,

      stockStatus: 'Out of Stock',

      suggestedRestockQuantity: 11

    }

  ]

}

async function submitQuestion(user) {

  await user.type(

    screen.getByRole('textbox', {
      name: 'Inventory question'
    }),

    'Which products need restocking?'

  )

  await user.click(

    screen.getByRole('button', {
      name: 'Send question'
    })

  )

}

describe('StockFlow Inventory Assistant', () => {

  beforeEach(() => {

    vi.resetAllMocks()

  })

  it('renders the inventory assistant page', () => {

    render(<InventoryAssistant />)

    expect(

      screen.getByRole('heading', {
        name: 'Inventory Assistant'
      })

    ).toBeInTheDocument()

    expect(

      screen.getByRole('textbox', {
        name: 'Inventory question'
      })

    ).toBeInTheDocument()

  })

  it('disables submission for empty questions', () => {

    render(<InventoryAssistant />)

    expect(

      screen.getByRole('button', {
        name: 'Send question'
      })

    ).toBeDisabled()

    expect(
      askInventoryAssistant
    ).not.toHaveBeenCalled()

  })

  it('fills the question input from a suggestion', async () => {

    const user = userEvent.setup()

    render(<InventoryAssistant />)

    await user.click(

      screen.getByRole('button', {
        name: 'Restocking priorities'
      })

    )

    expect(

      screen.getByRole('textbox', {
        name: 'Inventory question'
      })

    ).toHaveValue(
      'Which products need restocking?'
    )

  })

  it('submits a question and displays the factual summary', async () => {

    askInventoryAssistant.mockResolvedValue(
      mockResponse
    )

    const user = userEvent.setup()

    render(<InventoryAssistant />)

    await submitQuestion(user)

    expect(

      await screen.findByText(
        mockResponse.summary
      )

    ).toBeInTheDocument()

    expect(

      askInventoryAssistant

    ).toHaveBeenCalledWith(
      'Which products need restocking?'
    )

  })

  it('displays retrieved inventory products', async () => {

    askInventoryAssistant.mockResolvedValue(
      mockResponse
    )

    const user = userEvent.setup()

    render(<InventoryAssistant />)

    await submitQuestion(user)

    expect(

      await screen.findByText(
        'Wireless Keyboard'
      )

    ).toBeInTheDocument()

    expect(

      screen.getByText('11', {
        exact: true
      })

    ).toBeInTheDocument()

  })

  it('displays validated AI-selected recommendations', async () => {

    askInventoryAssistant.mockResolvedValue(
      mockResponse
    )

    const user = userEvent.setup()

    render(<InventoryAssistant />)

    await submitQuestion(user)

    expect(

      await screen.findByText(
        'Prioritize unavailable products.'
      )

    ).toBeInTheDocument()

    expect(

      screen.getByText(
        'AI-selected recommendation'
      )

    ).toBeInTheDocument()

  })

  it('supports standard fallback recommendations', async () => {

    askInventoryAssistant.mockResolvedValue({

      ...mockResponse,

      generationStatus: 'fallback'

    })

    const user = userEvent.setup()

    render(<InventoryAssistant />)

    await submitQuestion(user)

    expect(

      await screen.findByText(
        'Standard inventory recommendation'
      )

    ).toBeInTheDocument()

  })

  it('hides unvalidated model-generated answers', async () => {

    askInventoryAssistant.mockResolvedValue({

      ...mockResponse,

      generationStatus: 'generated',

      answer: 'The inventory is worth $500.'

    })

    const user = userEvent.setup()

    render(<InventoryAssistant />)

    await submitQuestion(user)

    expect(

      await screen.findByText(
        mockResponse.summary
      )

    ).toBeInTheDocument()

    expect(

      screen.queryByText(
        'The inventory is worth $500.'
      )

    ).not.toBeInTheDocument()

  })

  it('displays errors when the assistant is unavailable', async () => {

    askInventoryAssistant.mockRejectedValue({

      response: {

        data: {

          message: 'Assistant temporarily unavailable'

        }

      }

    })

    const user = userEvent.setup()

    render(<InventoryAssistant />)

    await submitQuestion(user)

    expect(

      await screen.findByRole('alert')

    ).toHaveTextContent(
      'Assistant temporarily unavailable'
    )

    expect(

      screen.getByRole('textbox', {
        name: 'Inventory question'
      })

    ).toHaveValue(
      'Which products need restocking?'
    )

  })

  it('clears messages when starting a new conversation', async () => {

    askInventoryAssistant.mockResolvedValue(
      mockResponse
    )

    const user = userEvent.setup()

    render(<InventoryAssistant />)

    await submitQuestion(user)

    await screen.findByText(
      mockResponse.summary
    )

    await user.click(

      screen.getByRole('button', {
        name: 'New conversation'
      })

    )

    expect(

      screen.queryByText(
        mockResponse.summary
      )

    ).not.toBeInTheDocument()

    expect(

      screen.getByText(
        'How can I help with your inventory?'
      )

    ).toBeInTheDocument()

  })

  it('preserves the inventory currency as LKR', async () => {

    askInventoryAssistant.mockResolvedValue({

      ...mockResponse,

      intent: 'inventory_value',

      summary: 'Inventory value at cost.',

      products: [],

      totalMatches: 0

    })

    const user = userEvent.setup()

    render(<InventoryAssistant />)

    await submitQuestion(user)

    expect(

      await screen.findByText(
        /LKR\s*110,265,902\.00/
      )

    ).toBeInTheDocument()

  })

})
