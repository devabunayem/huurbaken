-- Huurbaken leads table & RLS policies
-- Run manually in Supabase SQL Editor when provisioning the project.

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  locale text not null,
  address text not null,
  postcode text not null,
  property_type text not null check (property_type in ('house', 'apartment', 'building')),
  tenant_status text not null,
  monthly_rent numeric,
  estimate_min numeric,
  estimate_max numeric,
  name text not null,
  email text not null,
  phone text not null,
  consent boolean not null default false,
  status text not null default 'new' check (status in ('new', 'contacted', 'closed'))
);

alter table public.leads enable row level security;

-- Public visitors can submit leads
create policy "Allow public insert on leads"
  on public.leads
  for insert
  to anon, authenticated
  with check (true);

-- Only authenticated users (admin) can view leads
create policy "Allow authenticated select on leads"
  on public.leads
  for select
  to authenticated
  using (true);

-- Only authenticated users (admin) can update leads
create policy "Allow authenticated update on leads"
  on public.leads
  for update
  to authenticated
  using (true)
  with check (true);
