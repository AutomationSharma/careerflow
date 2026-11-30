# 5. Deploy to Vercel

## 5.1 Import the repository

1. Open Vercel.
2. Import the GitHub repository.
3. Choose the repository containing CareerFlow.
4. Use the detected Next.js framework settings.
5. Do not deploy until the database and local environment are verified.

## 5.2 Add environment variables

In Vercel:

1. Open **Project Settings → Environment Variables**.
2. Add:

```text
NEXT_PUBLIC_SUPABASE_URL
```

Value:

```text
https://YOUR-PROJECT-REF.supabase.co
```

Add:

```text
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
```

Value:

```text
YOUR-PUBLISHABLE-KEY
```

Add both variables to:

- Production
- Preview
- Development

Do not add a secret key, service-role key, or database password.

## 5.3 Deploy

Run a deployment.

After deployment, copy the final production URL, for example:

```text
https://careerflow.vercel.app
```

## 5.4 Return to Supabase

Add the deployed callback URL:

```text
https://careerflow.vercel.app/auth/callback
```

Set Supabase's Site URL to:

```text
https://careerflow.vercel.app
```

If the Vercel project uses a custom domain, use that domain instead.

## 5.5 Redeploy after auth URL changes

Authentication URL changes do not usually require a Vercel rebuild, but
redeploy if environment variables were changed.

