import { createServiceClient } from './supabase/server'
import { estimateWaitMinutes } from './queue/estimate-wait'
import { isSupabaseConfigured } from './data'
import { mockStalls } from './mock'
import type { Order, OrderLineItem, OrderStatus, PaymentMethod } from './types'

// In-memory fallback store. Lives for the lifetime of the server process and
// is only used when Supabase is not configured (local demo mode).
const memoryOrders = new Map<string, Order>()
const memoryQueueCounters = new Map<string, number>()

export interface CreateOrderInput {
  stall_id: string
  customer_id?: string | null
  items: OrderLineItem[]
  total_amount: number
  payment_method: PaymentMethod
  push_subscription?: PushSubscriptionJSON | null
}

export async function createOrder(input: CreateOrderInput): Promise<Order> {
  const now = new Date()

  if (!isSupabaseConfigured()) {
    const stall = mockStalls.find((s) => s.id === input.stall_id)
    const prep = stall?.avg_prep_minutes ?? 10
    const queueLength = [...memoryOrders.values()].filter(
      (o) =>
        o.stall_id === input.stall_id &&
        ['placed', 'accepted', 'preparing'].includes(o.status)
    ).length
    const wait = estimateWaitMinutes(queueLength + 1, prep)

    const counter = (memoryQueueCounters.get(input.stall_id) ?? 0) + 1
    memoryQueueCounters.set(input.stall_id, counter)

    const order: Order = {
      id: crypto.randomUUID(),
      stall_id: input.stall_id,
      customer_id: input.customer_id ?? null,
      created_at: now.toISOString(),
      updated_at: now.toISOString(),
      items: input.items,
      total_amount: input.total_amount,
      queue_number: counter,
      estimated_ready_at: new Date(now.getTime() + wait * 60_000).toISOString(),
      status: 'placed',
      status_updated_at: now.toISOString(),
      payment_method: input.payment_method,
      payment_status: input.payment_method === 'cash' ? 'pending' : 'paid',
      stripe_payment_intent_id: null,
      push_subscription: input.push_subscription ?? null,
      notified_at: null,
    }
    memoryOrders.set(order.id, order)
    return order
  }

  const supabase = createServiceClient()

  const { data: stall } = await supabase
    .from('stalls')
    .select('avg_prep_minutes, current_queue_length')
    .eq('id', input.stall_id)
    .single()

  const prep = stall?.avg_prep_minutes ?? 10
  const wait = estimateWaitMinutes((stall?.current_queue_length ?? 0) + 1, prep)

  const { data: queueNum } = await supabase.rpc('next_queue_number', {
    p_stall_id: input.stall_id,
  })

  const { data, error } = await supabase
    .from('orders')
    .insert({
      stall_id: input.stall_id,
      customer_id: input.customer_id ?? null,
      items: input.items,
      total_amount: input.total_amount,
      queue_number: queueNum ?? 1,
      estimated_ready_at: new Date(now.getTime() + wait * 60_000).toISOString(),
      payment_method: input.payment_method,
      payment_status: input.payment_method === 'cash' ? 'pending' : 'paid',
      push_subscription: input.push_subscription ?? null,
    })
    .select('*')
    .single()

  if (error) throw new Error(error.message)
  return data as Order
}

export async function getOrder(id: string): Promise<Order | null> {
  if (!isSupabaseConfigured()) {
    return memoryOrders.get(id) ?? null
  }
  const supabase = createServiceClient()
  const { data } = await supabase.from('orders').select('*').eq('id', id).single()
  return (data as Order) ?? null
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<Order | null> {
  const now = new Date().toISOString()

  if (!isSupabaseConfigured()) {
    const order = memoryOrders.get(id)
    if (!order) return null
    const updated: Order = {
      ...order,
      status,
      status_updated_at: now,
      updated_at: now,
    }
    memoryOrders.set(id, updated)
    return updated
  }

  const supabase = createServiceClient()
  const { data } = await supabase
    .from('orders')
    .update({ status, status_updated_at: now, updated_at: now })
    .eq('id', id)
    .select('*')
    .single()
  return (data as Order) ?? null
}

// Active queue for a stall owner's dashboard (in-memory mode helper).
export function memoryOrdersForStall(stallId: string): Order[] {
  return [...memoryOrders.values()]
    .filter((o) => o.stall_id === stallId)
    .sort((a, b) => a.queue_number - b.queue_number)
}
