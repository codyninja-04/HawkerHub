'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Order, OrderStatus } from '@/lib/types'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/config'
import { OrderTicket } from './OrderTicket'
import { StallStats } from './StallStats'

// Synthesize a short chime with the Web Audio API so we ship no audio asset.
function playChime() {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext
    const ctx = new Ctx()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(880, ctx.currentTime)
    osc.frequency.setValueAtTime(1320, ctx.currentTime + 0.12)
    gain.gain.setValueAtTime(0.0001, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.4)
    osc.start()
    osc.stop(ctx.currentTime + 0.4)
  } catch {
    // Audio is best-effort; ignore unsupported environments.
  }
}

export function QueueDashboard({ stallId }: { stallId: string }) {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [soundOn, setSoundOn] = useState(true)
  const knownIds = useRef<Set<string>>(new Set())
  const soundRef = useRef(true)

  useEffect(() => {
    soundRef.current = soundOn
  }, [soundOn])

  const load = useCallback(async () => {
    const res = await fetch(`/api/queue/${stallId}`, { cache: 'no-store' })
    if (!res.ok) return
    const data = (await res.json()) as Order[]

    // Chime when a genuinely new order id appears after first load.
    if (knownIds.current.size > 0) {
      const hasNew = data.some((o) => !knownIds.current.has(o.id))
      if (hasNew && soundRef.current) playChime()
    }
    data.forEach((o) => knownIds.current.add(o.id))

    setOrders(data)
    setLoading(false)
  }, [stallId])

  useEffect(() => {
    load()

    if (isSupabaseConfigured()) {
      const supabase = createClient()
      const channel = supabase
        .channel(`queue:${stallId}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'orders',
            filter: `stall_id=eq.${stallId}`,
          },
          () => load()
        )
        .subscribe()
      return () => {
        supabase.removeChannel(channel)
      }
    }

    // Demo mode: poll so new orders from another tab show up.
    const interval = setInterval(load, 4000)
    return () => clearInterval(interval)
  }, [stallId, load])

  // Optimistic local update so the tablet feels instant.
  const handleStatus = useCallback((id: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === id
          ? { ...o, status, status_updated_at: new Date().toISOString() }
          : o
      )
    )
  }, [])

  const active = orders.filter((o) =>
    ['placed', 'accepted', 'preparing'].includes(o.status)
  )
  const done = orders.filter((o) => ['ready', 'collected'].includes(o.status))

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <StallStats orders={orders} />
      </div>

      <div className="flex items-center justify-end">
        <button
          onClick={() => setSoundOn((s) => !s)}
          className="flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-sm font-semibold text-gray-600 ring-1 ring-gray-200"
        >
          {soundOn ? '🔔 Sound on' : '🔕 Sound off'}
        </button>
      </div>

      {loading ? (
        <p className="py-16 text-center text-gray-400">Loading queue…</p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-gray-900">
              Preparing
              <span className="rounded-full bg-primary px-2 py-0.5 text-sm text-white">
                {active.length}
              </span>
            </h2>
            <div className="space-y-3">
              {active.length === 0 ? (
                <p className="rounded-2xl bg-surface p-8 text-center text-sm text-gray-400 ring-1 ring-gray-100">
                  No active orders. New orders will chime in here.
                </p>
              ) : (
                active.map((order) => (
                  <OrderTicket
                    key={order.id}
                    order={order}
                    onStatus={handleStatus}
                  />
                ))
              )}
            </div>
          </section>

          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold text-gray-900">
              Ready &amp; collected
              <span className="rounded-full bg-queue-green px-2 py-0.5 text-sm text-white">
                {done.length}
              </span>
            </h2>
            <div className="space-y-3">
              {done.length === 0 ? (
                <p className="rounded-2xl bg-surface p-8 text-center text-sm text-gray-400 ring-1 ring-gray-100">
                  Completed orders show up here.
                </p>
              ) : (
                done.map((order) => (
                  <OrderTicket
                    key={order.id}
                    order={order}
                    onStatus={handleStatus}
                  />
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  )
}
