/**
 * The one consent of an account: at least 14 years old, privacy notice read,
 * rules accepted. Asked when the account is created (`/auth/sign-up`), and once
 * at the first access of whoever never gave it (`/auth/consent`).
 *
 * In English, like every page that shows it. The two documents are in Italian,
 * and the page says so. What is saved is the sentence as it was shown.
 *
 * This file is also for the browser: no versions here, because their module
 * carries all the texts of 2026. The pages pass them down from the server.
 */

import { INFORMATIVA_STUDENTI_PATH, REGOLAMENTO_PATH } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { safeReturnTo } from "@/lib/auth/return-to";

/** In parts, so the form can put the two links in their place. */
export const CONSENT: readonly { text: string; href?: string }[] = [
  { text: "I am at least 14 years old, I have read the " },
  { text: "privacy notice", href: INFORMATIVA_STUDENTI_PATH },
  { text: " and I accept the " },
  { text: "rules", href: REGOLAMENTO_PATH },
  { text: "." },
];

/** Changing it asks everyone again: an account counts only with this sentence. */
export const CONSENT_TEXT = CONSENT.map((x) => x.text).join("");

export const CONSENT_MISSING = "Tick this box to continue. If you are under 14, write to info@bioergotech.org with a parent.";

export type ConsentVersions = { informativa_studenti: string; regolamento: string };
/** What the browser sends: the sentence it showed and the versions it linked to. */
export type ConsentShown = { testo: string; versioni: ConsentVersions };

/** Where "Continue with Google" keeps the consent while the visitor is away. */
export const OAUTH_CONSENT_COOKIE = "oauth_consent";

export const CONSENT_PATH = "/auth/consent";

/** Any address of the site works: only paths come out of safeReturnTo. */
const ORIGIN = "https://www.bioergotech.org";

/** Where the consent step sends people afterwards: a page of the site, never the step itself. */
export function afterConsent(returnTo: string | null | undefined): string {
  const path = safeReturnTo(returnTo ?? null, ORIGIN);
  return new URL(path, ORIGIN).pathname.replace(/\/+$/, "") === CONSENT_PATH ? "/member-portal" : path;
}

export const consentPath = (returnTo: string) => `${CONSENT_PATH}?${new URLSearchParams({ returnTo: afterConsent(returnTo) })}`;
