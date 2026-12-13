# Pagadala's

A dark, responsive engineering portfolio and private admin workspace for Venkat Pagadala. Built with Next.js App Router, TypeScript, Tailwind CSS, Supabase, GitHub's REST API, and Resend.

The site includes [`/privacy`](./app/privacy/page.tsx) and [`/terms`](./app/terms/page.tsx). This repository is all rights reserved; see [`LICENSE`](./LICENSE). No general reuse license is granted.

## Features

- Server-rendered portfolio with public Supabase projects, roadmap, and document metadata.
- Dedicated technical deep dives for featured projects, with architecture and technology details.
- GitHub repositories fetched server-side and cached for one hour.
- Persistent light/dark themes and an accessible page scroll-progress indicator.
- Contact inquiries validated with Zod, database constraints, a per-email rate limit, a submission reference, and optional Resend notifications.
- Protected admin area for featured projects, roadmap items, documents, and inquiries.
- Supabase Storage uploads restricted to PDFs and Markdown up to 10 MB.
- HTTP security headers, server-side input validation, Supabase RLS, and admin-role checks.

## Requirements

- Node.js 20.9+
- A Supabase project
- A GitHub account or public username (the default is `PagadalaVenkateswarlu`)
- A Resend account/API key for email alerts (optional)

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in the Supabase project URL, anon key, admin email, and GitHub username. `ADMIN_EMAIL` and `NEXT_PUBLIC_ADMIN_EMAIL` must match. Never expose the Supabase service-role key to the browser or commit it.

3. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql). This creates the tables, indexes, constraints, inquiry rate-limit trigger, RLS policies, public document bucket, and the initial medicine-application project.

4. Create the administrator in Supabase Authentication (email/password). Grant that account the protected `admin` app-metadata role using a one-time service-role operation:

   ```bash
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key npm run admin:grant -- venkat@example.com
   ```

   Set `SUPABASE_SERVICE_ROLE_KEY` only in your local shell for this command or in a secret manager. It is not a runtime application variable and must never use a `NEXT_PUBLIC_` prefix. The script updates only the matching Auth user's `app_metadata`; both middleware and RLS require the role and the configured admin email.

5. To send contact alerts, set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and a Resend-verified `CONTACT_FROM_EMAIL`. If these are omitted, contact requests are still stored and the form explicitly reports that email notifications are unavailable.

6. Start the development server:

   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000`. Sign in at `/admin/login`.

## Deploy to Vercel (automatic HTTPS)

1. Push this project to a GitHub repository under your account.
2. Choose **Add New → Project** in [Vercel](https://vercel.com/new), import the repository, and select **Deploy**. Next.js settings are detected automatically; no custom build command is needed. This is the one-click Git import/deploy workflow.
3. Add the public Supabase URL and anon key, `GITHUB_USERNAME`, `ADMIN_EMAIL`, `NEXT_PUBLIC_ADMIN_EMAIL`, and Resend settings (if used) under **Project → Settings → Environment Variables**. Redeploy after adding or changing variables. Do **not** add the service-role key as an application runtime variable.
4. Add the deployed domain to Supabase Auth's allowed redirect URLs if you enable OAuth or email redirects. Password sign-in is used by this app.
5. Vercel provisions and renews HTTPS certificates for Vercel domains and supported custom domains automatically. The application also sends HSTS and related security headers; use the HTTPS URL for production.

Apply the SQL schema and grant the administrator role before relying on the admin dashboard in production. Keep the service-role key private and rotate it if it is ever exposed.

## Validation

```bash
npm run typecheck
npm run lint
npm run build
```

## Security notes

- Public clients use only the Supabase anon key. Server APIs use the user's authenticated Supabase session and RLS, not a service-role bypass.
- Admin routes require a verified Supabase session, matching `ADMIN_EMAIL`, and `app_metadata.role = "admin"`.
- Public document metadata and objects are intentionally readable; writes/removals are admin-only.
- Contact inserts are validated in the API and database, and capped at five per email address per hour. This is a per-email abuse control, not a substitute for edge/network-level bot protection.
- External links use `noopener noreferrer`. User-provided text is rendered as text; no raw HTML rendering is used.
- A per-response nonce-based CSP is set in `middleware.ts`; this lets Next.js nonce its hydration scripts without allowing arbitrary inline scripts in production. Development alone enables the eval/inline-style support required by the Next.js dev runtime. Other security response headers are configured in `next.config.mjs`.
