import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { http, HttpResponse } from 'msw'
import { server } from './server'
import MyTripDetail from '../components/MyTripDetail'

describe('Erreur 404', () => {
  it("affiche un message si le trajet n'est pas trouvé", async () => {
    server.use(
      http.get('*/trajets/mes-trajets', () => {
        return HttpResponse.json({ data: [] })
      })
    )

    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })

    render(
      <QueryClientProvider client={client}>
        <MemoryRouter initialEntries={['/chauffeur/trajets/999']}>
          <Routes>
            <Route path="/chauffeur/trajets/:id" element={<MyTripDetail />} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(/introuvable/i)
    expect(screen.getByRole('button', { name: /réessayer/i })).toBeInTheDocument()
  })
})