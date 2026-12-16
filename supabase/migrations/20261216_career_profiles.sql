-- Additive product schema for CareerRadar AI. Apply after supabase/schema.sql.
-- Existing opportunities, scans, and tracker data are preserved.

alter table public.opportunities
  add column if not exists job_type text,
  add column if not exists salary text,
  add column if not exists stipend text,
  add column if not exists deadline date,
  add column if not exists score_explanations jsonb not null default '{}'::jsonb,
  add column if not exists eligibility_details jsonb not null default '{}'::jsonb,
  add column if not exists required_skills text[] not null default '{}',
  add column if not exists graduation_years integer[] not null default '{}',
  add column if not exists experience_required text,
  add column if not exists work_mode text,
  add column if not exists source_name text,
  add column if not exists discovered_at timestamptz not null default now(),
  add column if not exists last_verified_at timestamptz;

create index if not exists opportunities_deadline_idx on public.opportunities (deadline);
create index if not exists opportunities_source_name_idx on public.opportunities (source_name);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  degree text,
  institution text,
  university text,
  graduation_year integer,
  current_semester integer,
  expected_semester_completion date,
  expected_graduation text,
  academic_dates_are_estimates boolean not null default true,
  cgpa numeric(4, 2),
  backlog_count integer,
  preferred_stipend numeric(12, 2),
  work_modes text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_cgpa_range check (cgpa is null or (cgpa >= 0 and cgpa <= 10)),
  constraint profiles_backlog_count_nonnegative check (backlog_count is null or backlog_count >= 0),
  constraint profiles_semester_range check (current_semester is null or current_semester between 1 and 12)
);

create unique index if not exists profiles_single_owner_idx on public.profiles ((true));

create table if not exists public.notification_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  telegram_enabled boolean not null default false,
  email_enabled boolean not null default false,
  push_enabled boolean not null default false,
  quiet_hours_start time,
  quiet_hours_end time,
  timezone text not null default 'Asia/Kolkata',
  updated_at timestamptz not null default now()
);

create table if not exists public.user_skills (
  user_id uuid not null references auth.users (id) on delete cascade,
  skill text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, skill)
);

create table if not exists public.user_preferences (
  user_id uuid not null references auth.users (id) on delete cascade,
  preference_key text not null,
  preference_value jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, preference_key)
);

create table if not exists public.saved_opportunities (
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id text not null references public.opportunities (id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id text references public.opportunities (id) on delete set null,
  company text not null,
  role text not null,
  status text not null default 'Discovered',
  application_date date,
  deadline date,
  application_url text,
  notes text,
  interview_date timestamptz,
  resume_version text,
  follow_up_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint applications_status_check check (
    status in ('Discovered', 'Saved', 'Shortlisted', 'Resume Prepared', 'Applied',
               'Online Assessment', 'Interview', 'Selected', 'Rejected', 'Withdrawn')
  )
);

create index if not exists applications_user_status_idx on public.applications (user_id, status);
create index if not exists applications_follow_up_idx on public.applications (user_id, follow_up_at);

create table if not exists public.opportunity_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id text not null references public.opportunities (id) on delete cascade,
  event_type text not null,
  event_data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists opportunity_events_user_created_idx
  on public.opportunity_events (user_id, created_at desc);

create table if not exists public.notification_logs (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete cascade,
  opportunity_id text references public.opportunities (id) on delete set null,
  channel text not null,
  status text not null default 'pending',
  attempts integer not null default 0,
  last_error text,
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  constraint notification_logs_status_check check (status in ('pending', 'sent', 'failed')),
  constraint notification_logs_attempts_nonnegative check (attempts >= 0)
);

create table if not exists public.source_registry (
  id text primary key,
  source_name text not null,
  adapter_type text not null,
  enabled boolean not null default false,
  status text not null default 'not_configured',
  last_successful_scan timestamptz,
  last_error text,
  jobs_found integer not null default 0,
  updated_at timestamptz not null default now(),
  constraint source_registry_status_check
    check (status in ('connected', 'working', 'failed', 'not_configured')),
  constraint source_registry_jobs_found_nonnegative check (jobs_found >= 0)
);

-- A private single-account installation accepts one initial owner signup only.
create or replace function public.create_careerradar_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.profiles) then
    raise exception 'This CareerRadar installation is private and already has an owner';
  end if;

  insert into public.profiles (
    id, full_name, degree, institution, university, graduation_year,
    current_semester, expected_semester_completion, expected_graduation
  ) values (
    new.id,
    'Mohd Khalid Umar',
    'B.Tech Information Technology',
    'ADGIPS',
    'GGSIPU',
    2028,
    5,
    date '2026-12-28',
    'June/July 2028'
  );

  insert into public.notification_preferences (user_id) values (new.id);

  insert into public.user_skills (user_id, skill) values
    (new.id, 'HTML'), (new.id, 'CSS'), (new.id, 'JavaScript'), (new.id, 'React'),
    (new.id, 'Node.js'), (new.id, 'Express.js'), (new.id, 'MongoDB'), (new.id, 'Python'),
    (new.id, 'SQL'), (new.id, 'Data Science'), (new.id, 'Data Analytics'),
    (new.id, 'Machine Learning'), (new.id, 'Deep Learning'), (new.id, 'Artificial Intelligence'),
    (new.id, 'Generative AI'), (new.id, 'LLM applications');

  insert into public.user_preferences (user_id, preference_key, preference_value) values
    (new.id, 'target_roles',
      '["Software Engineer","SDE Intern","Full Stack Developer","Backend Developer","Frontend Developer","Data Scientist","Data Analyst","Machine Learning Engineer","AI Engineer","Generative AI Engineer","Research Intern","Software Development Intern"]'::jsonb),
    (new.id, 'preferred_locations',
      '["Noida","Gurgaon","Delhi NCR","Bengaluru","Hyderabad","Pune","Mumbai","Chennai","Remote India"]'::jsonb),
    (new.id, 'monitoring_period',
      '{"start":"2026-12-01","end":"2028-07-31"}'::jsonb),
    (new.id, 'semester_timeline',
      '[{"semester":5,"period":"December 2026-January 2027","estimated":true},{"semester":6,"period":"January-May 2027","estimated":true},{"semester":7,"period":"August-December 2027","estimated":true},{"semester":8,"period":"January-May 2028","estimated":true}]'::jsonb);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created_careerradar on auth.users;
