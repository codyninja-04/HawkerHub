'use client'

import { useState } from 'react'
import type { OrderStatus } from '@/lib/types'

// Large, glove-friendly action button used on the stall owner's tablet.
export function ReadyButton({
  orderId,
  nextStatus,
  label,
  variant = 'primary',
  onDone,
}: {
  orderId: string
  nextStatus: OrderStatus
  label: string
  variant?: 'primary' | 'green' | 'ghost'
  onDone?: (status: OrderStatus) => void
}) {
  const [loading, setLoading] = useState(false)

  async function handleClick() {
    setLoading(true)
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })
      if (res.ok) onDone?.(nextStatus)
    } finally {
      setLoading(false)
    }
  }

  const styles =
    variant === 'green'
      ? 'bg-queue-green text-white hover:brightness-95'
      : variant === 'ghost'
        ? 'bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50'
        : 'bg-primary text-white hover:bg-primary-dark'

  return (
    <button
      onClick={handleClick}
      disabled={loading}
      className={`min-h-[60px] w-full rounded-2xl text-lg font-extrabold transition disabled:opacity-60 ${styles}`}
    >
      {loading ? '…' : label}
    </button>
  )
}
