begin;

alter table public.job_applications
  add column if not exists salary_currency char(3),
  add column if not exists archived_at timestamptz;

alter table public.resumes
  add column if not exists deleted_at timestamptz;

alter table public.job_applications
  drop constraint if exists salary_currency_valid;

alter table public.job_applications
  add constraint salary_currency_valid
  check (
    salary_currency is null
    or salary_currency ~ '^[A-Z]{3}$'
  );

alter table public.resumes
  alter column deleted_at set default null;

alter table public.notes
  drop constraint if exists notes_has_parent;

alter table public.notes
  drop constraint if exists notes_exactly_one_parent;

alter table public.notes
  add constraint notes_exactly_one_parent
  check (
    (application_id is not null)::integer
    + (company_id is not null)::integer = 1
  );

alter table public.tasks
  drop constraint if exists task_completion_valid;

update public.tasks
set completed_at = coalesce(completed_at, now())
where completed;

update public.tasks
set completed_at = null
where not completed;

alter table public.tasks
  add constraint task_completion_valid
  check (
    (completed and completed_at is not null)
    or (not completed and completed_at is null)
  );

create index if not exists job_applications_user_status_date_idx
  on public.job_applications (user_id, status, application_date desc);

create index if not exists job_applications_user_archived_idx
  on public.job_applications (user_id, archived_at)
  where archived_at is null;

create index if not exists job_applications_next_follow_up_idx
  on public.job_applications (user_id, next_follow_up_date)
  where next_follow_up_date is not null
    and archived_at is null;

create index if not exists status_history_application_changed_idx
  on public.application_status_history (application_id, changed_at desc);

create index if not exists interviews_user_scheduled_idx
  on public.interviews (user_id, scheduled_at);

create index if not exists calendar_events_user_starts_idx
  on public.calendar_events (user_id, starts_at);

create index if not exists tasks_user_due_idx
  on public.tasks (user_id, completed, due_at);

create index if not exists resumes_user_deleted_idx
  on public.resumes (user_id, deleted_at);

create or replace function public.assert_application_owner(
  application_id uuid,
  owner_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if application_id is not null
     and not exists (
       select 1
       from public.job_applications application
       where application.id = public.assert_application_owner.application_id
         and application.user_id = public.assert_application_owner.owner_id
     ) then
    raise exception 'application does not belong to user';
  end if;
end;
$$;

create or replace function public.assert_company_owner(
  company_id uuid,
  owner_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if company_id is not null
     and not exists (
       select 1
       from public.companies company
       where company.id = public.assert_company_owner.company_id
         and company.user_id = public.assert_company_owner.owner_id
     ) then
    raise exception 'company does not belong to user';
  end if;
end;
$$;

create or replace function public.assert_resume_owner(
  resume_id uuid,
  owner_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if resume_id is not null
     and not exists (
       select 1
       from public.resumes resume
       where resume.id = public.assert_resume_owner.resume_id
         and resume.user_id = public.assert_resume_owner.owner_id
         and resume.deleted_at is null
     ) then
    raise exception 'resume does not belong to user';
  end if;
end;
$$;

revoke execute on function public.assert_application_owner(uuid, uuid)
  from public, anon, authenticated;
revoke execute on function public.assert_company_owner(uuid, uuid)
  from public, anon, authenticated;
revoke execute on function public.assert_resume_owner(uuid, uuid)
  from public, anon, authenticated;

create or replace function public.check_application_relations()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_company_owner(new.company_id, new.user_id);
  perform public.assert_resume_owner(new.resume_version_id, new.user_id);
  return new;
end;
$$;

drop trigger if exists job_application_owner_check
  on public.job_applications;

create trigger job_application_owner_check
before insert or update of company_id, resume_version_id, user_id
on public.job_applications
for each row execute procedure public.check_application_relations();

create or replace function public.check_interview_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_application_owner(new.application_id, new.user_id);
  return new;
end;
$$;

drop trigger if exists interview_owner_check on public.interviews;
create trigger interview_owner_check
before insert or update of application_id, user_id
on public.interviews
for each row execute procedure public.check_interview_owner();

create or replace function public.check_calendar_event_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_application_owner(new.application_id, new.user_id);
  return new;
end;
$$;

drop trigger if exists calendar_event_owner_check on public.calendar_events;
create trigger calendar_event_owner_check
before insert or update of application_id, user_id
on public.calendar_events
for each row execute procedure public.check_calendar_event_owner();

create or replace function public.check_task_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_application_owner(new.application_id, new.user_id);
  return new;
end;
$$;

drop trigger if exists task_owner_check on public.tasks;
create trigger task_owner_check
before insert or update of application_id, user_id
on public.tasks
for each row execute procedure public.check_task_owner();

create or replace function public.check_note_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.assert_application_owner(new.application_id, new.user_id);
  perform public.assert_company_owner(new.company_id, new.user_id);
  return new;
end;
$$;

drop trigger if exists note_owner_check on public.notes;
create trigger note_owner_check
before insert or update of application_id, company_id, user_id
on public.notes
for each row execute procedure public.check_note_owner();

alter table public.job_applications force row level security;
alter table public.application_status_history force row level security;
alter table public.companies force row level security;
alter table public.interviews force row level security;
alter table public.calendar_events force row level security;
alter table public.tasks force row level security;
alter table public.resumes force row level security;
alter table public.notes force row level security;
alter table public.profiles force row level security;

drop policy if exists "Users manage own status history"
  on public.application_status_history;

create policy "Users read own status history"
on public.application_status_history
for select
to authenticated
using ((select auth.uid()) = user_id);

revoke insert, update, delete on public.application_status_history
  from authenticated;

revoke select on public.application_status_history
  from anon;

commit;
