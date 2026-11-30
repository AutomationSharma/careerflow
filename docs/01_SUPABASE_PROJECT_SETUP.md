# 1. Create the Supabase Project

## 1.1 Create the project

1. Sign in to Supabase.
2. Select **New project**.
3. Choose or create an organization.
4. Enter:
   - Project name: `careerflow-prod`
   - Database password: generate and store it securely
   - Region: choose the region closest to the real users
5. Create the project.
6. Wait until Supabase reports that the project is ready.

Recommended separate environments:

- `careerflow-dev`
- `careerflow-prod`

## 1.2 Open project settings

In the Supabase left sidebar:

1. Open **Project Settings**.
2. Open **API**.

Copy and keep these values:

```text
Project URL
Publishable key
```

Do not copy the following for frontend or Vercel browser configuration:

```text
Secret key
Service-role key
```

The publishable key is safe to use in Next.js public environment variables.

## 1.3 Confirm the project database

Open **Table Editor**.

The following tables should not exist before the migration:

- `profiles`
- `companies`
- `job_applications`
- `application_status_history`
- `interviews`
- `calendar_events`
- `tasks`
- `resumes`
- `notes`

Stop here until the project dashboard is ready.

