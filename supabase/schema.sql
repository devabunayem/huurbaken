-- Huurbaken leads & lead_events schema + strict admin-only RLS
-- Run manually in the Supabase SQL Editor.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  contacted_at timestamptz,
  consent_at timestamptz,
  locale text not null default 'nl',
  address text not null,
  postcode text not null,
  property_type text not null check (property_type in ('house', 'apartment', 'building')),
  unit_count integer,
  tenant_status text not null,
  monthly_rent numeric,
  lease_type text,
  estimate_min numeric,
  estimate_max numeric,
  name text not null,
  email text not null,
  phone text not null,
  role text,
  best_time text,
  message text,
  notes text,
  consent boolean not null default false,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  source text not null default 'web'
);

-- If upgrading an existing leads table, safely add new columns:
alter table public.leads add column if not exists updated_at timestamptz not null default now();
alter table public.leads add column if not exists contacted_at timestamptz;
alter table public.leads add column if not exists consent_at timestamptz;
alter table public.leads add column if not exists unit_count integer;
alter table public.leads add column if not exists lease_type text;
alter table public.leads add column if not exists role text;
alter table public.leads add column if not exists best_time text;
alter table public.leads add column if not exists message text;
alter table public.leads add column if not exists notes text;
alter table public.leads add column if not exists source text not null default 'web';

create table if not exists public.lead_events (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  type text not null,
  from_status text,
  to_status text,
  note text,
  actor_email text,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists leads_created_at_idx on public.leads (created_at desc);
create index if not exists leads_status_idx on public.leads (status);
create index if not exists lead_events_lead_id_created_at_idx on public.lead_events (lead_id, created_at desc);

-- Enable RLS
alter table public.leads enable row level security;
alter table public.lead_events enable row level security;

-- Drop old permissive policies if they exist
drop policy if exists "Allow public insert on leads" on public.leads;
drop policy if exists "Allow authenticated select on leads" on public.leads;
drop policy if exists "Allow authenticated update on leads" on public.leads;

-- Note: NO policies for anon. Public form inserts happen ONLY in /api/leads using the service role key.

-- Admin-only policies on leads
create policy "Admin select leads"
  on public.leads
  for select
  to authenticated
  using ((auth.jwt()->'app_metadata'->>'role') = 'admin');

create policy "Admin update leads"
  on public.leads
  for update
  to authenticated
  using ((auth.jwt()->'app_metadata'->>'role') = 'admin')
  with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');

create policy "Admin delete leads"
  on public.leads
  for delete
  to authenticated
  using ((auth.jwt()->'app_metadata'->>'role') = 'admin');

-- Admin-only policies on lead_events
create policy "Admin select lead_events"
  on public.lead_events
  for select
  to authenticated
  using ((auth.jwt()->'app_metadata'->>'role') = 'admin');

create policy "Admin insert lead_events"
  on public.lead_events
  for insert
  to authenticated
  with check ((auth.jwt()->'app_metadata'->>'role') = 'admin');
