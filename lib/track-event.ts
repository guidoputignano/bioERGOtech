/**
 * The conversion events of Google Analytics.
 *
 * An event leaves only with the analytics consent, and never from the pages
 * Analytics must not see. window.gtag alone does not say so: it is also there
 * with the marketing consent only, and it stays there after a refusal or a
 * change of page. Loading the tags is still up to components/cookie-banner.tsx.
 *
 * No personal data in the parameters: the types below are all there is.
 */

import { safeReturnTo } from "@/lib/auth/return-to";
import { PERCORSI_SENZA_ANALYTICS, analyticsConsentiti, getStoredPreferences } from "@/lib/cookie-consent";
import { GA_MEASUREMENT_ID } from "@/lib/tracking";
import "@/lib/gtag";

type Events = {
  /** `return_to`: from eventPath(), never the address itself. */
  sign_up: { method: "email" | "google"; return_to: string };
  licei_student_joined: undefined;
  licei_school_adhesion: undefined;
  mentor_application: undefined;
  volunteer_application: undefined;
  ambassador_application: undefined;
  partner_application: undefined;
  contact_form_submitted: undefined;
  newsletter_signup: undefined;
};

const ORIGIN = "https://www.bioergotech.org";

/** Where a new account can be going, the most precise first. */
const DESTINATIONS = [
  "/auth/join",
  "/courses/agentic-ai",
  "/courses",
  "/eventi/vivere-piu-a-lungo/licei/studente",
  "/eventi/vivere-piu-a-lungo/licei/referente",
  "/eventi/vivere-piu-a-lungo/licei/commissione",
  "/eventi/vivere-piu-a-lungo/licei",
  "/eventi/vivere-piu-a-lungo/universita/studente",
  "/eventi/vivere-piu-a-lungo/universita/commissione",
  "/eventi/vivere-piu-a-lungo/universita",
  "/eventi/vivere-piu-a-lungo/staff",
  "/eventi/vivere-piu-a-lungo/admin",
  "/eventi/vivere-piu-a-lungo",
  "/join",
  "/member-portal",
];

/**
 * A returnTo as it can go in a report: one of the addresses above, or "/other".
 * Anyone can write a returnTo, and its query or last part may be a personal
 * code, so nothing of it is ever copied.
 */
export function eventPath(returnTo: string | null): string {
  const { pathname } = new URL(safeReturnTo(returnTo, ORIGIN), ORIGIN);
  return DESTINATIONS.find((p) => pathname === p || pathname.startsWith(`${p}/`)) ?? "/other";
}

const allowed = () =>
  Boolean(GA_MEASUREMENT_ID) && getStoredPreferences()?.analytics === true && analyticsConsentiti() && typeof window.gtag === "function";

/**
 * Runs `send` if Analytics may record this page: at once, or when gtag.js has
 * loaded, because the banner configures Analytics only then. Never throws.
 */
export function whenAnalyticsReady(send: () => void) {
  const attempt = () => {
    try {
      if (allowed()) send();
    } catch {}
  };
  try {
    if (!allowed()) return;
    const script = document.getElementById("gtag-script");
    // gtag.js creates google_tag_manager as soon as it runs.
    if (script && !("google_tag_manager" in window)) script.addEventListener("load", attempt, { once: true });
    else attempt();
  } catch {}
}

/** Pages with a personal code as the last part of their address. */
const CODE_PAGES = [...PERCORSI_SENZA_ANALYTICS, "/verify"];

/** An address as it can go in a report: no query, which may hold a school code or a returnTo, and no personal code. */
function safeAddress(address: string): string {
  if (!address) return "";
  const { origin, pathname } = new URL(address);
  return origin + (CODE_PAGES.find((p) => pathname.startsWith(`${p}/`)) ?? pathname);
}

/** Never throws: a form must not fail because of it. */
export function trackEvent<Name extends keyof Events>(name: Name, ...[params]: Events[Name] extends undefined ? [] : [Events[Name]]) {
  try {
    // The page of the action, even if the event has to wait for gtag.js.
    const page_location = safeAddress(window.location.href);
    const page_referrer = safeAddress(document.referrer);
    whenAnalyticsReady(() =>
      window.gtag?.("event", name, {
        ...params,
        page_location,
        page_referrer,
        // Only Analytics: without it the event would also reach Google Ads.
        send_to: GA_MEASUREMENT_ID,
      }),
    );
  } catch {}
}
