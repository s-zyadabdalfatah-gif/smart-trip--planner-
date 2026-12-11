import { useTrip } from '../context/TripProvider'
import { formatMoney } from '../utils/helpers'

export default function Header() {
  const { state, dispatch } = useTrip()
  const total = state.activities.reduce((sum, item) => sum + Number(item.cost || 0), 0)
  return <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
    <div><p className="text-sm font-semibold uppercase tracking-widest text-indigo-600">Travel workspace</p><h1 className="text-3xl font-black tracking-tight">Smart Trip Planner</h1><p className="mt-1 text-slate-500 dark:text-slate-300">Plan every day. Keep every cost in view.</p></div>
    <div className="card flex flex-wrap items-center gap-4 p-4">
      <div><p className="text-xs text-slate-500">Trip spend</p><strong>{formatMoney(total, state.trip.currency)}</strong></div>
      <div><p className="text-xs text-slate-500">Budget</p><strong>{formatMoney(state.trip.budget, state.trip.currency)}</strong></div>
      <label className="text-sm">Currency <select className="field mt-1" value={state.trip.currency} onChange={e => dispatch({ type: 'SET_TRIP', patch: { currency: e.target.value } })}><option>L.E.</option><option>USD</option><option>EUR</option></select></label>
    </div>
  </header>
}
