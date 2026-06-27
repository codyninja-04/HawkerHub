import { NextRequest, NextResponse } from 'next/server'
import { isSupabaseConfigured } from '@/lib/data'
import { createServiceClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

// POST /api/push/subscribe — attach a browser push subscription to an order.
// Lets the customer opt into notifications after the order is already placed.
export async function POST(request: NextRequest) {
  let body: { order_id?: string; subscription?: PushSubscriptionJSON }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!body.order_id || !body.subscription) {
    return NextResponse.json(
      { error: 'order_id and subscription are required' },
      { status: 400 }
    )
  }

  if (!isSupabaseConfigured()) {
    // Nothing to persist in demo mode; the subscription rides with the order.
    return NextResponse.json({ ok: true })
  }

  const supabase = createServiceClient()
  const { error } = await supabase
    .from('orders')
    .update({ push_subscription: body.subscription })
    .eq('id', body.order_id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
  return NextResponse.json({ ok: true })
}
