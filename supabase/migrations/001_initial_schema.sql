create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  agency_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.client_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  business_name text not null,
  website_url text,
  industry text,
  target_audience text,
  services text,
  brand_tone text,
  main_goal text,
  competitors text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.generated_outputs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  client_profile_id uuid references public.client_profiles(id) on delete set null,
  type text not null check (type in ('content', 'outreach', 'website_audit', 'lead_magnet')),
  prompt text not null,
  output jsonb not null,
  preview text,
  created_at timestamptz not null default now()
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  company text,
  email text,
  phone text,
  website text,
  niche text,
  status text not null default 'new' check (status in ('new', 'contacted', 'replied', 'booked', 'closed', 'lost')),
  notes text,
  last_contacted_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger set_client_profiles_updated_at
before update on public.client_profiles
for each row execute function public.set_updated_at();

create trigger set_leads_updated_at
before update on public.leads
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.client_profiles enable row level security;
alter table public.generated_outputs enable row level security;
alter table public.leads enable row level security;

create policy "Users can view own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users can update own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Users can manage own client profiles"
on public.client_profiles for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can manage own generated outputs"
on public.generated_outputs for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can manage own leads"
on public.leads for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create index if not exists client_profiles_user_id_idx on public.client_profiles(user_id);
create index if not exists generated_outputs_user_id_idx on public.generated_outputs(user_id);
create index if not exists generated_outputs_client_profile_id_idx on public.generated_outputs(client_profile_id);
create index if not exists leads_user_id_status_idx on public.leads(user_id, status);
