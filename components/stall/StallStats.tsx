import type { Order } from '@/lib/types'
import { formatSGD } from '@/lib/format'

export function StallStats({ orders }: { orders: Order[] }) {
  const active = orders.filter((o) =>
    ['placed', 'accepted', 'preparing'].includes(o.status)
  ).length
  const completed = orders.filter((o) => o.status === 'collected').length
  const revenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total_amount, 0)

  const cards = [
    { label: 'In queue', value: String(active), accent: 'text-primary' },
    { label: 'Completed', value: String(completed), accent: 'text-queue-green' },
    { label: 'Orders today', value: String(orders.length), accent: 'text-gray-900' },
    { label: 'Revenue', value: formatSGD(revenue), accent: 'text-gray-900' },
  ]

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {cards.map((c) => (
        <div
          key={c.label}
          className="rounded-2xl bg-surface p-4 shadow-sm ring-1 ring-gray-100"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
            {c.label}
          </p>
          <p className={`tabular mt-1 text-2xl font-extrabold ${c.accent}`}>
            {c.value}
          </p>
        </div>
      ))}
    </div>
  )
}
