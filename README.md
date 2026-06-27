# HawkerHub 🍜

Live queue and pre-ordering for Singapore hawker centres. Browse stalls from
your phone, see real-time wait times, and pre-order so your food is ready when
you arrive. No more standing in a 30 minute queue in 35 degree heat.

Stall owners get a simple tablet dashboard to manage their queue and mark
orders complete.

## Tech stack

- Next.js 14 (App Router, PWA) + TypeScript (strict)
- Supabase (Postgres + Realtime + Auth)
- Tailwind CSS
- Web Push API for "order ready" notifications
- Stripe + PayNow QR for payments
- Mapbox for hawker centre maps
- Deployed on Vercel

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

The app runs with zero configuration out of the box. When Supabase env vars are
absent it falls back to bundled seed data and an in-memory order store, so you
can click through the full customer and stall-owner flows locally. Add the env
vars below to switch to a real backend.

### Customer flow

`/` directory of hawker centres → `/centre/[slug]` stall listing →
`/stall/[id]` menu and cart → `/order/[id]` live order tracking →
`/profile` order history.

### Stall owner flow

`/dashboard` live queue board → `/menu` menu management → `/settings`.

## Environment variables

Copy `.env.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
NEXT_PUBLIC_MAPBOX_TOKEN=
NEXT_PUBLIC_APP_URL=https://hawkerhub.sg
```

Generate VAPID keys for Web Push with `npx web-push generate-vapid-keys`.

## Database

SQL lives in `supabase/migrations`:

- `001_initial_schema.sql` — tables, indexes, RLS and the per-stall daily queue
  number function.
- `002_seed.sql` — real Singapore hawker centres plus demo stalls and a menu.

Run them against your Supabase project, then enable Realtime on the `orders`
and `stalls` tables (the migration already adds them to the publication).

## How the queue works

`lib/queue/estimate-wait.ts` estimates the wait for the back of the queue. A
stall handles a couple of orders at once, so the queue clears in batches and
each batch costs roughly one average prep cycle. The estimate is recomputed
whenever an order is placed or its status changes, and pushed live to every
customer via Supabase Realtime.

## Monetization

- Stall owners: $0 setup, $0.30 per completed order. Optional $49/month flat fee
  for high-volume stalls.
- Customers: free, no ads.

## Scope

Pickup only. No delivery, table service, loyalty points, inventory or POS
integration in v1.
