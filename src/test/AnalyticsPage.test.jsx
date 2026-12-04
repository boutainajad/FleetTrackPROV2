import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Provider } from 'react-redux'
import { http, HttpResponse } from 'msw'
import { server } from '../test/server'
import { createAppStore } from '../app/store'
import AnalyticsPage from './AnalyticsPage'

function renderPage() {
  const store = createAppStore()
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <Provider store={store}>
      <QueryClientProvider client={client}>
        <AnalyticsPage />
      </QueryClientProvider>
    </Provider>
  )
}

describe('AnalyticsPage', () => {
  it('affiche les 5 cartes indépendamment et gère une erreur ciblée', async () => {
    server.use(
      http.get('*/reports', () => HttpResponse.json({ data: { km: 1000 } }))
    )
    server.use(
      http.get('*/v2/analytics/drivers/eco-performance', () => HttpResponse.json({ score: 85 }))
    )
    server.use(
      http.get('*/v2/analytics/tires/health-matrix', () => HttpResponse.json({ message: 'Erreur' }, { status: 403 }))
    )
    server.use(
      http.get('*/v2/analytics/trips/financial-esg', () => HttpResponse.json({ esg: 92 }))
    )
    server.use(
      http.get('*/v2/analytics/fleet/utilization-trends', () => HttpResponse.json({ usage: 75 }))
    )

    renderPage()

    expect(await screen.findByText(/Rapports de flotte/i)).toBeInTheDocument()
    expect(await screen.findByText(/Rentabilité et ESG/i)).toBeInTheDocument()
    
    const errorMessages = await screen.findAllByRole('alert')
    expect(errorMessages[0]).toHaveTextContent(/Erreur/i)

    server.use(
      http.get('*/v2/analytics/tires/health-matrix', () => HttpResponse.json({ tires: [] }))
    )
    await userEvent.click(screen.getByRole('button', { name: /Réessayer/i }))
    
    expect(await screen.findByText(/"tires": \[\]/i)).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('change les filtres de date et déclenche une nouvelle requête', async () => {
    let financialCalls = 0
    server.use(
      http.get('*/reports', () => HttpResponse.json({ data: {} }))
    )
    server.use(
      http.get('*/v2/analytics/drivers/eco-performance', () => HttpResponse.json({}))
    )
    server.use(
      http.get('*/v2/analytics/tires/health-matrix', () => HttpResponse.json({}))
    )
    server.use(
      http.get('*/v2/analytics/trips/financial-esg', ({ request }) => {
        financialCalls += 1
        const url = new URL(request.url)
        if (url.searchParams.get('startDate')) {
          return HttpResponse.json({ esg: 'FILTERED' })
        }
        return HttpResponse.json({ esg: 'INITIAL' })
      })
    )
    server.use(
      http.get('*/v2/analytics/fleet/utilization-trends', () => HttpResponse.json({}))
    )

    renderPage()

    expect(await screen.findByText(/INITIAL/i)).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText(/Du/i), '2023-01-01')
    await userEvent.type(screen.getByLabelText(/Au/i), '2023-12-31')
    await userEvent.click(screen.getByRole('button', { name: /Appliquer/i }))

    expect(await screen.findByText(/FILTERED/i)).toBeInTheDocument()
    expect(financialCalls).toBe(2)
  })
})