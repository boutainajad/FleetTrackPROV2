import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from './server'
import App from '../App'

describe('App - Session & Cache Isolation', () => {
  it("déconnecte l'utilisateur et isole le cache entre deux comptes", async () => {
    server.use(
      http.post('*/auth/login', async ({ request }) => {
        const body = await request.json()
        if (body.email === 'a@test.com') {
          return HttpResponse.json({ token: 'token-A', user: { _id: 'u1', nom: 'User A', role: 'chauffeur' } })
        }
        if (body.email === 'b@test.com') {
          return HttpResponse.json({ token: 'token-B', user: { _id: 'u2', nom: 'User B', role: 'chauffeur' } })
        }
      })
    )

    server.use(
      http.get('*/auth/me', ({ request }) => {
        const auth = request.headers.get('Authorization')
        if (auth === 'Bearer token-A') return HttpResponse.json({ user: { _id: 'u1', nom: 'User A', role: 'chauffeur' } })
        if (auth === 'Bearer token-B') return HttpResponse.json({ user: { _id: 'u2', nom: 'User B', role: 'chauffeur' } })
        return new HttpResponse(null, { status: 401 })
      })
    )

    server.use(
      http.get('*/trajets/mes-trajets', ({ request }) => {
        const auth = request.headers.get('Authorization')
        if (auth === 'Bearer token-A') {
          return HttpResponse.json({ data: [{ _id: 't1', siteDepart: 'Trajet A', siteArrivee: 'X', statut: 'planifie' }] })
        }
        if (auth === 'Bearer token-B') {
          return HttpResponse.json({ data: [{ _id: 't2', siteDepart: 'Trajet B', siteArrivee: 'Y', statut: 'planifie' }] })
        }
      })
    )

    render(<App />)

    await userEvent.type(screen.getByLabelText(/email/i), 'a@test.com')
    await userEvent.type(screen.getByLabelText(/mot de passe/i), 'password')
    await userEvent.click(screen.getByRole('button', { name: /se connecter/i }))

    expect(await screen.findByText('Trajet A')).toBeInTheDocument()
    expect(screen.queryByText('Trajet B')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /deconnexion/i }))
    
    expect(await screen.findByRole('button', { name: /se connecter/i })).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText(/email/i), 'b@test.com')
    await userEvent.type(screen.getByLabelText(/mot de passe/i), 'password')
    await userEvent.click(screen.getByRole('button', { name: /se connecter/i }))

    expect(await screen.findByText('Trajet B')).toBeInTheDocument()
    expect(screen.queryByText('Trajet A')).not.toBeInTheDocument()
  })
})