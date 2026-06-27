'use client'

import { useEffect, useState } from 'react'
import type { MenuItem } from '@/lib/types'
import { formatSGD } from '@/lib/format'

// Stall owner menu editor. Availability and sold-out toggles update instantly
// on the tablet. Persisting edits to Supabase is the next step once the owner
// auth session is wired in.
export function MenuManager({ stallId }: { stallId: string }) {
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [adding, setAdding] = useState(false)
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')

  useEffect(() => {
    fetch(`/api/stalls/${stallId}/menu`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: MenuItem[]) => {
        setItems(data)
        setLoading(false)
      })
      .catch(() => setLoading(false))
  }, [stallId])

  function toggle(id: string) {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, is_available: !i.is_available } : i
      )
    )
  }

  function addItem(e: React.FormEvent) {
    e.preventDefault()
    const value = parseFloat(price)
    if (!name.trim() || Number.isNaN(value)) return
    const item: MenuItem = {
      id: `local-${Date.now()}`,
      stall_id: stallId,
      name: name.trim(),
      local_name: null,
      description: null,
      price: value,
      photo_url: null,
      category: 'Mains',
      is_available: true,
      prep_minutes: 8,
      customizations: null,
      sort_order: items.length,
    }
    setItems((prev) => [...prev, item])
    setName('')
    setPrice('')
    setAdding(false)
  }

  if (loading) {
    return <p className="py-12 text-center text-gray-400">Loading menu…</p>
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {items.length} items · {items.filter((i) => i.is_available).length}{' '}
          available
        </p>
        <button
          onClick={() => setAdding((a) => !a)}
          className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-white"
        >
          {adding ? 'Cancel' : '+ Add item'}
        </button>
      </div>

      {adding && (
        <form
          onSubmit={addItem}
          className="flex flex-col gap-3 rounded-2xl bg-surface p-4 ring-1 ring-gray-100 sm:flex-row"
        >
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Item name"
            className="flex-1 rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary"
          />
          <input
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="Price"
            inputMode="decimal"
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm outline-none focus:border-primary sm:w-28"
          />
          <button
            type="submit"
            className="rounded-xl bg-primary px-5 py-2 text-sm font-bold text-white"
          >
            Save
          </button>
        </form>
      )}

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between rounded-2xl bg-surface p-4 ring-1 ring-gray-100"
          >
            <div>
              <p className="font-bold text-gray-900">
                {item.name}
                {item.local_name && (
                  <span className="ml-2 text-sm font-normal text-gray-400">
                    {item.local_name}
                  </span>
                )}
              </p>
              <p className="tabular text-sm text-gray-500">
                {formatSGD(item.price)} · {item.category ?? 'Menu'}
              </p>
            </div>
            <button
              onClick={() => toggle(item.id)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                item.is_available
                  ? 'bg-green-50 text-queue-green'
                  : 'bg-gray-100 text-gray-500'
              }`}
            >
              {item.is_available ? 'Available' : 'Sold out'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
