'use client'

import { useCallback, useEffect, useState } from 'react'
import type { CartItem } from './types'

const STORAGE_KEY = 'hawkerhub_cart'
const CART_EVENT = 'hawkerhub:cart-changed'

function read(): CartItem[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    return []
  }
}

function write(items: CartItem[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  window.dispatchEvent(new Event(CART_EVENT))
}

// Persistent cart backed by localStorage. The cart survives navigation and
// page reloads, and a custom event keeps every mounted component in sync.
export function useCart() {
  const [items, setItems] = useState<CartItem[]>([])

  useEffect(() => {
    setItems(read())
    const sync = () => setItems(read())
    window.addEventListener(CART_EVENT, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(CART_EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const addItem = useCallback((item: CartItem) => {
    const current = read()
    // Only one stall per cart — clear it if the customer switches stalls.
    const sameStall = current.length === 0 || current[0].stall_id === item.stall_id
    const base = sameStall ? current : []

    const matchIndex = base.findIndex(
      (i) =>
        i.menu_item_id === item.menu_item_id &&
        JSON.stringify(i.customizations ?? {}) ===
          JSON.stringify(item.customizations ?? {})
    )

    let next: CartItem[]
    if (matchIndex >= 0) {
      next = base.map((i, idx) =>
        idx === matchIndex ? { ...i, qty: i.qty + item.qty } : i
      )
    } else {
      next = [...base, item]
    }
    write(next)
  }, [])

  const setQty = useCallback((index: number, qty: number) => {
    const current = read()
    const next =
      qty <= 0
        ? current.filter((_, i) => i !== index)
        : current.map((i, idx) => (idx === index ? { ...i, qty } : i))
    write(next)
  }, [])

  const clear = useCallback(() => write([]), [])

  const total = items.reduce((sum, i) => sum + i.price * i.qty, 0)
  const count = items.reduce((sum, i) => sum + i.qty, 0)

  return { items, addItem, setQty, clear, total, count }
}
