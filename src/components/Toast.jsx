import { useEffect, useState } from 'react'

export default function Toast() {
  const [message, setMessage] = useState('')
  useEffect(() => {
    const show = (event) => {
      setMessage(event.detail)
      window.setTimeout(() => setMessage(''), 3500)
    }
    window.addEventListener('trip-toast', show)
    return () => window.removeEventListener('trip-toast', show)
  }, [])
  return message ? <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-50 rounded-xl bg-slate-900 px-5 py-3 text-white shadow-xl">{message}</div> : null
}
