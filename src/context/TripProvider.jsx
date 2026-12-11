import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import { initialState, tripReducer } from './tripReducer'
import { loadTrip, saveTrip } from '../services/storage'
import { saveMutation } from '../services/api'

const TripContext = createContext(null)
const snapshotOf = (state) => ({ trip: state.trip, days: state.days, activities: state.activities })

export function TripProvider({ children }) {
  const [state, dispatch] = useReducer(tripReducer, initialState)
  const stateRef = useRef(state)
  const lastSyncedRef = useRef(null)
  const mutationCounter = useRef(0)
  stateRef.current = state

  useEffect(() => {
    let active = true
    loadTrip().then((saved) => {
      if (!active) return
      if (saved) dispatch({ type: 'HYDRATE', payload: saved })
      else dispatch({ type: 'SET_HYDRATED' })
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (state.hydrated) saveTrip(state).catch(() => {
      window.dispatchEvent(new CustomEvent('trip-toast', { detail: 'Could not save data locally.' }))
    })
  }, [state])

  const sendSnapshot = useCallback(async (payload, rollbackSnapshot, mutationId) => {
    try {
      await saveMutation({ ...payload, version: 1 })
      if (mutationId) dispatch({ type: 'SET_PENDING', pending: stateRef.current.pending.filter((id) => id !== mutationId) })
      lastSyncedRef.current = payload
    } catch (error) {
      if (error.status === 500 && rollbackSnapshot) {
        dispatch({ type: 'ROLLBACK', snapshot: rollbackSnapshot, mutationId })
        window.dispatchEvent(new CustomEvent('trip-toast', { detail: 'Server error (500). The last change was rolled back.' }))
      } else if (error.status === 409) {
        window.dispatchEvent(new CustomEvent('trip-conflict', {
          detail: { localState: payload, serverState: error.serverVersion || null },
        }))
      } else {
        window.dispatchEvent(new CustomEvent('trip-toast', { detail: 'Sync failed. Your changes remain saved locally.' }))
      }
    }
  }, [])

  const mutate = useCallback((action) => {
    const before = snapshotOf(stateRef.current)
    const after = tripReducer(stateRef.current, action)
    const mutationId = `mutation-${++mutationCounter.current}`
    dispatch(action)
    if (!navigator.onLine) {
      dispatch({ type: 'SET_PENDING', pending: [...stateRef.current.pending, mutationId] })
      window.dispatchEvent(new CustomEvent('trip-toast', { detail: 'Offline: change saved locally and queued for sync.' }))
      return
    }
    sendSnapshot(snapshotOf(after), before, mutationId)
  }, [sendSnapshot])

  const sync = useCallback(async () => {
    const current = stateRef.current
    if (!current.hydrated || !navigator.onLine) return
    await sendSnapshot(snapshotOf(current), lastSyncedRef.current, null)
    if (stateRef.current.pending.length) dispatch({ type: 'CLEAR_PENDING' })
  }, [sendSnapshot])

  useEffect(() => {
    const online = () => sync()
    window.addEventListener('online', online)
    const timer = window.setInterval(() => { if (navigator.onLine) sync() }, 45000)
    return () => { window.removeEventListener('online', online); window.clearInterval(timer) }
  }, [sync])

  const value = useMemo(() => ({ state, dispatch, mutate, sync }), [state, mutate, sync])
  return <TripContext.Provider value={value}>{children}</TripContext.Provider>
}

export function useTrip() {
  const value = useContext(TripContext)
  if (!value) throw new Error('useTrip must be used inside TripProvider')
  return value
}
