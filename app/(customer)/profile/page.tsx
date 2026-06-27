'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { getOrderIds } from '@/lib/history'
import { formatSGD } from '@/lib/format'
import type { Order } from '@/lib/types'

const statusLabel: Record<string, { text: string; cls: string }> = {
  placed: { text: 'Placed', cls: 'bg-amber-50 text-queue-amber' },
  accepted: { text: 'Accepted', cls: 'bg-amber-50 text-queue-amber' },
  preparing: { text: 'Preparing', cls: 'bg-blue-50 text-blue-600' },
  ready: { text: 'Ready', cls: 'bg-green-50 text-queue-green' },
  collected: { text: 'Collected', cls: 'bg-gray-100 text-gray-500' },
  cancelled: { text: 'Cancelled', cls: 'bg-red-50 text-queue-red' },
}

export default function ProfilePage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const ids = getOrderIds()
    if (ids.length === 0) {
      setLoading(false)
      return
    }
    Promise.all(
      ids.map((id) =>
        fetch(`/api/orders/${id}`)
          .then((r) => (r.ok ? r.json() : null))
          .catch(() => null)
      )
    ).then((results) => {
      setOrders(results.filter(Boolean) as Order[])
      setLoading(false)
    })
  }, [])

  return (
    <>
      <Header title="Your orders" />
      <div className="px-4 py-4">
        {loading ? (
          <p className="py-12 text-center text-sm text-gray-400">Loading…</p>
        ) : orders.length === 0 ? (
          <div className="py-16 text-center">
            <div className="text-5xl">🧾</div>
            <p className="mt-4 font-semibold text-gray-700">No orders yet</p>
            <p className="mt-1 text-sm text-gray-500">
              Your past orders will show up here.
            </p>
            <Link
              href="/"
              className="mt-4 inline-block rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white"
            >
              Browse hawker centres
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => {
              const badge = statusLabel[order.status] ?? statusLabel.placed
              return (
                <Link
                  key={order.id}
                  href={`/order/${order.id}`}
                  className="block rounded-2xl bg-surface p-4 shadow-sm ring-1 ring-orange-100 transition hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-gray-900">
                      Queue #{order.queue_number}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${badge.cls}`}
                    >
                      {badge.text}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
                    <span>
                      {new Date(order.created_at).toLocaleDateString('en-SG', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                    <span className="tabular font-semibold text-gray-700">
                      {formatSGD(order.total_amount)}
                    </span>
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
