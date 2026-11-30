# CareerFlow Production Setup Guide

This guide contains the manual steps needed to make CareerFlow dynamic with
Supabase authentication and persistent PostgreSQL data.

Read the files in this order:

1. [Supabase project setup](./01_SUPABASE_PROJECT_SETUP.md)
2. [Database migration](./02_DATABASE_MIGRATION.md)
3. [Authentication URLs](./03_AUTHENTICATION_URLS.md)
4. [Local environment](./04_LOCAL_ENVIRONMENT.md)
5. [Vercel deployment](./05_VERCEL_DEPLOYMENT.md)
6. [Verification and testing](./06_VERIFICATION.md)
7. [Troubleshooting](./07_TROUBLESHOOTING.md)

## Stop points

Stop after each step and complete the verification listed in that file.

Do not add the Supabase secret key or service-role key to Next.js browser
code or to any `NEXT_PUBLIC_*` environment variable.

## Required values

From the Supabase project dashboard, collect:

- Project URL
- Publishable key

Never copy the secret key into the application setup.

