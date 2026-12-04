import { describe, it, expect, vi } from 'vitest'
import { http, HttpResponse } from 'msw'
import { server } from './server'
import { request, setToken, getToken } from '../api'

describe('API Client - Gestion des erreurs', () => {
  it("efface le token et dispatch l'événement sur 401", async () => {
    setToken('fake-token')
    expect(getToken()).toBe('fake-token')

    const dispatchSpy = vi.spyOn(window, 'dispatchEvent')
    server.use(
      http.get('*/protected', () => new HttpResponse(null, { status: 401 }))
    )

    try {
      await request('/protected')
    } catch (err) {
      expect(err.status).toBe(401)
    }

    expect(getToken()).toBe('')
    expect(dispatchSpy).toHaveBeenCalledWith(expect.any(Event))
  })

  it('expose le header Retry-After sur une erreur 429', async () => {
    server.use(
      http.get('*/quota', () => {
        return new HttpResponse(null, {
          status: 429,
          headers: { 'Retry-After': '60' }
        })
      })
    )

    try {
      await request('/quota')
    } catch (err) {
      expect(err.status).toBe(429)
      expect(err.retryAfter).toBe('60')
    }
  })
})