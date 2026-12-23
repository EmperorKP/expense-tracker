# KP Expense Tracker

Personal expense tracker built with Next.js 14, Clerk authentication,
Drizzle ORM, and a Neon Postgres database. Create budgets, log expenses
against them, and see spend totals on a dashboard with charts.

Live demo: https://kp-expense-tracker.vercel.app

## How it works

- **Auth:** Clerk (`@clerk/nextjs`). The dashboard routes are protected by
  Clerk middleware; `/` is public.
- **Data:** All database access runs on the server through Next.js server
  actions (`app/actions.js`), which resolve the signed-in user with Clerk
  and scope every query to that user's budgets. The database connection
  string is server-only (`DATABASE_URL`, no `NEXT_PUBLIC_` prefix) and is
  never shipped to the browser.
- **Schema:** `budgets` and `expenses` tables defined in `utils/Schema.jsx`
  (Drizzle), stored in Neon Postgres.

## Run locally

```bash
npm install
```

Create `.env.local` (never commit it — `.env*` is gitignored) with:

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
DATABASE_URL=   # Neon Postgres connection string, server-only
```

Then:

```bash
npm run db:push   # create tables in Neon
npm run dev
```

Open http://localhost:3000.

## Deploy

Deployed on Vercel. Set the same environment variables in the Vercel
project settings (Production), then redeploy. `DATABASE_URL` and
`CLERK_SECRET_KEY` must only ever live in Vercel env vars / `.env.local`,
never in the repo.
