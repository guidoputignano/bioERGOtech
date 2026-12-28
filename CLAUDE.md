# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

bioERGOtech Foundation website: a Next.js (App Router) + TypeScript app
styled with Tailwind CSS and an editorial scientific-journal design system
in `app/globals.css`, `tailwind.config.ts`, and `public/assets/css/main.css`.
Supabase powers authentication, student areas, and the member portal.

## Positioning

- Fondazione bioERGOtech ETS (Taranto, Italy; canonical domain
  `https://www.bioergotech.org`) is a non-profit life-sciences research
  foundation created to support researchers and strengthen the life-sciences
  ecosystem.
- Today, its main active work is educational: free training programmes for
  high-school and university students (the 10-week online Agentic AI course,
  the Taranto school programme, the university track, expert talks, and
  public events), alongside documented research programmes, the Grant and
  Funding Navigator, and ecosystem partnerships.

## Writing style

- **No em-dashes.** Systematically avoid the em-dash in any text we write.
  Replace it with a full stop (`.`) to start a new sentence, or a comma (`,`)
  to continue the sentence. For a list introduction a colon (`:`) is fine,
  and for a numeric range use the word "to" (e.g. "3 to 6 months"). This
  applies to all user-facing copy, metadata, and content.
- Tone: direct, concrete, and measured, appropriate for a scientific
  foundation. Avoid promotional clichés or boastful phrasing.
- The main site is in English. Keep public navigation, homepage, and English
  inner pages in English; keep Italian pages serving Italian audiences (such
  as `/eventi/*` and `/volontari`) in Italian.

## Design system

- **Direction:** "Biology, therefore technology", modelled on editorial
  scientific journals and open research institutions (asymmetric 12-column
  grid, crisp `1px` hairline rules, restrained motion respecting
  `prefers-reduced-motion`).
- **Palette:**
  - Warm paper background `#F3EEE3`, warm tint `#FAF7F0`, crisp card surface
    `#FFFFFF`, hairline rule `#DDD6C8`.
  - Deep ink `#171714` for primary text, warm stone `#525049` for secondary
    prose, `#6E6B62` for metadata.
  - Printable deep teal `#00665F` (`#004E48` hover, `#E3F1EF` soft tint) for
    primary buttons, links, and interactive accents (WCAG AA+ contrast with
    white text).
  - Bright teal `#2EC4B6` strictly for accents on dark obsidian (`#171714`)
    surfaces.
  - Terracotta `#A33A20` (`#F9EAE5` soft tint) used sparingly for editorial
    metadata, figure callouts, status tags, and stated limits.
- **Typography (`next/font/google` in `app/layout.tsx`):**
  - `Newsreader` (serif, `--font-newsreader`) for display headlines, pull
    quotes, and editorial titles.
  - `Public Sans` (sans, `--font-public-sans`) for navigation, UI controls,
    and body copy.
  - `IBM Plex Mono` (mono, `--font-ibm-plex-mono`) strictly for dates,
    figure labels, DOIs, programme metadata, and counts.
- **Icons:** Standardize on `lucide-react` on public pages.
- **Routes:** Do not rename or delete already-indexed routes; update labels
  and copy instead.
