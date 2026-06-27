'use client'

import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import type { Order, OrderStatus, Stall } from '@/lib/types'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/config'
import { formatSGD } from '@/lib/format'

const steps: { key: OrderStatus; label: string }[] = [
  { key: 'placed', label: 'Order placed' },
  { key: 'preparing', label: 'Being prepared' },
  { key: 'ready', label: 'Ready for collection' },
]

// Map raw status to a step index. 'accepted' shares the "placed" column,
// 'collected' counts as fully done.
function stepIndex(status: OrderStatus): number {
  switch (status) {
    case 'placed':
    case 'accepted':
      return 0
    case 'preparing':
      return 1
    case 'ready':
    case 'collected':
      return 2
    default:
      return 0
  }
}

export function OrderTracker({
  order,
  stall,
}: {
  order: Order
  stall: Stall | null
}) {
  const [status, setStatus] = useState<OrderStatus>(order.status)
  const [showReadyAlert, setShowReadyAlert] = useState(order.status === 'ready')

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    const supabase = createClient()
    const channel = supabase
      .channel(`order:${order.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${order.id}`,
        },
        (payload) => {
          const next = (payload.new as Order).status
          setStatus(next)
          if (next === 'ready') setShowReadyAlert(true)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [order.id])

  useEffect(() => {
    if (status !== 'ready') return
    if ('vibrate' in navigator) navigator.vibrate([200, 100, 200])
    confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } })
  }, [status])

  const current = stepIndex(status)
  const isReady = status === 'ready'
  const isCancelled = status === 'cancelled'

  return (
    <div
      className={`min-h-[calc(100vh-3.5rem)] px-4 py-6 transition-colors ${
        isReady ? 'animate-flash-green' : ''
      }`}
    >
      {isCancelled ? (
        <div className="mx-auto mt-16 max-w-md text-center">
          <div className="text-5xl">😔</div>
          <h2 className="mt-4 text-2xl font-extrabold text-gray-900">
            Order cancelled
          </h2>
          <p className="mt-2 text-gray-500">
            This order was cancelled. Any payment will be refunded.
          </p>
        </div>
      ) : (
        <div className="mx-auto max-w-md">
          {isReady && showReadyAlert && (
            <div className="mb-6 rounded-3xl bg-queue-green p-6 text-center text-white shadow-lg">
              <p className="text-sm font-bold uppercase tracking-widest opacity-90">
                Your order is ready
              </p>
              <p className="mt-1 text-2xl font-extrabold">
                Collect at {stall?.unit_number ?? 'the stall'}
              </p>
            </div>
          )}

          <div className="rounded-3xl bg-surface p-6 text-center shadow-sm ring-1 ring-orange-100">
            <p className="text-sm font-semibold text-gray-500">
              {stall?.name ?? 'Your order'}
            </p>
            <p className="mt-1 text-xs font-medium uppercase tracking-widest text-gray-400">
              Queue number
            </p>
            <p
              className={`tabular leading-none ${
                isReady ? 'text-queue-green' : 'text-primary'
              }`}
              style={{ fontSize: '72px', fontWeight: 900 }}
            >
              {order.queue_number}
            </p>
            {order.estimated_ready_at && !isReady && (
              <p className="mt-2 text-sm text-gray-500">
                Estimated ready by{' '}
                <span className="font-bold text-gray-800">
                  {new Date(order.estimated_ready_at).toLocaleTimeString('en-SG', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </p>
            )}
          </div>

          {/* Stepper */}
          <div className="mt-8 space-y-1">
            {steps.map((step, idx) => {
              const done = idx < current
              const activeStep = idx === current
              return (
                <div key={step.key} className="flex items-center gap-3">
                  <div className="flex flex-col items-center">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                        done
                          ? 'bg-queue-green text-white'
                          : activeStep
                            ? 'bg-primary text-white'
                            : 'bg-gray-200 text-gray-400'
                      }`}
                    >
                      {done ? '✓' : idx + 1}
                    </div>
                    {idx < steps.length - 1 && (
                      <div
                        className={`h-8 w-0.5 ${
                          done ? 'bg-queue-green' : 'bg-gray-200'
                        }`}
                      />
                    )}
                  </div>
                  <span
                    className={`pb-8 text-base font-semibold ${
                      activeStep
                        ? 'text-gray-900'
                        : done
                          ? 'text-queue-green'
                          : 'text-gray-400'
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Items */}
          <div className="mt-2 rounded-2xl bg-surface p-4 ring-1 ring-orange-100">
            <p className="mb-3 text-sm font-bold text-gray-800">Order summary</p>
            <div className="space-y-2">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-gray-700">
                    {item.qty}× {item.name}
                  </span>
                  <span className="tabular text-gray-500">
                    {formatSGD(item.price * item.qty)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-orange-100 pt-2 font-bold text-gray-900">
                <span>Total</span>
                <span className="tabular">{formatSGD(order.total_amount)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
