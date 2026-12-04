import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

describe('Frontend testing environment', () => {

  it('renders a React component successfully', () => {

    render(<h1>StockFlow</h1>)

    expect(
      screen.getByRole('heading', {
        name: 'StockFlow'
      })
    ).toBeInTheDocument()

  })

  it('supports browser session storage', () => {

    sessionStorage.setItem(
      'stockflow_test',
      'test-value'
    )

    expect(
      sessionStorage.getItem('stockflow_test')
    ).toBe('test-value')

  })

})
