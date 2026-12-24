-- CookieGuard Initial PostgreSQL Schema (Supabase + RLS)

create extension if not exists "pgcrypto";

-- 1. User profiles synced with auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  plan text not null default 'free' check (plan in ('free', 'starter', 'agency')),
  stripe_customer_id text unique,
  stripe_subscription_id text unique,
  subscription_status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Monitored e-commerce domains
create table if not exists public.sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  domain text not null,
  url text not null,
  last_score integer check (last_score between 0 and 100),
  last_grade text,
  last_scanned_at timestamptz,
  created_at timestamptz not null default now(),
  unique (user_id, domain)
);

-- 3. Historical GDPR cookie & tracker scans
create table if not exists public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  site_id uuid references public.sites(id) on delete set null,
  url text not null,
  domain text not null,
  score integer not null check (score between 0 and 100),
  grade text not null,
  has_consent_banner boolean not null default false,
  cmp_provider text,
  has_privacy_policy boolean not null default false,
  cookies_json jsonb not null default '[]'::jsonb,
  trackers_json jsonb not null default '[]'::jsonb,
  issues_json jsonb not null default '[]'::jsonb,
  duration_ms integer not null default 0,
  created_at timestamptz not null default now()
);

-- 4. Usage & retention events
create table if not exists public.usage_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_scans_user_created on public.scans (user_id, created_at desc);
create index if not exists idx_scans_domain_created on public.scans (domain, created_at desc);
create index if not exists idx_usage_events_user on public.usage_events (user_id, created_at desc);

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.sites enable row level security;
alter table public.scans enable row level security;
alter table public.usage_events enable row level security;

create policy "Users view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users manage own sites"
  on public.sites for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users view own scans"
  on public.scans for select
  using (auth.uid() = user_id);

create policy "Users insert own scans"
  on public.scans for insert
  with check (auth.uid() = user_id);

create policy "Users delete own scans"
  on public.scans for delete
  using (auth.uid() = user_id);

create policy "Users view own usage events"
  on public.usage_events for select
  using (auth.uid() = user_id);
