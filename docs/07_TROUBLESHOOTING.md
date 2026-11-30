# 7. Troubleshooting

## Signup redirects to check-email but no email arrives

Check:

1. Supabase Authentication email settings.
2. Spam folder.
3. SMTP or default email provider configuration.
4. Callback URL configuration.
5. Confirmed sender domain.

## Login works but dashboard is empty

Check:

1. The migrations ran successfully.
2. RLS is enabled.
3. The authenticated user ID matches `job_applications.user_id`.
4. Browser cookies contain the Supabase session.
5. The browser environment variables use the correct project URL.

## “Invalid API key”

Use:

```text
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

Do not use:

- Database password
- Secret key
- JWT secret
- Anonymous key from an unrelated project

Confirm the URL and key belong to the same Supabase project.

## “User from sub claim in JWT does not exist”

This can occur after switching local environment values to another Supabase
project while stale cookies remain.

Clear cookies for `localhost`, restart Next.js, and log in again.

## “RLS policy violation”

Confirm:

1. The request uses an authenticated Supabase session.
2. `user_id` equals `auth.uid()`.
3. The profile, application, or parent entity belongs to the same user.
4. Cross-row triggers did not identify an ownership mismatch.

## Application references are rejected

An application cannot reference:

- Another user's company.
- Another user's resume.

An interview, calendar event, task, or note cannot reference another user's
application or company.

## Redirect URI mismatch

Confirm the exact callback URL is registered in Supabase:

```text
http://localhost:3000/auth/callback
https://YOUR-PRODUCTION-DOMAIN/auth/callback
```

Also confirm callback links use the deployed origin.

## “PKCE code verifier not found in storage”

This occurs when a confirmation link is opened in a different browser or an
email app's embedded browser that does not share the signup browser's cookies.

After `/auth/confirm` is deployed:

1. In Supabase, update the Confirm signup and Reset password email templates as
   shown in [Authentication URL setup](./03_AUTHENTICATION_URLS.md).
2. Ensure `https://YOUR-PRODUCTION-DOMAIN/auth/confirm` is in the allowed
   redirect URLs.
3. Use a newly sent confirmation or reset email. Existing links keep their old
   format and may expire or already be consumed.

## Vercel build succeeds but login fails

Check Vercel:

1. Both public environment variables exist.
2. Values were added to Production.
3. The project was redeployed after changing variables.
4. The production Supabase callback URL exists.
5. The Supabase Site URL matches the final domain.

## Runtime database migration error

Stop and save the exact:

- Migration filename
- SQL error message
- Line or object that failed

Do not rerun destructive SQL manually.
