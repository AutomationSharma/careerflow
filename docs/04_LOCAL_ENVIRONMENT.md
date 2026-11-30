# 4. Configure the Local Environment

## 4.1 Create the local environment file

Create `.env.local` in the repository root if it does not exist.

Copy the following structure:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR-PUBLISHABLE-KEY
```

Paste only the real values from Supabase **Project Settings → API**.

Do not paste:

```dotenv
SUPABASE_SECRET_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

Those values belong only on a secured server when a future server-only feature
explicitly requires them.

## 4.2 Restart Next.js

Stop the existing development server and run:

```bash
npm install
npm run dev
```

Open:

```text
http://localhost:3000
```

## 4.3 Confirm no environment leak

In browser developer tools, open the application and confirm the network data
does not display:

- Secret key
- Service-role key
- Supabase database password

Do not commit `.env.local`.

