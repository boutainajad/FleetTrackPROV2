import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { server } from '../test/server'
import MissionReportForm from './MissionReportForm'
import { sampleTrip } from '../test/fixtures'

function renderForm(trip = sampleTrip) {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  })
  return render(
    <QueryClientProvider client={client}>
      <MissionReportForm trip={trip} />
    </QueryClientProvider>
  )
}

describe('MissionReportForm', () => {
  it('relevé invalide : focus sur l\'arrivée, pas d\'appel HTTP', async () => {
    const fetchSpy = vi.fn()
    server.use(
      http.post('*/trajets/*/releve', () => {
        fetchSpy()
        return HttpResponse.json({})
      })
    )

    renderForm()

    await userEvent.type(screen.getByLabelText(/kilométrage départ/i), '100')
    await userEvent.type(screen.getByLabelText(/kilométrage arrivée/i), '50')
    await userEvent.type(screen.getByLabelText(/volume de gasoil/i), '30')

    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }))

    expect(
      screen.getByText(/arrivée doit être supérieure/i)
    ).toBeInTheDocument()

    expect(screen.getByLabelText(/kilométrage arrivée/i)).toHaveFocus()

    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('relevé confirmé : POST envoyé avec les bonnes valeurs', async () => {
    let received = null
    server.use(
      http.post('*/trajets/*/releve', async ({ request }) => {
        received = await request.json()
        return HttpResponse.json({
          trajet: {
            ...sampleTrip,
            kmDepart: received.startKm,
            kmArrivee: received.endKm,
            gasoilLitres: received.fuelLitres,
          },
        })
      })
    )

    renderForm()

    await userEvent.type(screen.getByLabelText(/kilométrage départ/i), '100')
    await userEvent.type(screen.getByLabelText(/kilométrage arrivée/i), '250')
    await userEvent.type(screen.getByLabelText(/volume de gasoil/i), '30')
    await userEvent.click(screen.getByRole('button', { name: /enregistrer/i }))

    await waitFor(() => {
      expect(received).toEqual({
        startKm: 100,
        endKm: 250,
        fuelLitres: 30,
        note: '',
      })
    })
  })
})