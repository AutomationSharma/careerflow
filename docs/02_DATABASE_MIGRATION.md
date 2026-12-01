# 2. Apply the Database Migration

Run both migrations in the Supabase SQL Editor, in this exact order.

## 2.1 Open the SQL Editor

1. Open the Supabase project.
2. Select **SQL Editor**.
3. Select **New query**.

## 2.2 Apply the base migration

Open this repository file after pulling the latest changes:

```text
supabase/migrations/202611290001_phase2_auth.sql
```

Copy the complete file contents into the SQL Editor and run it. The status
history trigger function must close its conditional with `end if;`.

Expected result:

- Tables are created.
- Authentication trigger is created.
- Updated-at triggers are created.
- Status-history trigger is created.
- RLS is enabled.
- The private `resumes` bucket is created.

If the SQL reports that an object already exists, stop and send the exact SQL
error. The query may have partially applied before an error, depending on how
it was submitted. Check Table Editor before rerunning; this base migration is
not designed to be re-run against a partially created schema.

## 2.3 Apply the hardening migration

Open this repository file:

```text
supabase/migrations/202611300001_hardened_careerflow.sql
```

Copy the complete file contents into the SQL Editor and run it.

Expected result:

- `salary_currency` is added.
- `archived_at` is added.
- `deleted_at` is added.
- Ownership helper triggers are created.
- Performance indexes are created.
- RLS is forced on private tables.
- Status history becomes read-only for authenticated users.

## 2.4 Verify tables

In **Table Editor**, confirm these tables exist:

```text
profiles
companies
job_applications
application_status_history
interviews
calendar_events
tasks
resumes
notes
```

## 2.5 Verify RLS

In **Table Editor**, open each table and confirm that **RLS is enabled**.

For an explicit SQL check, run:

```sql
select
  schemaname,
  tablename,
  rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in (
    'profiles',
    'companies',
    'job_applications',
    'application_status_history',
    'interviews',
    'calendar_events',
    'tasks',
    'resumes',
    'notes'
  )
order by tablename;
```

Every returned `rowsecurity` value must be `true`.

## 2.6 Verify the profile trigger

Run:

```sql
select
  evt.oid::regprocedure as trigger,
  cls.relname as table_name
from pg_trigger evt
join pg_class cls on cls.oid = evt.tgrelid
where not evt.tgisinternal
  and cls.relname in ('users', 'job_applications')
order by cls.relname;
```

The profile trigger can also be verified later after a test signup.

## 2.7 Grant authenticated access for the Data API

The database tables use RLS to restrict each signed-in user to their own
records. The Data API also requires table privileges; if the application shows
`permission denied`, run
[`supabase/sql/grant_authenticated_workflows.sql`](../supabase/sql/grant_authenticated_workflows.sql)
once in the SQL Editor. It grants the authenticated role only and does not
grant access to `anon` or disable RLS.

*** Add File: /Users/amar_sharma/careerflow/docs/03_AUTHENTICATION_URLS.md
# 3. Configure Supabase Authentication URLs

## 3.1 Open URL Configuration

In Supabase:

1. Open **Authentication**.
2. Open **URL Configuration**.

## 3.2 Add local redirect URL

Add:

```text
http://localhost:3000/auth/callback
```

## 3.3 Add password reset callback

For local development:

```text
http://localhost:3000/auth/callback?next=/auth/reset-password
```

## 3.4 Add a production callback

After Vercel provides a production domain, add:

```text
https://YOUR-PRODUCTION-DOMAIN/auth/callback
```

For a Vercel preview domain, add the preview callback too if preview login is
required:

```text
https://YOUR-PREVIEW-DOMAIN/auth/callback
```

## 3.5 Configure the Site URL

Set the Site URL to:

```text
http://localhost:3000
```

during local development.

Before production launch, replace it with:

```text
https://YOUR-PRODUCTION-DOMAIN
```

## 3.6 Configure email confirmation

In **Authentication → Email Templates**, confirm that:

- Confirmation emails are enabled.
- Password reset emails are enabled.
- The sender configuration is valid.
- The callback link points to the configured Supabase redirect URLs.

Stop if no email provider is configured for production. Supabase's development
email delivery may be limited.
