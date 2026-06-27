// Server-free config check, safe to import from client components.
// True only when the public Supabase env vars are present; when false the app
// falls back to bundled seed data and an in-memory order store.
export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  )
}
