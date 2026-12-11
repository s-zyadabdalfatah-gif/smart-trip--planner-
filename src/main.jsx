import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { TripProvider } from './context/TripProvider'
import './index.css'

async function prepareApp() {
  if (import.meta.env.DEV) {
    const { worker } = await import('./mocks/browser')
    await worker.start({ onUnhandledRequest: 'bypass' })
  }
}

prepareApp().then(() => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <TripProvider>
        <App />
      </TripProvider>
    </React.StrictMode>,
  )
})
