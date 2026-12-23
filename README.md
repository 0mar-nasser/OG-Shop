# OG Upgrade

OG Upgrade is an Arabic-first fashion and fragrance e-commerce experience built with Next.js. It includes a storefront, product discovery, cart and wishlist flows, customer accounts, Cash on Delivery, Stripe Checkout, and an admin workspace for catalog operations.

## Features

- Responsive storefront with collections, search, filters, product details, reviews, cart, and wishlist.
- Customer registration/login backed by PostgreSQL and secure HttpOnly sessions.
- Stripe Checkout and Cash on Delivery order flows.
- Stripe webhook handling with idempotent payment state transitions.
- Admin catalog management, image upload, orders, coupons, customers, and analytics screens.

## Stack and architecture

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4.
- PostgreSQL with Prisma 7 and the `@prisma/adapter-pg` driver adapter.
- Stripe server SDK for Checkout and webhook verification.
- Route Handlers under `src/app/api` contain server-side mutations and integrations.
- Shared server services live in `src/lib`; UI state is handled by React contexts in `src/context`.

## Local setup

1. Install Node.js 20+ and PostgreSQL.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env.local` and fill in the database, server authentication, and Stripe test values. Never expose server secrets with a `NEXT_PUBLIC_` prefix.
4. Validate and synchronize the database:

   ```bash
   npx prisma validate
   npx prisma migrate dev --name initial_schema
   npx prisma generate
   npx prisma db seed
   ```

   If an existing database is already in use, inspect it with `npx prisma migrate status` and create a reviewed migration. Do not reset a production database.

5. Start development:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

## Stripe local webhooks

```bash
stripe login
stripe listen --forward-to http://localhost:3000/api/webhooks/stripe
```

Copy the printed `whsec_...` value into `STRIPE_WEBHOOK_SECRET` and restart Next.js. Use Stripe test cards only. The webhook endpoint is `/api/webhooks/stripe`.

## Admin access

Admin login is server-verified. Configure `ADMIN_EMAIL` and either a securely generated `ADMIN_PASSWORD_HASH` or the server-only `ADMIN_SECRET` for a local transition setup. Do not use demo passwords or commit secrets. Admin mutations require the HttpOnly admin session cookie.

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run start
npx tsc --noEmit
```

## Deployment notes

- Set all environment variables in the hosting provider, including a production `AUTH_SECRET`.
- Run reviewed Prisma migrations with `npx prisma migrate deploy` during deployment.
- Configure the Stripe production webhook URL and production signing secret.
- Replace local `public/uploads` with durable object storage before using multiple instances or serverless deployments.
- Use HTTPS in production so secure cookies are enforced.
