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

## Design system (Photo Ribbon)

- **Typography:** Self-hosted via `next/font/local` in `app/layout.tsx`:
  - Display and headings: `Familjen Grotesk` (`--font-familjen`), weight `500`,
    tight negative tracking (`-0.03em` to `-0.055em`).
  - Body and UI: `Hanken Grotesk` (`--font-hanken`), weights `400` and `500`.
- **Palette:**
  - Paper canvas: `#fcfdfd`
  - Primary ink: `#0b1f1e`
  - Body ink: `#2a403e`
  - Muted ink: `#516a67` (hero `therefore`: `#6a8884`)
  - Primary teal accent: `#2EC4B6` (`#4fd8ca` on dark surfaces)
  - Deep teal text accent: `#007d74`
  - Dark forest-teal band: `#0c2a28` (`#06201e` deep arrow box, `#eaf6f4` light text)
  - Pale mist-teal surface: `#eaf4f2`
  - Regulatory / boundary callout: `#7f3f1d` ink, `#c97a4e` rule, `#fbf6f2` fill
- **Visual restraint:**
  - Sharp rectangular controls (`border-radius: 0`): dark `#0b1f1e` CTA with an
    attached square `#2EC4B6` arrow box on light surfaces; `#2EC4B6` CTA with a
    `#06201e` arrow box on dark surfaces.
  - Use hairline ledgers (`1px solid rgba(11, 31, 30, 0.12)`) and rule-top
    editorial columns instead of generic boxed card grids, bento grids, pill
    tag rows, eyebrow labels over every heading, numbered `01 / 02 / 03` lists,
    thick borders, offset shadows, glows, or frosted glass.
  - Logo legibility: use `/assets/images/home-ribbon/logo-light.png` (black
    `ERGO`, teal `bio -> tech`) on light surfaces and
    `/assets/images/home-ribbon/logo-dark.png` (white `ERGO`, teal
    `bio -> tech`) on dark `#0c2a28` surfaces.
- **Motion:**
  - The homepage hero ribbon (`components/home/photo-ribbon.tsx`) runs on an
    HTML5 `<canvas>` with small pre-optimised WebP thumbnails from
    `public/assets/images/home-ribbon/`, pauses when offscreen or hidden, and
    renders a crisp static frame under `prefers-reduced-motion: reduce`.
- **Routes:** Do not rename or delete already-indexed routes, redirects
  (`/courses`, `/talk`), auth flows, `/verify`, `/volontari` (`?da=` params),
  or API routes.

## Layout gridlines (recorded 2026-12-29)

Shared horizontal frame and content edges across `components/navbar.tsx`,
`components/site-footer.tsx`, `app/home.module.css`, `app/ribbon.module.css`,
and `.container` in `app/globals.css`:

- **Max container width:** `1440px`, centred.
- **Desktop (`1440px`):** `40px` horizontal padding. Lead text line sits at
  `40px`; trailing line sits at `1400px` (`40px` from the right edge).
- **Tablet (`768px` to `1120px`):** `28px` horizontal padding.
- **Mobile (`390px`, `<= 767px`):** `20px` horizontal padding. Lead text line
  sits at `20px`; trailing line sits at `370px` (`20px` from the right edge).
  Mobile menu drawer top bar, main links, and CTA share the same `20px / 370px`
  edges.
- **Intentional free-floating exceptions:** the hero photo ribbon canvas
  (`PhotoRibbon`) and the perimeter floating photo field in Section 2
  (`AudienceSwitcher`), which deliberately break the column edges for spatial
  depth.
