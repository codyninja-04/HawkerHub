// Shared domain types for HawkerHub

export type CuisineType =
  | 'chinese'
  | 'indian'
  | 'malay'
  | 'western'
  | 'drinks'
  | 'dessert'

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'collected'
  | 'cancelled'

export type PaymentMethod = 'card' | 'paynow' | 'cash'
export type PaymentStatus = 'pending' | 'paid' | 'refunded'

export interface HawkerCentre {
  id: string
  name: string
  slug: string
  address: string
  lat: number | null
  lng: number | null
  description: string | null
  opening_hours: Record<string, string> | null
  photo_url: string | null
  is_active: boolean
}

export interface Stall {
  id: string
  centre_id: string
  owner_id: string | null
  name: string
  slug: string
  cuisine_type: CuisineType | null
  unit_number: string | null
  description: string | null
  photo_url: string | null
  is_open: boolean
  is_accepting_orders: boolean
  avg_prep_minutes: number
  current_queue_length: number
  estimated_wait_minutes: number
  created_at: string
}

export interface MenuItemCustomization {
  name: string
  options: string[]
}

export interface MenuItem {
  id: string
  stall_id: string
  name: string
  local_name: string | null
  description: string | null
  price: number
  photo_url: string | null
  category: string | null
  is_available: boolean
  prep_minutes: number
  customizations: MenuItemCustomization[] | null
  sort_order: number
}

export interface OrderLineItem {
  menu_item_id: string
  name: string
  qty: number
  price: number
  customizations?: Record<string, string>
}

export interface Order {
  id: string
  stall_id: string
  customer_id: string | null
  created_at: string
  updated_at: string
  items: OrderLineItem[]
  total_amount: number
  queue_number: number
  estimated_ready_at: string | null
  status: OrderStatus
  status_updated_at: string
  payment_method: PaymentMethod | null
  payment_status: PaymentStatus
  stripe_payment_intent_id: string | null
  push_subscription: PushSubscriptionJSON | null
  notified_at: string | null
}

// Cart lives in localStorage on the customer device
export interface CartItem extends OrderLineItem {
  stall_id: string
  stall_name: string
  photo_url: string | null
}
