'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { PaymentMethod, Stall } from '@/lib/types'
import { useCart } from '@/lib/cart'
import { formatSGD } from '@/lib/format'
import { subscribeToPush } from '@/lib/push/client'
import { rememberOrder } from '@/lib/history'

const SERVICE_FEE = 0.3

const paymentOptions: { value: PaymentMethod; label: string; hint: string }[] = [
  { value: 'paynow', label: 'PayNow QR', hint: 'Scan to pay, no fees' },
  { value: 'card', label: 'Card', hint: 'Visa, Mastercard, Amex' },
  { value: 'cash', label: 'Pay at stall', hint: 'Cash on collection' },
]

export function CartDrawer({ stall }: { stall: Stall }) {
  const { items, setQty, clear, total, count } = useCart()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [method, setMethod] = useState<PaymentMethod>('paynow')
  const [placing, setPlacing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (count === 0) return null

  const grandTotal = total + SERVICE_FEE

  async function placeOrder() {
    setPlacing(true)
    setError(null)
    try {
      // Ask for push permission so we can ping them when the order is ready.
      const pushSubscription = await subscribeToPush()

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stall_id: stall.id,
          items,
          total_amount: grandTotal,
          payment_method: method,
          push_subscription: pushSubscription,
        }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error ?? 'Could not place order')
      }

      const order = await res.json()
      rememberOrder(order.id)
      clear()
      router.push(`/order/${order.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
      setPlacing(false)
    }
  }

  return (
    <>
      {/* Sticky cart bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-4">
        <button
          onClick={() => setOpen(true)}
          className="mx-auto flex w-full max-w-2xl items-center justify-between rounded-2xl bg-primary px-5 py-4 text-white shadow-lg shadow-orange-300/40 transition hover:bg-primary-dark"
        >
          <span className="flex items-center gap-2 font-bold">
            <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white/25 px-1.5 text-sm">
              {count}
            </span>
            View cart
          </span>
          <span className="tabular font-bold">{formatSGD(grandTotal)}</span>
        </button>
      </div>

      {/* Drawer */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
          onClick={() => !placing && setOpen(false)}
        >
          <div
            className="flex max-h-[88vh] w-full max-w-2xl animate-slide-up flex-col rounded-t-3xl bg-background"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="shrink-0 px-5 pt-3">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-gray-200" />
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-gray-900">
                  Your order
                </h3>
                <span className="text-sm text-gray-500">{stall.name}</span>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-900">{item.name}</p>
                    {item.customizations &&
                      Object.keys(item.customizations).length > 0 && (
                        <p className="text-xs text-gray-500">
                          {Object.values(item.customizations).join(' · ')}
                        </p>
                      )}
                    <p className="tabular mt-0.5 text-sm text-gray-500">
                      {formatSGD(item.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setQty(idx, item.qty - 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-50 text-lg font-bold text-primary"
                      aria-label="Decrease"
                    >
                      −
                    </button>
                    <span className="tabular w-5 text-center font-bold">
                      {item.qty}
                    </span>
                    <button
                      onClick={() => setQty(idx, item.qty + 1)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-50 text-lg font-bold text-primary"
                      aria-label="Increase"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}

              <div className="space-y-1 border-t border-orange-100 pt-3 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Subtotal</span>
                  <span className="tabular">{formatSGD(total)}</span>
                </div>
                <div className="flex justify-between text-gray-500">
                  <span>Service fee</span>
                  <span className="tabular">{formatSGD(SERVICE_FEE)}</span>
                </div>
                <div className="flex justify-between pt-1 text-base font-extrabold text-gray-900">
                  <span>Total</span>
                  <span className="tabular">{formatSGD(grandTotal)}</span>
                </div>
              </div>

              <div className="pt-2">
                <p className="mb-2 text-sm font-bold text-gray-800">Payment</p>
                <div className="space-y-2">
                  {paymentOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => setMethod(opt.value)}
                      className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left ring-1 transition ${
                        method === opt.value
                          ? 'bg-orange-50 ring-primary'
                          : 'bg-surface ring-gray-200'
                      }`}
                    >
                      <span>
                        <span className="block font-semibold text-gray-900">
                          {opt.label}
                        </span>
                        <span className="block text-xs text-gray-500">
                          {opt.hint}
                        </span>
                      </span>
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full ring-2 ${
                          method === opt.value
                            ? 'bg-primary ring-primary'
                            : 'ring-gray-300'
                        }`}
                      >
                        {method === opt.value && (
                          <span className="h-2 w-2 rounded-full bg-white" />
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="shrink-0 border-t border-orange-100 bg-surface px-5 py-4">
              {error && (
                <p className="mb-2 text-center text-sm font-semibold text-queue-red">
                  {error}
                </p>
              )}
              <button
                onClick={placeOrder}
                disabled={placing}
                className="w-full rounded-2xl bg-primary py-3.5 text-base font-bold text-white transition hover:bg-primary-dark disabled:bg-gray-300"
              >
                {placing
                  ? 'Placing order…'
                  : `Place order · ${formatSGD(grandTotal)}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
