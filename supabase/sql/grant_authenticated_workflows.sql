-- Run once in the Supabase SQL Editor if the project reports permission denied.
-- These grants make the tables reachable through the Data API; existing RLS
-- policies still restrict authenticated users to rows they own.
begin;

grant usage on schema public to authenticated;

grant select, insert, update, delete
  on table public.job_applications,
            public.companies,
            public.interviews,
            public.calendar_events,
            public.tasks,
            public.resumes
  to authenticated;

grant select on table public.application_status_history to authenticated;

commit;
