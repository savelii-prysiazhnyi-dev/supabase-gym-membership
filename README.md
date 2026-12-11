# IronPulse — Gym Membership Platform

A full-stack athletic club membership and operations platform built with **Next.js App Router**, **TypeScript**, **Tailwind CSS v4**, **Supabase** (PostgreSQL, Storage, and SQL RPCs), **Clerk Authentication**, and **Stripe Payments**.

## Features

- **Public Club Landing Page:** Live membership tiers loaded from Supabase PostgreSQL.
- **Role-Based Member & Admin Portals:**
  - **Members:** View active pass & remaining cycle progress, compare billing cadences (Monthly, Quarterly, 6-Month, Annual), complete checkout via Stripe `<PaymentElement />`, and review billing history.
  - **Admins:** Real-time KPI analytics via Supabase PostgreSQL RPC (`users_reports()`), full CRUD for membership plans with Supabase Storage image uploads, subscription ledger, paying customers directory, and user role management.
- **Server-Side Security:** Pricing calculations and admin mutations are validated on the server inside Next.js Server Actions.

## Tech Stack

- **Framework:** Next.js 16 (App Router + Server Actions) · React 19 · TypeScript 5.9
- **Styling:** Tailwind CSS 4 · Lucide Icons
- **Database & Storage:** Supabase (`@supabase/supabase-js`)
- **Authentication:** Clerk (`@clerk/nextjs`)
- **Payments:** Stripe (`stripe`, `@stripe/stripe-js`, `@stripe/react-stripe-js`)
- **State:** Zustand

---

## Local Setup

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Configure Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the entire contents of [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
   - Creates `user_profiles`, `plans`, and `subscriptions` tables with foreign keys & indexes.
   - Creates the `users_reports()` PostgreSQL RPC function for admin metrics.
   - Creates the public `plan-images` Storage bucket and seeds 3 starter plans.
3. Go to **Project Settings → API** and copy:
   - **Project URL** → `SUPABASE_URL`
   - **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY`

### 3. Configure Clerk Authentication

1. Create a free application at [clerk.com](https://clerk.com) with **Email + Password** enabled.
2. Go to **Configure → API Keys** and copy:
   - **Publishable key** → `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - **Secret key** → `CLERK_SECRET_KEY`

### 4. Configure Stripe (Test Mode)

1. Create a free account at [dashboard.stripe.com](https://dashboard.stripe.com) and enable **Test mode** (top-right toggle).
2. Go to **Developers → API keys** and copy:
   - **Publishable key (`pk_test_...`)** → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - **Secret key (`sk_test_...`)** → `STRIPE_SECRET_KEY`

### 5. Create `.env.local`

Copy the template and fill in your credentials:

```bash
cp .env.example .env.local
```

### 6. Run the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Promoting Your First Admin

Sign up once through `/sign-up`, then run this query in the **Supabase SQL Editor**:

```sql
update public.user_profiles
set is_admin = true
where email = 'your-email@example.com';
```

Refresh `/account` to access the Admin Console.

---

## Deploying to Vercel

1. Import the repository into [Vercel](https://vercel.com) (`vercel.json` is pre-configured for `pnpm`).
2. Add all variables from `.env.example` under **Project Settings → Environment Variables**.
3. Deploy — Next.js App Router, Server Actions, and Clerk middleware work out of the box.
