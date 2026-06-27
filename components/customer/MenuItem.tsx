'use client'

import { useState } from 'react'
import type { MenuItem as MenuItemType, Stall } from '@/lib/types'
import { useCart } from '@/lib/cart'
import { formatSGD } from '@/lib/format'

export function MenuItem({
  item,
  stall,
}: {
  item: MenuItemType
  stall: Stall
}) {
  const { addItem } = useCart()
  const [sheetOpen, setSheetOpen] = useState(false)
  const [choices, setChoices] = useState<Record<string, string>>({})
  const [added, setAdded] = useState(false)

  const hasCustomizations =
    Array.isArray(item.customizations) && item.customizations.length > 0
  const disabled = !item.is_available || !stall.is_accepting_orders

  function commit(customizations?: Record<string, string>) {
    addItem({
      stall_id: stall.id,
      stall_name: stall.name,
      menu_item_id: item.id,
      name: item.name,
      qty: 1,
      price: item.price,
      photo_url: item.photo_url,
      customizations,
    })
    setSheetOpen(false)
    setAdded(true)
    setTimeout(() => setAdded(false), 1200)
  }

  function handleAdd() {
    if (hasCustomizations) {
      // Default each group to its first option for a one-tap happy path.
      const defaults: Record<string, string> = {}
      item.customizations!.forEach((c) => {
        defaults[c.name] = c.options[0]
      })
      setChoices(defaults)
      setSheetOpen(true)
    } else {
      commit()
    }
  }

  return (
    <>
      <div
        className={`flex gap-3 rounded-2xl bg-surface p-3 ring-1 ring-orange-100 ${
          disabled ? 'opacity-60' : ''
        }`}
      >
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-orange-50 text-3xl">
          {item.photo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.photo_url} alt={item.name} className="h-full w-full object-cover" />
          ) : (
            <span>🍽️</span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-baseline gap-2">
            <h4 className="font-bold text-gray-900">{item.name}</h4>
            {item.local_name && (
              <span className="text-sm text-gray-400">{item.local_name}</span>
            )}
          </div>
          {item.description && (
            <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">
              {item.description}
            </p>
          )}
          <div className="mt-auto flex items-center justify-between pt-2">
            <span className="tabular text-base font-semibold text-gray-900">
              {formatSGD(item.price)}
            </span>
            <button
              onClick={handleAdd}
              disabled={disabled}
              className="rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {!item.is_available ? 'Sold out' : added ? 'Added ✓' : 'Add'}
            </button>
          </div>
        </div>
      </div>

      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full max-w-2xl animate-slide-up rounded-t-3xl bg-surface p-5 pb-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-gray-200" />
            <h3 className="text-lg font-bold text-gray-900">{item.name}</h3>
            <p className="mb-4 text-sm text-gray-500">{formatSGD(item.price)}</p>

            <div className="space-y-4">
              {item.customizations!.map((group) => (
                <div key={group.name}>
                  <p className="mb-2 text-sm font-bold text-gray-800">
                    {group.name}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {group.options.map((opt) => {
                      const selected = choices[group.name] === opt
                      return (
                        <button
                          key={opt}
                          onClick={() =>
                            setChoices((c) => ({ ...c, [group.name]: opt }))
                          }
                          className={`rounded-full px-4 py-2 text-sm font-semibold ring-1 transition ${
                            selected
                              ? 'bg-primary text-white ring-primary'
                              : 'bg-surface text-gray-700 ring-gray-200'
                          }`}
                        >
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={() => commit(choices)}
              className="mt-6 w-full rounded-2xl bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-dark"
            >
              Add to cart · {formatSGD(item.price)}
            </button>
          </div>
        </div>
      )}
    </>
  )
}
