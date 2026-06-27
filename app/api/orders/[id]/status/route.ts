import { NextRequest, NextResponse } from 'next/server'
import { getOrder, updateOrderStatus } from '@/lib/orders'
import { updateStallWaitTime } from '@/lib/queue/estimate-wait'
import { sendOrderReadyPush } from '@/lib/push/send-notification'
import { createServiceClient } from '@/lib/supabase/server'
import { isSupabaseConfigured, getStall } from '@/lib/data'
import type { OrderStatus } from '@/lib/types'

export const dynamic = 'force-dynamic'

const VALID: OrderStatus[] = [
  'placed',
  'accepted',
  'preparing',
  'ready',
  'collected',
  'cancelled',
]

// PATCH /api/orders/[id]/status — stall owner advances an order.
// When it flips to "ready" we fire the Web Push to the customer.
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let body: { status?: OrderStatus }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!body.status || !VALID.includes(body.status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  }

  const existing = await getOrder(params.id)
  if (!existing) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  const updated = await updateOrderStatus(params.id, body.status)
  if (!updated) {
    return NextResponse.json({ error: 'Could not update order' }, { status: 500 })
  }

  // Notify the customer the moment their food is ready.
  if (body.status === 'ready' && updated.push_subscription) {
    try {
      const stall = await getStall(updated.stall_id)
      await sendOrderReadyPush(
        updated.push_subscription as Parameters<typeof sendOrderReadyPush>[0],
        stall?.name ?? 'your stall',
        updated.queue_number
      )
    } catch {
      // Push is best-effort; the realtime banner still fires for the customer.
    }
  }

  // Recompute the queue once an order leaves the active set.
  if (
    isSupabaseConfigured() &&
    ['ready', 'collected', 'cancelled'].includes(body.status)
  ) {
    await updateStallWaitTime(updated.stall_id, createServiceClient())
  }

  return NextResponse.json(updated)
}
