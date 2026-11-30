create type public.application_status as enum (
  'wishlist',
  'applied',
  'screening',
  'interview',
  'assessment',
  'offer',
  'rejected'
);

create type public.work_mode as enum ('remote', 'hybrid', 'on_site');
create type public.employment_type as enum ('full_time', 'part_time', 'contract', 'internship');
create type public.task_priority as enum ('low', 'medium', 'high', 'urgent');
create type public.event_type as enum ('interview', 'follow_up', 'deadline', 'task', 'other');
create type public.interview_status as enum ('scheduled', 'completed', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  headline text,
  location text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  website text,
  industry text,
  location text,
  description text,
  recruiter_name text,
  recruiter_email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.job_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null,
  company_name text not null,
  job_title text not null,
  company_website text,
  job_description text,
  posting_url text,
  location text,
  work_mode public.work_mode,
  employment_type public.employment_type,
  salary_min integer,
  salary_max integer,
  application_date date not null default current_date,
  status public.application_status not null default 'wishlist',
  recruiter_name text,
  recruiter_email text,
  recruiter_phone text,
  resume_version_id uuid,
  notes text,
  next_follow_up_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.application_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.job_applications(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  from_status public.application_status,
  to_status public.application_status not null,
  changed_at timestamptz not null default now()
);

create table public.interviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid references public.job_applications(id) on delete cascade,
  title text not null,
  scheduled_at timestamptz,
  duration_minutes integer,
  location text,
  meeting_url text,
  interviewer_name text,
  interviewer_email text,
  status public.interview_status not null default 'scheduled',
  rounds jsonb not null default '[]'::jsonb,
  checklist jsonb not null default '[]'::jsonb,
  notes text,
  feedback text,
  outcome text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid references public.job_applications(id) on delete set null,
  title text not null,
  event_type public.event_type not null default 'other',
  starts_at timestamptz not null,
  ends_at timestamptz,
  all_day boolean not null default false,
  description text,
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid references public.job_applications(id) on delete set null,
  title text not null,
  description text,
  priority public.task_priority not null default 'medium',
  due_at timestamptz,
  completed boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.resumes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  description text,
  file_path text not null,
  file_name text not null,
  file_size integer,
  mime_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  application_id uuid references public.job_applications(id) on delete cascade,
  company_id uuid references public.companies(id) on delete cascade,
  title text,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint notes_has_parent check (
    application_id is not null or company_id is not null
  )
);

alter table public.job_applications
  add constraint job_applications_resume_fk
  foreign key (resume_version_id) references public.resumes(id) on delete set null;

alter table public.job_applications
  add constraint salary_range_valid
  check (salary_min is null or salary_max is null or salary_min <= salary_max);

alter table public.calendar_events
  add constraint event_range_valid
  check (ends_at is null or ends_at >= starts_at);

create index companies_user_id_idx on public.companies(user_id);
create index job_applications_user_id_idx on public.job_applications(user_id);
create index job_applications_company_id_idx on public.job_applications(company_id);
create index job_applications_status_idx on public.job_applications(status);
create index job_applications_application_date_idx on public.job_applications(application_date);
create index status_history_application_id_idx on public.application_status_history(application_id);
create index interviews_user_id_idx on public.interviews(user_id);
create index interviews_application_id_idx on public.interviews(application_id);
create index calendar_events_user_id_idx on public.calendar_events(user_id);
create index calendar_events_starts_at_idx on public.calendar_events(starts_at);
create index tasks_user_id_idx on public.tasks(user_id);
create index resumes_user_id_idx on public.resumes(user_id);
create index notes_user_id_idx on public.notes(user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
for each row execute procedure public.handle_updated_at();
create trigger companies_updated_at before update on public.companies
for each row execute procedure public.handle_updated_at();
create trigger job_applications_updated_at before update on public.job_applications
for each row execute procedure public.handle_updated_at();
create trigger interviews_updated_at before update on public.interviews
for each row execute procedure public.handle_updated_at();
create trigger calendar_events_updated_at before update on public.calendar_events
for each row execute procedure public.handle_updated_at();
create trigger tasks_updated_at before update on public.tasks
for each row execute procedure public.handle_updated_at();
create trigger resumes_updated_at before update on public.resumes
for each row execute procedure public.handle_updated_at();
create trigger notes_updated_at before update on public.notes
for each row execute procedure public.handle_updated_at();

create or replace function public.track_application_status_change()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  if (tg_op = 'INSERT') then
    insert into public.application_status_history (
      application_id,
      user_id,
      from_status,
      to_status
    ) values (
      new.id,
      new.user_id,
      null,
      new.status
    );
  elsif old.status is distinct from new.status then
    insert into public.application_status_history (
      application_id,
      user_id,
      from_status,
      to_status
    ) values (
      new.id,
      new.user_id,
      old.status,
      new.status
    );
  end if;
  return new;
end;
$$;

create trigger job_application_status_history
  after insert or update of status on public.job_applications
  for each row execute procedure public.track_application_status_change();

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.job_applications enable row level security;
alter table public.application_status_history enable row level security;
alter table public.interviews enable row level security;
alter table public.calendar_events enable row level security;
alter table public.tasks enable row level security;
alter table public.resumes enable row level security;
alter table public.notes enable row level security;

create policy "Users manage own profile" on public.profiles
for all using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Users manage own companies" on public.companies
for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users manage own applications" on public.job_applications
for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users manage own status history" on public.application_status_history
for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users manage own interviews" on public.interviews
for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users manage own calendar events" on public.calendar_events
for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users manage own tasks" on public.tasks
for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users manage own resumes" on public.resumes
for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Users manage own notes" on public.notes
for all using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'resumes',
  'resumes',
  false,
  10485760,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "Users access own resume objects" on storage.objects
for all using (
  bucket_id = 'resumes'
  and (select auth.uid())::text = (storage.foldername(name))[1]
) with check (
  bucket_id = 'resumes'
  and (select auth.uid())::text = (storage.foldername(name))[1]
);
