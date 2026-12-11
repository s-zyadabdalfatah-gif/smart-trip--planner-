import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import Toolbar from './components/Toolbar'
import ItineraryBoard from './components/ItineraryBoard'
import ErrorBoundary from './components/ErrorBoundary'
import Toast from './components/Toast'
import { useTrip } from './context/TripProvider'
import { setMockError } from './mocks/handlers'

const ActivityDetailModal = lazy(() => import('./components/ActivityDetailModal'))
const ConflictModal = lazy(() => import('./components/ConflictModal'))

export default function App() {
  const { state, dispatch, mutate, sync } = useTrip()
  const params = new URLSearchParams(window.location.search)
  const [query, setQuery] = useState(params.get('q') || '')
  const [selectedTag, setSelectedTag] = useState(params.get('tag') || '')
  const [theme, setTheme] = useState('light')
  const [modal, setModal] = useState(null)
  const [conflict, setConflict] = useState(null)
  const [seedMessage, setSeedMessage] = useState('')

  useEffect(() => {
    const next = new URLSearchParams()
    if (query) next.set('q', query)
    if (selectedTag) next.set('tag', selectedTag)
    const suffix = next.toString()
    window.history.replaceState({}, '', suffix ? `?${suffix}` : window.location.pathname)
  }, [query, selectedTag])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    return () => document.documentElement.classList.remove('dark')
  }, [theme])

  useEffect(() => {
    const conflictHandler = (event) => setConflict(event.detail)
    window.addEventListener('trip-conflict', conflictHandler)
    return () => window.removeEventListener('trip-conflict', conflictHandler)
  }, [])

  const filteredCount = useMemo(() => state.activities.filter((activity) =>
    (!selectedTag || activity.category === selectedTag) &&
    `${activity.title} ${activity.notes || ''}`.toLowerCase().includes(query.toLowerCase()),
  ).length, [state.activities, selectedTag, query])

  const onKey = useCallback((event) => {
    const tag = document.activeElement?.tagName
    const typing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || document.activeElement?.isContentEditable
    const modifier = event.ctrlKey || event.metaKey
    if (!modifier || typing) return
    if (event.key.toLowerCase() === 'z') { event.preventDefault(); dispatch({ type: 'UNDO' }) }
    if (event.key.toLowerCase() === 'y') { event.preventDefault(); dispatch({ type: 'REDO' }) }
    if (event.key.toLowerCase() === 'n') {
      event.preventDefault()
      const firstDay = state.days.find((day) => !day.archived)
      if (firstDay) setModal({ dayId: firstDay.id })
    }
  }, [dispatch, state.days])

  useEffect(() => {
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onKey])

  const saveActivity = (activity) => {
    if (modal.activity) mutate({ type: 'UPDATE_ACTIVITY', id: modal.activity.id, patch: activity })
    else mutate({ type: 'ADD_ACTIVITY', activity })
    setModal(null)
  }

  const loadSeedData = async () => {
    try {
      const response = await fetch('/seed-data.json')
      if (!response.ok) throw new Error('Seed file not found. Run npm run seed first.')
      const data = await response.json()
      dispatch({ type: 'HYDRATE', payload: data })
      setSeedMessage(`Loaded ${data.activities.length} sample activities.`)
    } catch (error) {
      setSeedMessage(error.message)
    }
  }

  const useServerVersion = () => {
    if (conflict?.serverState) dispatch({ type: 'HYDRATE', payload: conflict.serverState })
    setConflict(null)
  }

  if (!state.hydrated) return <main className="mx-auto max-w-7xl p-6"><div className="h-24 animate-pulse rounded-xl bg-slate-200" /><div className="mt-6 grid grid-cols-2 gap-4"><div className="h-80 animate-pulse rounded-xl bg-slate-200" /><div className="h-80 animate-pulse rounded-xl bg-slate-200" /></div><p className="mt-4">Loading your saved trip…</p></main>

  return <ErrorBoundary><main className="mx-auto min-h-screen max-w-7xl px-4 py-8 md:px-8">
    <Header />
    <section className="card mb-5 flex flex-wrap items-center gap-3 p-3">
      <button className="btn btn-muted" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? 'Light theme' : 'Dark theme'}</button>
      <button className="btn btn-muted" onClick={() => dispatch({ type: 'UNDO' })} disabled={!state.history.length}>Undo</button>
      <button className="btn btn-muted" onClick={() => dispatch({ type: 'REDO' })} disabled={!state.future.length}>Redo</button>
      <button className="btn btn-muted" onClick={loadSeedData}>Load 520 test activities</button>
      <button className="btn btn-primary" onClick={sync}>Sync now</button>
      <label className="ml-auto text-sm">Test server response <select className="field mt-1" defaultValue="none" onChange={(event) => setMockError(event.target.value)}><option value="none">Normal</option><option value="500">Next request: HTTP 500</option><option value="409">Next request: HTTP 409</option></select></label>
      {seedMessage && <span role="status" className="text-sm text-slate-600">{seedMessage}</span>}
    </section>
    <Toolbar query={query} setQuery={setQuery} selectedTag={selectedTag} setSelectedTag={setSelectedTag} budget={state.trip.budget} setBudget={(value) => dispatch({ type: 'SET_TRIP', patch: { budget: value } })} theme={theme} setTheme={setTheme} count={filteredCount} />
    <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-500"><span>Shortcuts: Ctrl/Cmd + Z Undo</span><span>· Ctrl/Cmd + Y Redo</span><span>· Ctrl/Cmd + N Add activity</span><span>· {state.activities.length} total activities</span><span>· {state.pending.length} queued changes</span></div>
    <ItineraryBoard query={query} selectedTag={selectedTag} onAdd={(dayId) => setModal({ dayId })} onEdit={(activity) => setModal({ dayId: activity.dayId, activity })} />
    {modal && <Suspense fallback={<div className="fixed inset-0 z-50 grid place-items-center bg-black/40 text-white">Loading editor…</div>}><ActivityDetailModal activity={modal.activity} dayId={modal.dayId} days={state.days} onSave={saveActivity} onClose={() => setModal(null)} /></Suspense>}
    {conflict && <Suspense fallback={null}><ConflictModal localState={conflict.localState} serverState={conflict.serverState?.serverState} onKeep={() => { setConflict(null); sync() }} onServer={useServerVersion} /></Suspense>}
    <Toast />
  </main></ErrorBoundary>
}
