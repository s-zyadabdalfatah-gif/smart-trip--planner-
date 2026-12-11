import { useEffect, useRef } from 'react'

export default function ConfirmDialog({ message, onConfirm, onCancel }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.querySelector('button')?.focus()
    const handler = (event) => {
      if (event.key === 'Escape') onCancel()
      if (event.key === 'Tab') {
        const buttons = [...dialog.querySelectorAll('button')]
        if (event.shiftKey && document.activeElement === buttons[0]) { event.preventDefault(); buttons.at(-1).focus() }
        else if (!event.shiftKey && document.activeElement === buttons.at(-1)) { event.preventDefault(); buttons[0].focus() }
      }
    }
    dialog.addEventListener('keydown', handler)
    return () => dialog.removeEventListener('keydown', handler)
  }, [onCancel])
  return <div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/50 p-4">
    <section ref={ref} role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="card w-full max-w-sm p-6">
      <h2 id="confirm-title" className="text-lg font-bold">Please confirm</h2><p className="my-4">{message}</p>
      <div className="flex justify-end gap-2"><button className="btn btn-muted" onClick={onCancel}>Cancel</button><button className="btn btn-primary" onClick={onConfirm}>Confirm</button></div>
    </section>
  </div>
}
