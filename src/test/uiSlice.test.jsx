import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Provider } from 'react-redux'
import { createAppStore } from '../app/store'
import { selectTableDensity, setTableDensity } from '../app/uiSlice'

import { useDispatch, useSelector } from 'react-redux'

function DensityToggle() {
  const dispatch = useDispatch()
  const density = useSelector(selectTableDensity)
  return (
    <div>
      <span data-testid="density-value">{density}</span>
      <button onClick={() => dispatch(setTableDensity('compact'))}>
        Passer en compact
      </button>
    </div>
  )
}

describe('uiSlice — tableDensity', () => {
  it('démarre en comfortable', () => {
    const store = createAppStore()
    render(
      <Provider store={store}>
        <DensityToggle />
      </Provider>
    )
    expect(screen.getByTestId('density-value')).toHaveTextContent('comfortable')
  })

  it('bascule en compact via dispatch', async () => {
    const store = createAppStore()
    render(
      <Provider store={store}>
        <DensityToggle />
      </Provider>
    )
    await userEvent.click(screen.getByRole('button', { name: /compact/i }))
    expect(screen.getByTestId('density-value')).toHaveTextContent('compact')
    expect(selectTableDensity(store.getState())).toBe('compact')
  })

  it('chaque store est indépendant (pas de fuite entre tests)', () => {
    const storeA = createAppStore()
    const storeB = createAppStore()
    storeA.dispatch(setTableDensity('compact'))

    expect(selectTableDensity(storeA.getState())).toBe('compact')
    expect(selectTableDensity(storeB.getState())).toBe('comfortable')
  })
})