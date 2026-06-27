import { createClient } from './supabase/server'
import { mockCentres, mockStalls, mockMenuFor } from './mock'
import { isSupabaseConfigured } from './config'
import type { HawkerCentre, MenuItem, Stall } from './types'

// Re-exported so server modules can keep importing it from a single place.
export { isSupabaseConfigured }

export async function getCentres(): Promise<HawkerCentre[]> {
  if (!isSupabaseConfigured()) return mockCentres
  const supabase = createClient()
  const { data } = await supabase
    .from('hawker_centres')
    .select('*')
    .eq('is_active', true)
    .order('name')
  return (data as HawkerCentre[]) ?? mockCentres
}

export async function getCentreBySlug(
  slug: string
): Promise<HawkerCentre | null> {
  if (!isSupabaseConfigured()) {
    return mockCentres.find((c) => c.slug === slug) ?? null
  }
  const supabase = createClient()
  const { data } = await supabase
    .from('hawker_centres')
    .select('*')
    .eq('slug', slug)
    .single()
  return (data as HawkerCentre) ?? null
}

export async function getStallsForCentre(centreId: string): Promise<Stall[]> {
  if (!isSupabaseConfigured()) {
    return mockStalls.filter((s) => s.centre_id === centreId)
  }
  const supabase = createClient()
  const { data } = await supabase
    .from('stalls')
    .select('*')
    .eq('centre_id', centreId)
    .order('is_open', { ascending: false })
    .order('name')
  return (data as Stall[]) ?? []
}

export async function getStall(id: string): Promise<Stall | null> {
  if (!isSupabaseConfigured()) {
    return mockStalls.find((s) => s.id === id) ?? null
  }
  const supabase = createClient()
  const { data } = await supabase.from('stalls').select('*').eq('id', id).single()
  return (data as Stall) ?? null
}

export async function getMenu(stallId: string): Promise<MenuItem[]> {
  if (!isSupabaseConfigured()) return mockMenuFor(stallId)
  const supabase = createClient()
  const { data } = await supabase
    .from('menu_items')
    .select('*')
    .eq('stall_id', stallId)
    .order('sort_order')
  return (data as MenuItem[]) ?? []
}
