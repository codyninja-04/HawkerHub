-- HawkerHub initial schema
create extension if not exists "uuid-ossp";

create table hawker_centres (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  address text not null,
  lat numeric, lng numeric,
  description text,
  opening_hours jsonb,          -- { mon: '7am-10pm', ... }
  photo_url text,
  is_active boolean default true
);

create table stalls (
  id uuid primary key default uuid_generate_v4(),
  centre_id uuid not null references hawker_centres(id),
  owner_id uuid references auth.users(id),
  name text not null,
  slug text not null,
  cuisine_type text,             -- 'chinese', 'indian', 'malay', 'western', 'drinks'
  unit_number text,              -- e.g. '#01-15'
  description text,
  photo_url text,
  is_open boolean default false,
  is_accepting_orders boolean default false,
  avg_prep_minutes integer default 10,
  current_queue_length integer default 0,
  estimated_wait_minutes integer default 0,
  created_at timestamptz default now()
);

create table menu_items (
  id uuid primary key default uuid_generate_v4(),
  stall_id uuid not null references stalls(id) on delete cascade,
  name text not null,
  local_name text,               -- e.g. "白鸡饭"
  description text,
  price numeric not null,
  photo_url text,
  category text,
  is_available boolean default true,
  prep_minutes integer default 8,
  customizations jsonb,          -- [{ name: 'Spice level', options: ['mild','medium','hot'] }]
  sort_order integer default 0
);

create table orders (
  id uuid primary key default uuid_generate_v4(),
  stall_id uuid not null references stalls(id),
  customer_id uuid references auth.users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now(),

  -- Items
  items jsonb not null,          -- [{ menu_item_id, name, qty, price, customizations }]
  total_amount numeric not null,

  -- Queue position
  queue_number integer not null,
  estimated_ready_at timestamptz,

  -- Status
  status text default 'placed'
    check (status in ('placed', 'accepted', 'preparing', 'ready', 'collected', 'cancelled')),
  status_updated_at timestamptz default now(),

  -- Payment
  payment_method text check (payment_method in ('card', 'paynow', 'cash')),
  payment_status text default 'pending' check (payment_status in ('pending', 'paid', 'refunded')),
  stripe_payment_intent_id text,

  -- Push notification
  push_subscription jsonb,       -- browser push subscription for this order
  notified_at timestamptz        -- when "order ready" push was sent
);

-- Per-stall, per-day queue number. Resets each calendar day (Singapore time).
create or replace function next_queue_number(p_stall_id uuid)
returns integer
language plpgsql
as $$
declare
  next_num integer;
begin
  select coalesce(max(queue_number), 0) + 1
  into next_num
  from orders
  where stall_id = p_stall_id
    and created_at >= date_trunc('day', now() at time zone 'Asia/Singapore');
  return next_num;
end;
$$;

-- Indexes
create index idx_orders_stall_status on orders(stall_id, status, created_at desc);
create index idx_orders_customer on orders(customer_id, created_at desc);
create index idx_menu_stall on menu_items(stall_id, is_available, sort_order);
create index idx_stalls_centre on stalls(centre_id, is_open);

-- RLS
alter table hawker_centres enable row level security;
alter table orders enable row level security;
alter table menu_items enable row level security;
alter table stalls enable row level security;

create policy "public_centres" on hawker_centres for select using (true);
create policy "public_stalls" on stalls for select using (true);
create policy "owner_manages_stall" on stalls for update using (auth.uid() = owner_id);

create policy "own_orders" on orders for all using (auth.uid() = customer_id);
create policy "stall_owner_orders" on orders for select using (
  exists (select 1 from stalls s where s.id = orders.stall_id and s.owner_id = auth.uid())
);
create policy "stall_owner_updates_orders" on orders for update using (
  exists (select 1 from stalls s where s.id = orders.stall_id and s.owner_id = auth.uid())
);

create policy "public_menu" on menu_items for select using (true);
create policy "owner_manages_menu" on menu_items for all using (
  exists (select 1 from stalls s where s.id = menu_items.stall_id and s.owner_id = auth.uid())
);

-- Realtime: broadcast row changes for live queue + order tracking
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table stalls;
