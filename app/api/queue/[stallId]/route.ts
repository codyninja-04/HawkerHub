import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/data'
import { memoryOrdersForStall } from '@/lib/orders'
import type { Order } from '@/lib/types'

export const dynamic = 'force-dynamic'

// GET /api/queue/[stallId] — today's orders for a stall owner dashboard.
export async function GET(
  _request: NextRequest,
  { params }: { params: { stallId: string } }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(memoryOrdersForStall(params.stallId))
  }

  const supabase = createServiceClient()
  const startOfDay = new Date()
  startOfDay.setHours(0, 0, 0, 0)

  const { data } = await supabase
    .from('orders')
    .select('*')
    .eq('stall_id', params.stallId)
    .gte('created_at', startOfDay.toISOString())
    .order('queue_number', { ascending: true })

  return NextResponse.json((data as Order[]) ?? [])
}
