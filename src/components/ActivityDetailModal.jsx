import { useEffect, useRef, useState } from 'react'
import { validateActivity } from '../utils/validators'

const empty = { title: '', notes: '', duration: 60, cost: 0, category: 'Sightseeing' }

export default function ActivityDetailModal({ activity, dayId, days, onSave, onClose }) {
  const [form, setForm] = useState(activity || { ...empty, dayId })
  const [errors, setErrors] = useState({})
  const dialogRef = useRef(null)
  useEffect(() => {
    const dialog = dialogRef.current
    const focusable = () => [...dialog.querySelectorAll('button, input, textarea, select')].filter((el) => !el.disabled)
    focusable()[0]?.focus()
    const handler = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab') {
        const items = focusable()
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    dialog.addEventListener('keydown', handler)
    return () => dialog.removeEventListener('keydown', handler)
  }, [onClose])
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  const submit = (event) => {
    event.preventDefault()
    const nextErrors = validateActivity(form)
    setErrors(nextErrors)
    if (!Object.keys(nextErrors).length) onSave({ ...form, duration: Number(form.duration), cost: Number(form.cost), dayId: form.dayId || dayId })
  }
  return <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/60 p-4">
    <form ref={dialogRef} onSubmit={submit} role="dialog" aria-modal="true" aria-labelledby="activity-title" className="card max-h-[90vh] w-full max-w-lg overflow-auto p-6">
      <div className="mb-4 flex justify-between"><h2 id="activity-title" className="text-xl font-bold">{activity ? 'Edit activity' : 'Add activity'}</h2><button type="button" onClick={onClose} aria-label="Close dialog">✕</button></div>
      <label className="mb-3 block text-sm">Title<input required className="field mt-1" name="title" value={form.title} onChange={update} aria-invalid={Boolean(errors.title)} />{errors.title && <small className="text-red-600">{errors.title}</small>}</label>
      <label className="mb-3 block text-sm">Notes / Description<textarea className="field mt-1" rows="3" name="notes" value={form.notes} onChange={update} /></label>
      <div className="grid grid-cols-2 gap-3">
        <label className="text-sm">Duration (minutes)<input className="field mt-1" type="number" min="0" name="duration" value={form.duration} onChange={update} />{errors.duration && <small className="text-red-600">{errors.duration}</small>}</label>
        <label className="text-sm">Estimated cost<input className="field mt-1" type="number" min="0" step="0.01" name="cost" value={form.cost} onChange={update} />{errors.cost && <small className="text-red-600">{errors.cost}</small>}</label>
      </div>
      <label className="my-3 block text-sm">Category<select className="field mt-1" name="category" value={form.category} onChange={update}>{['Transit','Food','Sightseeing','Hotel','Shopping','Other'].map((item) => <option key={item}>{item}</option>)}</select></label>
      <label className="mb-4 block text-sm">Day<select className="field mt-1" name="dayId" value={form.dayId || dayId} onChange={update}>{days.filter((day) => !day.archived).map((day) => <option key={day.id} value={day.id}>{day.title}</option>)}</select></label>
      <div className="flex justify-end gap-2"><button type="button" className="btn btn-muted" onClick={onClose}>Cancel</button><button className="btn btn-primary">Save activity</button></div>
    </form>
  </div>
}
