import { useMemo, useState } from 'react'
import { useTrip } from '../context/TripProvider'
import DayColumn from './DayColumn'
import ConfirmDialog from './ConfirmDialog'
import { formatMoney } from '../utils/helpers'

export default function ItineraryBoard({ query, selectedTag, onAdd, onEdit }) {
  const { state, mutate } = useTrip()
  const [deleting, setDeleting] = useState(null)
  const activeDays = state.days.filter((day) => !day.archived)
  const filtered = useMemo(() => state.activities.filter((activity) => {
    const text = `${activity.title} ${activity.notes || ''}`.toLowerCase()
    return text.includes(query.toLowerCase()) && (!selectedTag || activity.category === selectedTag)
  }), [state.activities, query, selectedTag])
  const deleteActivity = () => { mutate({ type: 'DELETE_ACTIVITY', id: deleting.id }); setDeleting(null) }
  const total = state.activities.reduce((sum, activity) => sum + Number(activity.cost || 0), 0)
  const moveActivity = (id, dayId) => { if (dayId) mutate({ type: 'MOVE_ACTIVITY', id, dayId }) }
  return <>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">Your itinerary</h2><p className="text-sm text-slate-500">Drag cards between days or use the keyboard-accessible move button.</p></div><div className="text-sm font-semibold">Total: {formatMoney(total, state.trip.currency)} / {formatMoney(state.trip.budget, state.trip.currency)}</div></div>
    {activeDays.length === 0 ? <div className="card p-8 text-center"><p>No active days. Add a day to start planning.</p></div> : null}
    <div className="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
      {activeDays.map((day) => <DayColumn key={day.id} day={day} activities={filtered.filter((activity) => activity.dayId === day.id)} allActivities={state.activities.filter((activity) => activity.dayId === day.id)} currency={state.trip.currency} dayOptions={activeDays} onAdd={() => onAdd(day.id)} onEdit={onEdit} onDelete={setDeleting} onMove={moveActivity} onDrop={(id, dayId) => moveActivity(id, dayId)} onReorder={(draggedId, targetId, dayId) => {
        if (draggedId === targetId) return
        const dayActivities = filtered.filter((activity) => activity.dayId === dayId)
        const targetIndex = dayActivities.findIndex((activity) => activity.id === targetId)
        if (dayActivities.some((activity) => activity.id === draggedId) && targetIndex >= 0) mutate({ type: 'REORDER_ACTIVITY', id: draggedId, dayId, index: targetIndex })
        else moveActivity(draggedId, dayId)
      }} />)}
      <button className="card min-h-40 border-dashed p-6 text-center font-semibold text-indigo-600" onClick={() => mutate({ type: 'ADD_DAY' })}>＋ Add another day</button>
    </div>
    {filtered.length === 0 && state.activities.length > 0 && <p className="mt-4 text-center text-sm text-slate-500">No activities match the current filters.</p>}
    {deleting && <ConfirmDialog message={`Delete "${deleting.title}"? This cannot be undone except with Undo.`} onCancel={() => setDeleting(null)} onConfirm={deleteActivity} />}
  </>
}
