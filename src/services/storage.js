const STORAGE_KEY = 'smart-trip-planner-v1'

export async function loadTrip() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export async function saveTrip(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export async function clearTrip() {
  localStorage.removeItem(STORAGE_KEY)
}
