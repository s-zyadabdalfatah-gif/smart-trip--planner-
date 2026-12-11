import { http, HttpResponse, delay } from 'msw'

let forceError = 'none'
let serverSnapshot = null

export function setMockError(value) {
  forceError = value
}

export const handlers = [
  http.post('/api/trip', async ({ request }) => {
    const payload = await request.json()
    await delay(500)
    if (forceError === '500') {
      forceError = 'none'
      return HttpResponse.json({ message: 'Simulated server error' }, { status: 500 })
    }
    if (forceError === '409') {
      forceError = 'none'
      return HttpResponse.json({
        version: 2,
        message: 'Server version changed',
        serverState: serverSnapshot || {
          trip: { name: 'Server Trip', budget: 4000, currency: 'L.E.' },
          days: [],
          activities: [],
        },
      }, { status: 409 })
    }
    serverSnapshot = payload
    return HttpResponse.json({ ok: true, version: payload.version || 1 })
  }),
]
