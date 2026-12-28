# bioERGOtech Foundation

The official website and member portal for the bioERGOtech Foundation, built
with Next.js (App Router) and TypeScript, styled with Tailwind CSS and a
custom design system, and powered by Supabase for authentication and data.

## Tech stack

- **Framework:** [Next.js 16](https://nextjs.org) (App Router) with React 19
- **Language:** TypeScript
- **Styling:** [Tailwind CSS](https://tailwindcss.com) with an editorial
  scientific-journal design system in `app/globals.css` and
  `tailwind.config.ts` (`Newsreader`, `Public Sans`, and `IBM Plex Mono` via
  `next/font/google`, warm paper `#F3EEE3`, deep ink `#171714`, deep teal
  `#00665F` on light surfaces, `#2EC4B6` on dark surfaces, and terracotta
  `#A33A20` for metadata and callouts)
- **UI components:** [shadcn/ui](https://ui.shadcn.com/) and
  [lucide-react](https://lucide.dev) icons
- **Auth and database:** [Supabase](https://supabase.com) via `@supabase/ssr`
- **Email:** [Resend](https://resend.com)
- **Document generation:** `docx`, `pptxgenjs`, `jspdf`, `qrcode` for
  certificates and exports
- **Maps:** Leaflet

## Project structure

```
app/                 Next.js App Router pages and API routes
  about-us/          Foundation pages (about, careers, contact, join-us, ...)
  articles/          Articles and newsletters
  auth/              Login, sign-up, password reset flows
  courses/           Course pages
  eventi/            Events and registration
  member-portal/     Authenticated member area
  protected/         Auth-gated routes
  api/               Route handlers (apply, contact, courses, events,
                     newsletter, webhooks, cron, ...)
components/          Shared React components
lib/
  supabase/          Supabase client, server, and proxy helpers
  eventi/            Event registration, email, and admin helpers
  certificate/       Certificate generation
supabase/
  migrations/        SQL migrations (profiles, membership, benefits, events)
public/              Static assets
```

## Getting started

### Prerequisites

- Node.js 20 or later
- A [Supabase project](https://database.new)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
```

Both values can be found in your
[Supabase project's API settings](https://supabase.com/dashboard/project/_?showConnect=true).
You can use either the new **publishable** key or the legacy **anon** key for
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Depending on the features you run locally, you may also need keys for Resend
and any webhook integrations. Add them to `.env.local` as required.

### 3. Apply database migrations

The SQL migrations under `supabase/migrations` define the profiles, membership
applications, member benefits, and event registration tables. Apply them to
your Supabase project using the
[Supabase CLI](https://supabase.com/docs/guides/local-development) or the SQL
editor in the dashboard.

### 4. Run the development server

```bash
npm run dev
```

The site runs on [localhost:3000](http://localhost:3000/).

## Scripts

| Command         | Description                       |
| --------------- | --------------------------------- |
| `npm run dev`   | Start the development server      |
| `npm run build` | Build the production bundle       |
| `npm run start` | Run the production build          |
| `npm run lint`  | Lint the project with ESLint      |

## Volunteers (`/volontari`)

An Italian page with an 18+ application form: the Foundation is looking for
up to 8 volunteers, announced from the stage on 10 December 2026 with a slide
whose QR code opens `/volontari?da=qr`; the email the President sends to his
contacts uses `?da=email`. The certificate emails do not carry the call: their
recipients (mostly minors) never opted in to news about other initiatives.
The page is `noindex`, Italian (`LinguaItaliana`) and does not depend on the
event archive switch.

- Rules and texts: `lib/volontari.ts` (shared by page and server).
- `POST /api/volontari`: honeypot, loose per-IP limit, service-role insert
  into `volontari_candidature`, confirmation to the applicant and a notice to
  info@bioergotech.org (reply goes to the applicant).
- `GET /api/volontari/admin/export`: CSV for staff (`requireAdmin`).
- Migration `20261231700000_volontari_candidature.sql`, run by hand; until
  then the form answers 503. Privacy notice: "Volunteer applications" in
  `app/legal/privacy/content.ts`.

## Design system

The editorial design system lives in `app/globals.css`, `tailwind.config.ts`,
and `public/assets/css/main.css`. Typography is self-hosted via
`next/font/google` in `app/layout.tsx`: `Newsreader` for headlines and
editorial text, `Public Sans` for UI and body prose, and `IBM Plex Mono` for
dates, figure labels, DOIs, and counts.

The palette pairs warm paper `#F3EEE3` and crisp white `#FFFFFF` surfaces with
deep ink `#171714`, hairline rules `#DDD6C8`, printable deep teal `#00665F`
for WCAG AA+ interactive accents on light surfaces, original `#2EC4B6` strictly
on dark `#171714` bands, and terracotta `#A33A20` for metadata and stated
limits. Project conventions, including the no-em-dash rule and tone guidance,
are documented in `CLAUDE.md`.

## Deployment

The app is configured for deployment on Vercel (see `vercel.json`). Set the
Supabase environment variables in your Vercel project settings, then connect
the repository and deploy.
