import { memo } from 'react'
import { formatDuration, formatMoney } from '../utils/helpers'

function ActivityCard({ activity, currency, dayOptions, onEdit, onDelete, onDragStart, onMove, onDropCard }) {
  const currentIndex = dayOptions.findIndex((day) => day.id === activity.dayId)
  return <article
    draggable
    tabIndex="0"
    aria-label={`${activity.title}. Press the Move to next day button to move this activity.`}
    onDragStart={(event) => onDragStart(event, activity)}
    onDragOver={(event) => event.preventDefault()}
    onDrop={(event) => { event.preventDefault(); event.stopPropagation(); onDropCard(event.dataTransfer.getData('text/plain'), activity.id, activity.dayId) }}
    className="mb-3 cursor-grab rounded-xl border border-slate-200 bg-white p-4 shadow-sm active:cursor-grabbing dark:border-slate-700 dark:bg-slate-900"
  >
    <div className="flex items-start justify-between gap-3">
      <div><h3 className="font-bold">{activity.title}</h3><p className="mt-1 text-sm text-slate-500">{activity.notes || 'No description added.'}</p></div>
      <span className="rounded-full bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700">{activity.category}</span>
    </div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm"><span>◷ {formatDuration(Number(activity.duration))}</span><strong>{formatMoney(Number(activity.cost), currency)}</strong></div>
    <div className="mt-3 flex flex-wrap gap-2">
      <button className="btn btn-muted text-sm" onClick={() => onEdit(activity)}>Details / Edit</button>
      <button className="btn btn-muted text-sm" onClick={() => onMove(activity.id, dayOptions[(currentIndex + 1) % dayOptions.length]?.id)} disabled={dayOptions.length < 2}>Move to next day</button>
      <button className="btn btn-muted text-sm" onClick={() => onDelete(activity)}>Delete</button>
    </div>
  </article>
}
export default memo(ActivityCard)
