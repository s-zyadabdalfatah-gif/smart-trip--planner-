import { useMemo, useState } from 'react'
import { useTrip } from '../context/TripProvider'
import { getDayTotals, formatDuration, formatMoney } from '../utils/helpers'
import ActivityCard from './ActivityCard'
import InlineEditor from './InlineEditor'
import { FixedSizeList } from 'react-window'

export default function DayColumn({ day, activities, allActivities, currency, dayOptions, onAdd, onEdit, onDelete, onDrop, onMove, onReorder }) {
  const { mutate } = useTrip()
  const [editing, setEditing] = useState(false)
  const totals = useMemo(() => getDayTotals(day, allActivities), [day, allActivities])
  const onDragStart = (event, activity) => { event.dataTransfer.setData('text/plain', activity.id); event.dataTransfer.effectAllowed = 'move' }
  const renderCard = ({ index, style }) => {
    const activity = activities[index]
    return <div style={style} className="pr-1"><ActivityCard activity={activity} currency={currency} dayOptions={dayOptions} onEdit={onEdit} onDelete={onDelete} onDragStart={onDragStart} onMove={onMove} onDropCard={onReorder} /></div>
  }
  return <section role="region" aria-label={day.title} className="card min-w-0 p-4" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); onDrop(event.dataTransfer.getData('text/plain'), day.id) }}>
    <div className="mb-4 flex items-start justify-between gap-2">
      <div className="min-w-0 flex-1">{editing
        ? <InlineEditor value={day.title} onSave={(title) => { mutate({ type: 'RENAME_DAY', id: day.id, title }); setEditing(false) }} onCancel={() => setEditing(false)} />
        : <><h2 className="font-bold">{day.title}</h2><p className="mt-1 text-xs text-slate-500">{formatDuration(totals.duration)} · {formatMoney(totals.cost, currency)} · {totals.count} activities</p></>}
      </div>
      <div className="flex gap-2"><button className="text-sm text-indigo-600" onClick={() => setEditing(!editing)}>Rename</button><button className="text-sm text-red-600" onClick={() => mutate({ type: 'ARCHIVE_DAY', id: day.id })}>Archive</button></div>
    </div>
    {totals.duration > 720 && <p role="status" aria-live="polite" className="mb-3 rounded-lg bg-amber-100 p-2 text-sm font-semibold text-amber-900">⚠ Overpacked Day — more than 12 hours</p>}
    {activities.length > 30
      ? <FixedSizeList height={480} width="100%" itemCount={activities.length} itemSize={150} itemKey={(index) => activities[index].id}>{renderCard}</FixedSizeList>
      : activities.map((activity) => <ActivityCard key={activity.id} activity={activity} currency={currency} dayOptions={dayOptions} onEdit={onEdit} onDelete={onDelete} onDragStart={onDragStart} onMove={onMove} onDropCard={onReorder} />)}
    {activities.length === 0 && <p className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">No activities yet. Add one or drop it here.</p>}
    <button className="btn btn-primary mt-2 w-full" onClick={onAdd}>+ Add activity</button>
  </section>
}
