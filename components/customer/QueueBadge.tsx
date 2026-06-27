'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { isSupabaseConfigured } from '@/lib/config'
import { waitBand } from '@/lib/queue/estimate-wait'

const styles = {
  green: 'bg-green-50 text-queue-green ring-green-200',
  amber: 'bg-amber-50 text-queue-amber ring-amber-200',
  red: 'bg-red-50 text-queue-red ring-red-200',
  grey: 'bg-gray-100 text-gray-500 ring-gray-200',
} as const

// Live wait-time pill. Subscribes to the stalls row so the band updates in
// real time as orders flow through the queue.
export function QueueBadge({
  stallId,
  initialWait,
  isOpen,
}: {
  stallId: string
  initialWait: number
  isOpen: boolean
}) {
  const [wait, setWait] = useState(initialWait)
  const [open, setOpen] = useState(isOpen)

  useEffect(() => {
    if (!isSupabaseConfigured()) return
    const supabase = createClient()
    const channel = supabase
      .channel(`stall-badge:${stallId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'stalls',
          filter: `id=eq.${stallId}`,
        },
        (payload) => {
          const row = payload.new as {
            estimated_wait_minutes: number
            is_open: boolean
          }
          setWait(row.estimated_wait_minutes)
          setOpen(row.is_open)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [stallId])

  if (!open) {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${styles.grey}`}>
        Closed
      </span>
    )
  }

  const band = waitBand(wait)
  const dot =
    band === 'green' ? 'bg-queue-green' : band === 'amber' ? 'bg-queue-amber' : 'bg-queue-red'

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${styles[band]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />~{wait} min wait
    </span>
  )
}
