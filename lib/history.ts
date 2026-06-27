'use client'

const KEY = 'hawkerhub_order_ids'

// Track placed order ids on the device so the Orders tab works without a
// signed-in account. Newest first, capped to a sensible length.
export function rememberOrder(id: string) {
  if (typeof window === 'undefined') return
  try {
    const existing = getOrderIds().filter((x) => x !== id)
    const next = [id, ...existing].slice(0, 30)
    window.localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // ignore storage failures
  }
}

export function getOrderIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}
