-- ============================================================================
-- Gym Membership Platform - Supabase PostgreSQL Schema, RPC & Storage Setup
-- Run this entire script once in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Extensions
create extension if not exists "pgcrypto";

-- 2. Tables
create table if not exists public.user_profiles (
  id uuid primary key default gen_random_uuid(),
  clerk_user_id text not null unique,
  email text not null,
  name text not null,
  is_admin boolean not null default false,
  is_customer boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null,
  features text[] not null default '{}',
  monthly_price numeric(10, 2) not null check (monthly_price >= 0),
  quarterly_price numeric(10, 2) not null check (quarterly_price >= 0),
  half_yearly_price numeric(10, 2) not null check (half_yearly_price >= 0),
  yearly_price numeric(10, 2) not null check (yearly_price >= 0),
  is_active boolean not null default true,
  images text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  user_id uuid not null references public.user_profiles(id) on delete cascade,
  payment_id text not null,
  start_date date not null,
  end_date date not null,
  is_active boolean not null default true,
  amount numeric(10, 2) not null check (amount >= 0),
  total_duration integer not null check (total_duration > 0),
  created_at timestamptz not null default now()
);

-- 3. Indexes
create index if not exists idx_user_profiles_clerk_id on public.user_profiles(clerk_user_id);
create index if not exists idx_subscriptions_user_id on public.subscriptions(user_id);
create index if not exists idx_subscriptions_plan_id on public.subscriptions(plan_id);
create index if not exists idx_subscriptions_end_date on public.subscriptions(end_date);

-- 4. Row Level Security (enabled; Server Actions use the service_role key)
alter table public.user_profiles enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;

-- Allow public read of active plans for the landing page
drop policy if exists "Public can read active plans" on public.plans;
create policy "Public can read active plans"
  on public.plans
  for select
  using (is_active = true);

-- 5. PostgreSQL RPC for Admin Dashboard Analytics
create or replace function public.users_reports()
returns table (
  total_users bigint,
  total_customers bigint,
  total_admins bigint,
  total_subscriptions bigint,
  active_subscriptions bigint,
  total_revenue numeric,
  total_plans bigint
)
language sql
security definer
as $$
  select
    (select count(*) from public.user_profiles) as total_users,
    (select count(*) from public.user_profiles where is_customer = true) as total_customers,
    (select count(*) from public.user_profiles where is_admin = true) as total_admins,
    (select count(*) from public.subscriptions) as total_subscriptions,
    (select count(*) from public.subscriptions where end_date >= current_date and is_active = true) as active_subscriptions,
    (select coalesce(sum(amount), 0) from public.subscriptions) as total_revenue,
    (select count(*) from public.plans where is_active = true) as total_plans;
$$;

-- 6. Storage Bucket for Plan Cover Images
insert into storage.buckets (id, name, public)
values ('plan-images', 'plan-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can view plan images" on storage.objects;
create policy "Public can view plan images"
  on storage.objects
  for select
  using (bucket_id = 'plan-images');

-- 7. Seed Default Plans (only if table is empty)
insert into public.plans (name, description, features, monthly_price, quarterly_price, half_yearly_price, yearly_price, is_active, images)
select * from (
  values
    (
      'Essential',
      'Full access to strength floor, cardio decks, and locker facilities during standard club hours.',
      array['24/7 gym floor & free weights', 'Cardio & conditioning zone', 'Locker room & sauna access', 'Mobile check-in pass'],
      49.00, 135.00, 255.00, 480.00, true, array[]::text[]
    ),
    (
      'Performance',
      'Built for consistent athletes with unlimited group classes, recovery suite, and monthly body composition scans.',
      array['Everything in Essential', 'Unlimited HIIT, cycling & mobility classes', 'Cold plunge & infrared recovery lounge', 'Monthly InBody composition scan', '2 guest passes per month'],
      89.00, 249.00, 479.00, 899.00, true, array[]::text[]
    ),
    (
      'All-Access Elite',
      'Dedicated coaching, personalized programming, priority class booking, and unlimited recovery amenities.',
      array['Everything in Performance', '4x 1-on-1 personal training sessions / month', 'Custom strength & nutrition programming', 'Dedicated personal locker & laundry service', 'Unlimited guest passes'],
      159.00, 449.00, 869.00, 1620.00, true, array[]::text[]
    )
) as seed(name, description, features, monthly_price, quarterly_price, half_yearly_price, yearly_price, is_active, images)
where not exists (select 1 from public.plans limit 1);
