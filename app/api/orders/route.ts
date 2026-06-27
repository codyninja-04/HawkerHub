import { NextRequest, NextResponse } from 'next/server'
import { createOrder } from '@/lib/orders'
import { updateStallWaitTime } from '@/lib/queue/estimate-wait'
import { createClient, createServiceClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/data'
import type { OrderLineItem, PaymentMethod } from '@/lib/types'

export const dynamic = 'force-dynamic'

interface OrderBody {
  stall_id?: string
  items?: OrderLineItem[]
  total_amount?: number
  payment_method?: PaymentMethod
  push_subscription?: PushSubscriptionJSON | null
}

// POST /api/orders — place a new order
export async function POST(request: NextRequest) {
  let body: OrderBody
  try {
    body = (await request.json()) as OrderBody
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!body.stall_id || !Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json(
      { error: 'stall_id and at least one item are required' },
      { status: 400 }
    )
  }

  // Attach the signed-in customer if there is one (orders work anonymously too).
  let customerId: string | null = null
  if (isSupabaseConfigured()) {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    customerId = user?.id ?? null
  }

  try {
    const order = await createOrder({
      stall_id: body.stall_id,
      customer_id: customerId,
      items: body.items,
      total_amount: body.total_amount ?? 0,
      payment_method: body.payment_method ?? 'paynow',
      push_subscription: body.push_subscription ?? null,
    })

    // Refresh the stall's live wait estimate for everyone watching.
    if (isSupabaseConfigured()) {
      await updateStallWaitTime(body.stall_id, createServiceClient())
    }

    return NextResponse.json(order, { status: 201 })
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Could not place order'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
