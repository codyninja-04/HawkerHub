import Link from 'next/link'
import type { Stall } from '@/lib/types'
import { QueueBadge } from './QueueBadge'

const cuisineLabel: Record<string, string> = {
  chinese: 'Chinese',
  indian: 'Indian',
  malay: 'Malay',
  western: 'Western',
  drinks: 'Drinks',
  dessert: 'Dessert',
}

export function StallCard({ stall }: { stall: Stall }) {
  return (
    <Link
      href={`/stall/${stall.id}`}
      className="group flex items-stretch gap-3 overflow-hidden rounded-2xl bg-surface p-3 shadow-sm ring-1 ring-orange-100 transition hover:shadow-md"
    >
      <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-orange-50 text-3xl">
        {stall.photo_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={stall.photo_url}
            alt={stall.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <span>🍲</span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-base font-bold text-gray-900">
              {stall.name}
            </h3>
          </div>
          <p className="mt-0.5 flex items-center gap-2 text-xs text-gray-500">
            {stall.unit_number && <span className="font-semibold">{stall.unit_number}</span>}
            {stall.cuisine_type && (
              <span className="rounded-full bg-orange-50 px-2 py-0.5 font-semibold text-primary">
                {cuisineLabel[stall.cuisine_type] ?? stall.cuisine_type}
              </span>
            )}
          </p>
        </div>

        <div className="mt-2 flex items-center justify-between">
          <QueueBadge
            stallId={stall.id}
            initialWait={stall.estimated_wait_minutes}
            isOpen={stall.is_open && stall.is_accepting_orders}
          />
          <span className="text-xs font-semibold text-primary opacity-0 transition group-hover:opacity-100">
            Order →
          </span>
        </div>
      </div>
    </Link>
  )
}
