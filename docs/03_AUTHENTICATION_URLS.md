# 3. Configure Supabase Authentication URLs

## 3.1 Open URL Configuration

In Supabase:

1. Open **Authentication**.
2. Open **URL Configuration**.

## 3.2 Add local redirect URL

Add:

```text
http://localhost:3000/auth/callback
http://localhost:3000/auth/confirm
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
https://YOUR-PRODUCTION-DOMAIN/auth/confirm
```

For a Vercel preview domain, add the preview callback too if preview login is
required:

```text
https://YOUR-PREVIEW-DOMAIN/auth/callback
https://YOUR-PREVIEW-DOMAIN/auth/confirm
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

## 3.7 Use token-hash links for email verification across browsers

The app's `/auth/confirm` endpoint verifies Supabase token hashes directly.
This avoids the PKCE verifier error when an email link opens in another browser
or in an email app's embedded browser.

In **Authentication → Email Templates → Confirm signup**, set the email link
to:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email">
  Confirm your email
</a>
```

In **Authentication → Email Templates → Reset password**, set the email link
to:

```html
<a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/auth/reset-password">
  Reset your password
</a>
```

The Supabase Site URL must match the environment being tested. For production,
use the Vercel production URL, for example:

```text
https://careerflow-neon.vercel.app
```

If the code change has not been deployed yet, keep using the existing template
until the new deployment is live.

Stop if no email provider is configured for production. Supabase's development
email delivery may be limited.
