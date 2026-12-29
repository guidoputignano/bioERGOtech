# Cloudflare Workers hosting

The site is prepared to run on Cloudflare Workers in the Eurekene account
(`344634ff633ac9d3daaca0092ba8600a`). DNS for `bioergotech.org` is unchanged.
The domain cutover is a separate, owner-approved step.

## Why OpenNext

`vinext check` reported 91% compatibility. vinext is still beta, its current
Cloudflare init writes `cloudflare.config.ts` and deploys with the `cf` CLI,
and this app reads files from disk, uses Node crypto, and is built with
Next.js 16. The OpenNext Cloudflare adapter keeps `next build` and runs that
output on Workers with Wrangler, which is what local preview and
`wrangler secret put` need.

Next.js was raised from 16.2.6 to 16.5.x because `@opennextjs/cloudflare`
1.21.2 requires `next >= 16.5.2` on the 16.x line.

Article HTML is bundled in `lib/article-html.json`, because the Worker runtime
cannot read `bioERGOtech-saved-before/articles` from disk. `wrangler.jsonc`
sets `keep_names` to false so `next-themes` inline scripts do not throw
`__name is not defined`.

## Local commands

```bash
npm install
npm run dev                 # Next.js dev server
npm run preview             # OpenNext build, then Wrangler preview
```

Copy `.dev.vars.example` to `.dev.vars` for local cron checks. Put application
secrets in `.env.local` or `.env.production`. Wrangler preview reads those
Next env files when `NEXTJS_ENV` is set.

Trigger a cron locally while preview is running:

```bash
curl "http://localhost:8787/__scheduled?cron=0+8+*+*+*"
```

## Secrets

Set each secret on the Worker. Do not commit values.

```bash
npx wrangler secret put CRON_SECRET
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put RESEND_FROM_EMAIL
npx wrangler secret put RESEND_WEBHOOK_SECRET
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler secret put GMAIL_CLIENT_ID
npx wrangler secret put GMAIL_CLIENT_SECRET
npx wrangler secret put GMAIL_REFRESH_TOKEN
npx wrangler secret put GMAIL_USER
npx wrangler secret put RC_GMAIL_USER
npx wrangler secret put RC_GMAIL_REFRESH_TOKEN
npx wrangler secret put RC_RESEND_WEBHOOK_SECRET
npx wrangler secret put RC_ALLOWED_SENDERS
npx wrangler secret put RC_CLASSIFIER_MODEL
npx wrangler secret put DOCUSIGN_CLIENT_ID
npx wrangler secret put DOCUSIGN_CLIENT_SECRET
npx wrangler secret put DOCUSIGN_REFRESH_TOKEN
npx wrangler secret put DOCUSIGN_ACCOUNT_ID
npx wrangler secret put DOCUSIGN_BASE_URI
npx wrangler secret put ALERT_EMAIL
npx wrangler secret put WHATSAPP_PHONE
npx wrangler secret put CALLMEBOT_API_KEY
npx wrangler secret put GOOGLE_SHEETS_CSV_URL
npx wrangler secret put GITHUB_TOKEN
npx wrangler secret put COURSE_NOTIFY_EMAILS
npx wrangler secret put EVENT_CHECKIN_EMAILS
```

Public values can stay in Wrangler `vars` or be set as Worker variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_GA_MEASUREMENT_ID`
- `NEXT_PUBLIC_GOOGLE_ADS_ID`
- `NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_LABEL`
- `NEXT_PUBLIC_CF_WEB_ANALYTICS_TOKEN`

`NEXT_PUBLIC_*` values are inlined at build time. Workers Builds must also
receive them as build variables.

## Cron triggers

| Schedule (UTC) | Path |
| --- | --- |
| `0 8 * * *` | `/api/cron/check-replies` |
| `0 9 * * *` | `/api/cron/mou-followup` |
| `0 17 * * 1-5` | `/api/cron/research-replies` |
| `0 7 * * *` | `/api/cron/licei-commissione` |
| `30 7 * * *` | `/api/cron/evento` |
| `35 7 * * *` | `/api/cron/licei-annuncio` |

`/api/cron/licei-talk-oggi` exists in the code and expects `CRON_SECRET`, but
it was not listed in `vercel.json`. It is not given a Cloudflare schedule.

## Deploy and DNS cutover

1. Confirm the Eurekene account is on Workers Paid. The Worker sets a 5 minute
   CPU limit for cron and certificate work.
2. Create a Cloudflare API token with Workers edit rights on that account.
3. Build and deploy: `npx wrangler deploy` is not enough by itself. Use
   `npm run deploy` so OpenNext builds first. The preview URL will be
   `https://bioergotech.eurekene.workers.dev`.
4. Set every secret and public variable, including Supabase redirect URLs for
   the workers.dev host.
5. Test pages, sign-in, forms, and cron routes on the workers.dev URL.
6. Add `bioergotech.org` as a zone on the Eurekene account. Import every
   existing DNS record before changing nameservers.
7. Keep Google Workspace mail working: copy the current MX records exactly,
   plus the SPF, DKIM, and DMARC TXT records. Do not replace MX with
   Cloudflare Email Routing.
8. Keep any Search Console, Resend, or other verification TXT records.
9. Point the apex and `www` at the Worker only after the imported records
   match the current zone. Leave Vercel serving production until that check
   passes.
10. After traffic is on Cloudflare, remove the domain from the Vercel project
    and retire `vercel.json`.

This repository does not change DNS, nameservers, or the Vercel project.
