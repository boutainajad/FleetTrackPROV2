import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { server } from './server'

function Hello() {
  return <h1>Hello FleetTrack</h1>
}

describe('smoke test', () => {
  it('React Testing Library fonctionne', () => {
    render(<Hello />)
    expect(
      screen.getByRole('heading', { name: /hello fleettrack/i })
    ).toBeInTheDocument()
  })

  it('MSW intercepte le fetch', async () => {
    server.use(
      http.get('http://localhost:3000/api/ping', () => {
        return HttpResponse.json({ ok: true })
      })
    )

    const response = await fetch('http://localhost:3000/api/ping')
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({ ok: true })
  })
})