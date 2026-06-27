import type { SupabaseClient } from '@supabase/supabase-js'

// Pure function: how long will the back of the queue wait?
// A stall handles `stallCapacity` orders concurrently, so the queue clears
// in batches. Each batch costs roughly one average prep cycle.
export function estimateWaitMinutes(
  queueLength: number,
  avgPrepMinutes: number,
  stallCapacity: number = 2
): number {
  if (queueLength <= 0) return 2 // baseline: always at least 2 mins
  const batches = Math.ceil(queueLength / stallCapacity)
  return batches * avgPrepMinutes
}

// Map a wait time to a traffic-light band for the QueueBadge.
export function waitBand(minutes: number): 'green' | 'amber' | 'red' {
  if (minutes < 10) return 'green'
  if (minutes < 25) return 'amber'
  return 'red'
}

// Recompute and persist a stall's queue length + wait estimate.
// Called whenever an order is placed or its status changes.
export async function updateStallWaitTime(
  stallId: string,
  supabase: SupabaseClient
): Promise<number> {
  const { count } = await supabase
    .from('orders')
    .select('id', { count: 'exact', head: true })
    .eq('stall_id', stallId)
    .in('status', ['placed', 'accepted', 'preparing'])

  const { data: stall } = await supabase
    .from('stalls')
    .select('avg_prep_minutes')
    .eq('id', stallId)
    .single()

  const queueLength = count ?? 0
  const waitMins = estimateWaitMinutes(queueLength, stall?.avg_prep_minutes ?? 10)

  await supabase
    .from('stalls')
    .update({
      current_queue_length: queueLength,
      estimated_wait_minutes: waitMins,
    })
    .eq('id', stallId)

  return waitMins
}
