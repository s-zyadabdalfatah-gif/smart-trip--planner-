import { useState } from 'react'

export default function InlineEditor({ value, onSave, onCancel }) {
  const [text, setText] = useState(value)
  return <form className="flex gap-2" onSubmit={e => { e.preventDefault(); onSave(text.trim() || value) }}>
    <input autoFocus className="field" value={text} onChange={e => setText(e.target.value)} aria-label="Day name" />
    <button className="btn btn-primary" type="submit">Save</button>
    <button className="btn btn-muted" type="button" onClick={onCancel}>Cancel</button>
  </form>
}
