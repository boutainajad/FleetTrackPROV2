import React from 'react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { server } from '../test/server'
import MissionOrderButton from './MissionOrderButton'

const TRIP_ID = 'trip-1'

describe('MissionOrderButton', () => {
  let openSpy

  beforeEach(() => {
    openSpy = vi.spyOn(window, 'open').mockImplementation(() => ({}))
  })

  afterEach(() => {
    openSpy.mockRestore()
  })

  it("clic : demande l'URL et ouvre le navigateur", async () => {
    let calledWith = null
    server.use(
      http.get('*/v2/trips/*/mission-order-url', ({ request }) => {
        calledWith = request.url
        return HttpResponse.json({
          url: 'https://storage.example.com/signed/abc.pdf?sig=xyz',
          expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        })
      })
    )

    render(<MissionOrderButton tripId={TRIP_ID} />)

    await userEvent.click(
      screen.getByRole('button', { name: /télécharger l'ordre de mission/i })
    )

    await waitFor(() => {
      expect(openSpy).toHaveBeenCalledWith(
        'https://storage.example.com/signed/abc.pdf?sig=xyz',
        '_blank',
        'noopener,noreferrer'
      )
    })
    expect(calledWith).toContain(`/v2/trips/${TRIP_ID}/mission-order-url`)
  })

  it("échec 403 : message d'accès refusé, pas d'ouverture", async () => {
    server.use(
      http.get('*/v2/trips/*/mission-order-url', () => {
        return HttpResponse.json(
          { message: 'Accès refusé' },
          { status: 403 }
        )
      })
    )

    render(<MissionOrderButton tripId={TRIP_ID} />)

    await userEvent.click(
      screen.getByRole('button', { name: /télécharger/i })
    )

    await screen.findByRole('alert')
    expect(screen.getByText(/accès refusé/i)).toBeInTheDocument()
    expect(openSpy).not.toHaveBeenCalled()
  })

  it('redemander le lien après échec : second appel possible', async () => {
    let calls = 0
    server.use(
      http.get('*/v2/trips/*/mission-order-url', () => {
        calls += 1
        if (calls === 1) {
          return HttpResponse.json(
            { message: 'Lien expiré' },
            { status: 410 }
          )
        }
        return HttpResponse.json({
          url: 'https://storage.example.com/signed/new.pdf',
          expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
        })
      })
    )

    render(<MissionOrderButton tripId={TRIP_ID} />)

    await userEvent.click(
      screen.getByRole('button', { name: /télécharger/i })
    )
    await screen.findByRole('alert')

    await userEvent.click(
      screen.getByRole('button', { name: /redemander le lien/i })
    )

    await waitFor(() => {
      expect(openSpy).toHaveBeenCalledWith(
        'https://storage.example.com/signed/new.pdf',
        '_blank',
        'noopener,noreferrer'
      )
    })
    expect(calls).toBe(2)
  })
})