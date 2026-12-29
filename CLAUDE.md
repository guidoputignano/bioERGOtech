# CLAUDE.md

Guidance for coding agents working in this repository.

## Project

bioERGOtech Foundation website, a Next.js (App Router) and TypeScript
application styled with CSS Modules (`app/home.module.css`,
`app/ribbon.module.css`, `app/ribbon-chrome.module.css`), Tailwind CSS, and
shared base tokens in `app/globals.css`. Supabase powers authentication,
programme areas, and the member portal.

## Positioning and writing style

- bioERGOtech Foundation (Fondazione bioERGOtech ETS, founded 12 April 2025 in
  Taranto) is a non-profit research foundation supporting life sciences by
  helping researchers. It trains high-school and university students and grows
  the ecosystem; today most of its active work is educational.
- **No em-dashes.** Systematically avoid the em-dash in any copy we write.
  Replace it with a full stop (`.`) to start a new sentence, or a comma (`,`)
  to continue the sentence. Use a colon (`:`) to introduce a list, and use the
  word "to" for numeric ranges (e.g. "3 to 6 months", "Weeks 1 to 2"). This
  applies to all user-facing copy, metadata, and documentation.
- Tone: plain, short, direct, and measured. Avoid hype, promotional adjectives,
  or unverified numbers. Every factual claim must be backed by the repository.
- The public site is in English. Event pages under `/eventi/` and `/volontari`
  stay in Italian.
- The 10 and 11 December 2026 event ("Vivere più a lungo") is archived
  (`ARCHIVE_MODE = true` in `app/eventi/vivere-piu-a-lungo/archivio.ts`). Do
  not invite registration for it.

## Design system (Photo Ribbon with Original Site Palette)

- **Typography:** Self-hosted via `next/font/local` in `app/layout.tsx`:
  - Display and headings: `Familjen Grotesk` (`--font-familjen`), weight `500`,
    tight negative tracking (`-0.025em` to `-0.052em`), `text-wrap: balance` to
    avoid awkward single-word last lines.
  - Body and UI: `Hanken Grotesk` (`--font-hanken`), weights `400` and `500`.
  - Proportions: The homepage hero uses a compact, content-driven stage
    (`height: clamp(540px, 43.5vw, 640px)`) where `Biology, therefore`, the
    flowing ribbon (whose endpoints are computed live from the measured DOM
    bounds of `Biology,` and `technology.`), and `technology.` form one
    connected sentence while keeping the primary button inside the first screen
    across laptop viewports (`1280x640` through `1920x1080`).
- **Palette (original site palette, zero dark-green or green-tinted neutrals):**
  - Primary dark navy (dark sections, headings, text, footer, drawer, dark
    buttons): `#1A2332` (`#111824` hover / arrow inset)
  - Brand teal: `#2EC4B6` (CTA arrows, primary button fill on dark navy with
    `#1A2332` text, accent display numbers on dark navy, active indicators)
  - Original darker teal: `#1A9E92` (large display accents such as `technology.`
    and stat figures on light backgrounds, link hover)
  - Surfaces: `#FFFFFF` (white primary canvas), `#F7F9FC` (light neutral band)
  - Neutrals: `#4A5568` (body and readable muted text on light), `#64748B`
    (hero `therefore`), `#8896A6` (muted text on dark navy), `#D5DAE3` (strong
    rules, form borders, light body text on dark navy), `#E8EDF3` (hairline
    borders and dividers)
  - For small text on `#FFFFFF` or `#F7F9FC`, use `#1A2332` navy (never low-contrast
    teal). On `#2EC4B6` fills, always use `#1A2332` navy text.
  - Boundary / limit callout: `#1A2332` strong ink, `#4A5568` body, `#F0A500`
    rule, `#FFFBEB` fill.
- **Visual restraint & original logos:**
  - Sharp rectangular controls (`border-radius: 0`): navy `#1A2332` CTA with an
    attached square `#2EC4B6` arrow box (navy icon) on light surfaces; `#2EC4B6`
    CTA (navy text) with a `#111824` arrow box (teal icon) on dark navy surfaces.
  - Hairline ledgers (`1px solid #E8EDF3`) and rule-top columns instead of boxed
    card grids, bento grids, pill rows, eyebrow labels over every heading,
    numbered `01 / 02 / 03` lists, thick borders, glows, or glass effects.
  - Original logos: `/assets/images/Logo/full_bioergotech_nobg.webp` on light
    headers (`Navbar`, `AuthLayout`), and
    `/assets/images/Logo/full_bioergotech_white.webp` (exact original wordmark
    with white `ERGO` and original teal `bio -> tech`) on `#1A2332` navy
    (`SiteFooter` and mobile drawer).
- **Motion:**
  - The homepage hero ribbon (`components/home/photo-ribbon.tsx`) runs on an
    HTML5 `<canvas>` with small pre-optimised WebP thumbnails from
    `public/assets/images/home-ribbon/`, shifts trailing cards cleanly toward a
    light `#1A2332` -> `#2EC4B6` -> `#F4FCFB` duotone (no murky green), scales
    cards to both viewport width and height, pauses when offscreen or hidden,
    and renders a crisp static frame under `prefers-reduced-motion: reduce`.
  - Section 2 (`AudienceSwitcher`) anchors its four foreground photos strictly
    to outer corner slots so no tile overlaps text at `1024`, `1280`, `1440`, or
    `1920` widths.
- **Routes:** Do not rename or delete already-indexed routes, redirects
  (`/courses`, `/talk`), auth flows, `/verify`, `/volontari` (`?da=` params),
  or API routes.

## Layout gridlines and 12-column grid (updated 2026-12-29)

Shared frame edges and inner column grid across `components/navbar.tsx`,
`components/site-footer.tsx`, `app/home.module.css`, `app/ribbon.module.css`,
and `.container` in `app/globals.css`:

- **Max container width:** `1440px`, centred.
- **Desktop (`1440px`):** `40px` horizontal padding, **12 equal columns** with
  `32px` gutter (`84px` per column, `1360px` inner width):
  - Outer leading line (Col 1): `40px`
  - 4-column stops / Footer Col 2 (Col 4): `388px`
  - 3-column / Impact label start (Col 5): `504px`
  - Primary split & header-row side column / Footer Col 3 (Col 7): `736px`
  - 3-column Col 3 / Impact aside start (Col 9): `968px`
  - 4-column Stop 4 / Course sidebar / Footer Col 4 (Col 10): `1084px`
  - Outer trailing line (end of Col 12): `1400px` (`40px` from the right edge)
- **Header-row vertical alignment rule:** Whenever a heading and a side
  paragraph share a row (course, research, closing, `/programmes`, `/about-us`,
  `/articles`, `/people`, `/navigator`), both align to the **top cap-height**
  (`align-items: start` with optical `padding-top: 3px` to `4px` on the side
  paragraph). Inside horizontal rows (ledgers, link rows, track bar, CTA + link
  pairs), items share one baseline or vertical centre line.
- **Tablet (`768px` to `1120px`):** `28px` horizontal padding.
- **Mobile (`390px`, `<= 767px`):** `20px` horizontal padding. Lead text line
  sits at `20px`; trailing line sits at `370px` (`20px` from the right edge).
  Mobile menu drawer top bar, main links, and CTA share the same `20px / 370px`
  edges.
- **Intentional free-floating exceptions:** the hero photo ribbon canvas
  (`PhotoRibbon`) and the perimeter photo field in Section 2
  (`AudienceSwitcher`).
