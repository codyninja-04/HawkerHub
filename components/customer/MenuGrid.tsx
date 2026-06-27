'use client'

import { useMemo, useState } from 'react'
import type { MenuItem as MenuItemType, Stall } from '@/lib/types'
import { MenuItem } from './MenuItem'
import { CartDrawer } from './CartDrawer'

export function MenuGrid({
  items,
  stall,
}: {
  items: MenuItemType[]
  stall: Stall
}) {
  const categories = useMemo(() => {
    const map = new Map<string, MenuItemType[]>()
    for (const item of items) {
      const key = item.category ?? 'Menu'
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(item)
    }
    return Array.from(map.entries())
  }, [items])

  const [active, setActive] = useState(categories[0]?.[0] ?? 'Menu')

  if (items.length === 0) {
    return (
      <p className="px-4 py-12 text-center text-sm text-gray-400">
        This stall has not added any menu items yet.
      </p>
    )
  }

  return (
    <div className="pb-28">
      {categories.length > 1 && (
        <div className="no-scrollbar sticky top-14 z-20 -mx-4 flex gap-2 overflow-x-auto bg-background/90 px-4 py-2 backdrop-blur">
          {categories.map(([cat]) => (
            <button
              key={cat}
              onClick={() => {
                setActive(cat)
                document
                  .getElementById(`cat-${cat}`)
                  ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
                active === cat
                  ? 'bg-primary text-white'
                  : 'bg-orange-50 text-gray-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      <div className="space-y-6 px-4 pt-4">
        {categories.map(([cat, list]) => (
          <section key={cat} id={`cat-${cat}`} className="scroll-mt-28">
            <h3 className="mb-3 text-sm font-extrabold uppercase tracking-wide text-gray-400">
              {cat}
            </h3>
            <div className="space-y-3">
              {list.map((item) => (
                <MenuItem key={item.id} item={item} stall={stall} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <CartDrawer stall={stall} />
    </div>
  )
}
