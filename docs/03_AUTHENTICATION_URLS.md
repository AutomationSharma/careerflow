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
