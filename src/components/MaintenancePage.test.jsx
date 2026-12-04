import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Provider } from 'react-redux'
import { MemoryRouter } from 'react-router-dom'
import { http, HttpResponse } from 'msw'
import { server } from '../test/server'
import { createAppStore } from '../app/store'
import { selectTableDensity } from '../app/uiSlice'
import MaintenancePage from './MaintenancePage'

function renderPage(initialPath = '/admin/maintenance') {
  const store = createAppStore()
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return {
    store,
    ...render(
      <Provider store={store}>
        <QueryClientProvider client={client}>
          <MemoryRouter initialEntries={[initialPath]}>
            <MaintenancePage />
          </MemoryRouter>
        </QueryClientProvider>
      </Provider>
    ),
  }
}

const alerts = [
  { _id: 'a1', title: 'Vidange dépassée', severity: 'critical', truckId: 't1' },
  { _id: 'a2', title: 'Pneus à vérifier', severity: 'warning', truckId: 't2' },
  { _id: 'a3', title: 'Contrôle OK', severity: 'info', truckId: 't1' },
]

describe('MaintenancePage', () => {
  it('filtre via le paramètre severity', async () => {
    server.use(
      http.get('*/maintenance/alertes', () => HttpResponse.json({ data: alerts }))
    )

    renderPage('/admin/maintenance?severity=critical')

    await screen.findByText(/vidange dépassée/i)
    expect(screen.queryByText(/pneus à vérifier/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/contrôle ok/i)).not.toBeInTheDocument()
  })

  it("recherche locale + sélection d'alerte via useCallback", async () => {
    server.use(
      http.get('*/maintenance/alertes', () => HttpResponse.json({ data: alerts }))
    )

    renderPage()

    await screen.findByText(/vidange dépassée/i)

    await userEvent.type(
      screen.getByLabelText(/recherche/i),
      'pneus'
    )

    expect(await screen.findByText(/pneus à vérifier/i)).toBeInTheDocument()
    expect(screen.queryByText(/vidange dépassée/i)).not.toBeInTheDocument()

    await userEvent.click(screen.getByText(/pneus à vérifier/i))
    expect(await screen.findByRole('heading', { name: /pneus à vérifier/i })).toBeInTheDocument()
  })

  it("la préférence de densité Redux s'applique à la liste", async () => {
    server.use(
      http.get('*/maintenance/alertes', () => HttpResponse.json({ data: alerts }))
    )

    const { store } = renderPage()
    await screen.findByText(/vidange dépassée/i)

    expect(selectTableDensity(store.getState())).toBe('comfortable')
    expect(screen.getByRole('list').className).toContain('density-comfortable')
  })
})