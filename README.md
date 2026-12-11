# Snap & Snack Queue

A focused registration and queue management web app built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and Supabase.

## What It Does

- **Operator Login (`/login`)**: PIN-protected operator access using signed HMAC-SHA256 session cookies (`SESSION_SECRET`) with lockout and rate limiting.
- **Queue Board (`/admin/queue`)**: Live queue management for the active event. Operators can add walk-in guests (with on-screen QR code and ticket link), call next, manually start/finish/remind/cancel guests, and keep `alert_logs` records.
- **Event Setup (`/admin/setup`)**: Create, edit, activate (one `ACTIVE` event at a time), close, and delete events, view the registration form URL, and send test emails.
- **Registration Intake (`/api/intake`)**: HMAC-SHA256 signed webhook for Google Form + Apps Script submissions with Zod validation, IP rate limiting, idempotent guest creation, and ticket email delivery (`lib/email.ts`).
- **Guest Ticket (`/guest?token=...`)**: Personal mobile status page showing queue number, live status, estimated wait time, auto-refresh, and self-cancellation.

## Environment Variables

Copy `.env.example` to `.env.local` and provide values for:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `INTAKE_WEBHOOK_SECRET`
- `NEXT_PUBLIC_REGISTRATION_FORM_URL`
- `SMTP_USER`
- `SMTP_PASS`
- `EMAIL_FROM`
- `RESEND_API_KEY`
- `NEXT_PUBLIC_APP_URL`
- `OPERATOR_PIN`
- `SESSION_SECRET`
- `SESSION_HOURS`

## Database Setup (Supabase)

1. Create a new empty Supabase project.
2. Open the **SQL Editor** in your Supabase dashboard.
3. Paste the contents of [`supabase/queue-only-schema.sql`](supabase/queue-only-schema.sql) and run it.
4. This creates `events`, `guests`, `queue_entries`, and `alert_logs` with `ON DELETE CASCADE`, unique constraints, partial unique indexes (`ACTIVE` event and `IN_PROGRESS` guest per event), and Row Level Security enabled with no public policies.

## Local Development

```bash
npm install
npm run dev
```

Run typechecking, tests, and production build:

```bash
npx tsc --noEmit
npm test
npm run build
```

## Deploy to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in **Vercel** (`New Project`).
3. Add all environment variables from `.env.example` in **Project Settings → Environment Variables** (set `NEXT_PUBLIC_APP_URL` to your production `https://...` URL).
4. Deploy. Vercel builds and serves the Next.js App Router app automatically.

## Google Form + Apps Script Webhook Setup

Use the ready-to-paste script at [`docs/apps-script-registration.gs`](docs/apps-script-registration.gs).

1. Create a Google Form with questions titled **Full name** and **Email**.
2. In the Form, open the three-dots menu → **Script editor** and paste [`docs/apps-script-registration.gs`](docs/apps-script-registration.gs).
3. Update `SITE_URL` at the top of the script to your deployed URL.
4. In Apps Script **Project Settings → Script Properties**, add `INTAKE_WEBHOOK_SECRET` matching your `.env.local` / Vercel value.
5. In Apps Script **Triggers**, add an installable trigger for `onFormSubmit` (**From form → On form submit**).
6. Run `testSubmit()` from the editor to verify the endpoint.
