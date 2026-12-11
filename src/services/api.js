export async function saveMutation(payload) {
  const response = await fetch('/api/trip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.message || `Sync failed (${response.status})`)
    error.status = response.status
    error.serverVersion = data
    throw error
  }
  return data
}
