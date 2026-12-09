# Swift Agencies

Marketing site and client portal for Swift Agencies (Next.js 16, Better Auth, Postgres).

## Deploy on Vercel

1. Import this repo in Vercel (framework: Next.js, package manager: pnpm are detected automatically).
2. In the project's **Storage** tab, add a **Neon** Postgres database and connect it to all environments. This sets `DATABASE_URL`.
3. In **Settings → Environment Variables**, add `BETTER_AUTH_SECRET` (any random 32+ character string, e.g. `openssl rand -base64 32`).
4. Redeploy. The build runs `scripts/setup-db.mjs` first, which creates all tables automatically.
5. If you add a custom domain (e.g. `swiftagencies.ai`), also set `BETTER_AUTH_URL=https://swiftagencies.ai` and redeploy.

## Local development

```bash
cp .env.example .env.local   # fill in DATABASE_URL and BETTER_AUTH_SECRET
pnpm install
pnpm db:setup
pnpm dev
```

## What's where

- `/configure` saves a brief (company + order) via `app/api/onboarding`.
- `/contact` saves a lead via `app/api/contact`.
- `/sign-in` signs in or creates a client login (email + password); `/account` lists briefs saved under that email.
- Database tables: Better Auth's own tables are created by its migration planner; app tables are in `db/schema.sql`.
