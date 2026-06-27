'use client'

import { useEffect } from 'react'

// Registers the push service worker once on the client. Kept separate so the
// customer layout can stay a server component.
export function ServiceWorkerRegister() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Registration failures are non-fatal; push simply stays off.
      })
    }
  }, [])

  return null
}