create trigger on_auth_user_created_careerradar
  after insert on auth.users
  for each row execute function public.create_careerradar_owner();

alter table public.profiles enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.user_skills enable row level security;
alter table public.user_preferences enable row level security;
alter table public.saved_opportunities enable row level security;
alter table public.applications enable row level security;
alter table public.opportunity_events enable row level security;
alter table public.notification_logs enable row level security;
alter table public.source_registry enable row level security;

drop policy if exists opportunities_authenticated_read on public.opportunities;
create policy opportunities_authenticated_read on public.opportunities
  for select to authenticated using (true);

drop policy if exists profiles_owner_all on public.profiles;
drop policy if exists profiles_owner_select on public.profiles;
create policy profiles_owner_select on public.profiles
  for select to authenticated using (id = (select auth.uid()));

drop policy if exists profiles_owner_update on public.profiles;
create policy profiles_owner_update on public.profiles
  for update to authenticated using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

drop policy if exists notification_preferences_owner_all on public.notification_preferences;
create policy notification_preferences_owner_all on public.notification_preferences
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists user_skills_owner_all on public.user_skills;
create policy user_skills_owner_all on public.user_skills
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists user_preferences_owner_all on public.user_preferences;
create policy user_preferences_owner_all on public.user_preferences
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists saved_opportunities_owner_all on public.saved_opportunities;
create policy saved_opportunities_owner_all on public.saved_opportunities
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists applications_owner_all on public.applications;
create policy applications_owner_all on public.applications
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists opportunity_events_owner_all on public.opportunity_events;
create policy opportunity_events_owner_all on public.opportunity_events
  for all to authenticated using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

drop policy if exists notification_logs_owner_read on public.notification_logs;
create policy notification_logs_owner_read on public.notification_logs
  for select to authenticated using (user_id = (select auth.uid()));

drop policy if exists source_registry_authenticated_read on public.source_registry;
create policy source_registry_authenticated_read on public.source_registry
  for select to authenticated using (true);

grant select on public.opportunities, public.source_registry to authenticated;
grant select, insert, update, delete on
  public.profiles, public.notification_preferences, public.user_skills,
  public.user_preferences, public.saved_opportunities, public.applications,
  public.opportunity_events to authenticated;
grant select on public.notification_logs to authenticated;
grant all on public.opportunities, public.scans, public.notification_logs, public.source_registry
  to service_role;
grant select on public.profiles, public.notification_preferences, public.user_skills,
  public.user_preferences to service_role;
grant usage, select on sequence public.opportunity_events_id_seq to authenticated;
grant usage, select on sequence public.notification_logs_id_seq to service_role;
