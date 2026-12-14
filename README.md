# Pagadala's

A responsive light/dark engineering portfolio and private admin workspace for Venkat Pagadala. Built with Next.js App Router, TypeScript, Tailwind CSS, Supabase, GitHub's REST API, and Resend.

The site includes [`/privacy`](./app/privacy/page.tsx) and [`/terms`](./app/terms/page.tsx). This repository is all rights reserved; see [`LICENSE`](./LICENSE). No general reuse license is granted.

## Features

- Server-rendered portfolio with public Supabase projects, roadmap, and document metadata.
- Dedicated technical deep dives for featured projects, with architecture and technology details.
- Engineering-principle cards explain the product, AI, integration, agent, security, and forward-deployed thinking behind the work without duplicating project deep dives.
- The roadmap includes clearly labeled discovery concepts for RAG, MCP, multi-agent workflows, AI evaluation, and FDE delivery.
- The hero pairs original, locally served orbital artwork with interactive RAG, MCP, and multi-agent nodes that link to their downloadable blueprints and the full roadmap.
- The document vault offers downloadable concept blueprints alongside administrator-published documents.
- All public GitHub repositories shown with five concise, project-focused overview points; stack/language details are kept out of the explanations.
- Contact-form project selection includes all available public GitHub repositories and records the selected repository in each inquiry.
- Public contact details are editable by the administrator from the Contact profile tab; visitors can submit project inquiries with optional company, phone, and business-stage details.
- Persistent light/dark themes with a visual AI systems map, layered theme-aware surfaces, a header-integrated theme switch, and an accessible page scroll-progress indicator.
- Contact inquiries validated with Zod, database constraints, a per-email rate limit, a submission reference, and optional Resend notifications.
- Protected admin area for featured projects, roadmap items, documents, inquiries, and the public contact profile.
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

2. In your Supabase dashboard, open **Project Settings → API** (or **API Keys**) and copy the project URL and public anon/publishable key. Then copy `.env.example` to `.env.local` and fill in the values:

   ```bash
   cp .env.example .env.local
   ```

   Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`), `NEXT_PUBLIC_SITE_URL` (`http://localhost:3000` for local development), and `GITHUB_USERNAME`. The contact form and contact-profile editor cannot save until Supabase is configured. Never put the service-role key in this file, expose it to the browser, or commit it.

3. In the Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql). This creates or updates the tables (including the public contact profile and expanded inquiry fields), indexes, constraints, inquiry rate-limit trigger, RLS policies, public document bucket, and the initial medicine-application project. Re-run it for an existing database to add the new contact fields.

4. Create the administrator and any read-only accounts in Supabase Authentication (email/password). Grant only the administrator account the protected `admin` app-metadata role using a one-time service-role operation:

   ```bash
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key npm run admin:grant -- venkat@example.com
   ```

   Set `SUPABASE_SERVICE_ROLE_KEY` only in your local shell for this command or in a secret manager. It is not a runtime application variable and must never use a `NEXT_PUBLIC_` prefix. The script updates only the matching Auth user's `app_metadata`. Users with `app_metadata.role = "admin"` can manage the dashboard; other authenticated users can sign in to view it read-only.

   If the script cannot find an account that is visible in **Authentication → Users**, get its UUID with `select id from auth.users where lower(email) = lower('admin@example.com');` in the SQL Editor, then pass that UUID to `npm run admin:grant -- <user-uuid>`.

   For password recovery, open **Authentication → URL Configuration** in Supabase and add `http://localhost:3000/admin/reset-password` to the redirect URL allowlist. Add the equivalent `https://your-domain/admin/reset-password` URL for production. Set `NEXT_PUBLIC_SITE_URL` to the exact public site origin in the production environment and redeploy. Configure custom SMTP under Supabase Auth settings for reliable delivery of reset emails.

5. To send contact alerts, set `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, and a Resend-verified `CONTACT_FROM_EMAIL`. If these are omitted, contact requests are still stored and the form explicitly reports that email notifications are unavailable. If the Supabase variables are missing, inquiries are not saved and the form offers a GitHub contact fallback.

6. Start the development server:

   ```bash
   npm run dev
   ```

   Visit `http://localhost:3000`. Sign in at `/admin/login`; use **Forgot password?** if you need to reset the Supabase account password. After signing in, open **Contact profile** to enter and save the public email, phone, LinkedIn URL, and response-time details you want to display.

   In **Admin workspace → Projects**, use **Import GitHub repos as drafts** to add missing public repositories to Supabase. Imported projects remain unpublished until you edit them and select **Publish as featured**. Existing project URLs or slugs are skipped to avoid overwriting your content.

## Deploy to Vercel (automatic HTTPS)

1. Push this project to a GitHub repository under your account.
2. Choose **Add New → Project** in [Vercel](https://vercel.com/new), import the repository, and select **Deploy**. Next.js settings are detected automatically; no custom build command is needed. This is the one-click Git import/deploy workflow.
3. Add the public Supabase URL and anon key, `GITHUB_USERNAME`, and Resend settings (if used) under **Project → Settings → Environment Variables**. Redeploy after adding or changing variables. Do **not** add the service-role key as an application runtime variable.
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
- Admin routes require a verified Supabase session. Admin-role users can manage projects, the roadmap, documents, and inquiries; other authenticated users can view all dashboard sections but cannot make changes.
- Public document metadata and objects are intentionally readable; writes/removals are admin-only.
- Contact inserts are validated in the API and database, and capped at five per email address per hour. This is a per-email abuse control, not a substitute for edge/network-level bot protection.
- External links use `noopener noreferrer`. User-provided text is rendered as text; no raw HTML rendering is used.
- A per-response nonce-based CSP is set in `middleware.ts`; this lets Next.js nonce its hydration scripts without allowing arbitrary inline scripts in production. Development alone enables the eval/inline-style support required by the Next.js dev runtime. Other security response headers are configured in `next.config.mjs`.
