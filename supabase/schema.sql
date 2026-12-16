-- Bootstrap the original tables, then apply migrations/20261216_career_profiles.sql
-- for Auth, the private owner profile, application tracking, and RLS policies.
create table if not exists public.opportunities (
  id text primary key,
  company text not null,
  title text not null,
  location text,
  url text not null,
  description text,
  status text not null,
  score int not null,
  reasons text[],
  matched text[],
  parts jsonb,
  discovered timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  alerted boolean not null default false,
  tracker text not null default 'Discovered'
);
create index if not exists opportunities_pending on public.opportunities (alerted, last_seen, score desc);

create table if not exists public.scans (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  health jsonb not null
);

-- no public policies: only the server's secret key can read or write
alter table public.opportunities enable row level security;
alter table public.scans enable row level security;
grant all on public.opportunities, public.scans to service_role;
