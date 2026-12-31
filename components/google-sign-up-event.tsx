"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CONSENT_PATH } from "@/lib/auth/consent";
import { NEW_SIGN_UP_PARAM } from "@/lib/auth/google";
import { EVENTO_CONSENSO_APPLICATO, getStoredPreferences } from "@/lib/cookie-consent";
import { eventPath, trackEvent, whenAnalyticsReady } from "@/lib/track-event";

type SignUp = { at: number; to: string; sent?: boolean };

/** Older than this, the address is an old link and not a registration. */
const MAX_AGE = 60 * 60 * 1000;

/**
 * Takes the flag out of the address. On the consent step it is inside returnTo:
 * the step still brings it along to the next page, so it is there again for
 * whoever has not answered the cookie banner yet.
 */
function takeFromAddress(): SignUp | null {
  const url = new URL(window.location.href);
  const inside = url.pathname === CONSENT_PATH ? url.searchParams.get("returnTo") : null;
  const page = inside ? new URL(inside, url.origin) : url;
  const at = Number(page.searchParams.get(NEW_SIGN_UP_PARAM));
  if (!page.searchParams.has(NEW_SIGN_UP_PARAM)) return null;

  page.searchParams.delete(NEW_SIGN_UP_PARAM);
  const path = `${page.pathname}${page.search}${page.hash}`;
  if (inside) url.searchParams.set("returnTo", path);
  // At once, before gtag.js reads the address. Then again when the router
  // listens to replaceState, or it would put the old address back.
  window.history.replaceState(window.history.state, "", url);
  setTimeout(() => {
    if (window.location.href === url.href) window.history.replaceState(null, "", url);
  });
  return Math.abs(Date.now() - at) < MAX_AGE ? { at, to: eventPath(path) } : null;
}

/** For this tab, written only with the analytics consent: what is waiting for gtag.js, or was sent. */
const KEY = "google_sign_up";
function stored(): SignUp | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
}
function store(signUp: SignUp | null) {
  try {
    if (signUp) sessionStorage.setItem(KEY, JSON.stringify(signUp));
    else sessionStorage.removeItem(KEY);
  } catch {}
}

/**
 * sign_up for a new account made with Google: /auth/callback runs on the server
 * and says so in the address. Sent once, as soon as Analytics may: now, when the
 * visitor accepts in the cookie banner, or on a later page. A refusal ends it.
 */
export default function GoogleSignUpEvent() {
  const pathname = usePathname();
  const pending = useRef<SignUp | null>(null);

  useEffect(() => {
    const attempt = () => {
      const analytics = getStoredPreferences()?.analytics;
      if (analytics === false) {
        pending.current = null;
        store(null);
      }
      if (analytics !== true) return;
      const before = stored();
      // Signing in again in the first minutes brings the same flag again.
      if (pending.current && before?.sent && before.at === pending.current.at) pending.current = null;
      pending.current ??= before?.sent ? null : before;
      if (!pending.current) return;
      store(pending.current);
      whenAnalyticsReady(() => {
        const signUp = pending.current;
        if (!signUp) return;
        pending.current = null;
        store({ ...signUp, sent: true });
        trackEvent("sign_up", { method: "google", return_to: signUp.to });
      });
    };

    try {
      pending.current = takeFromAddress() ?? pending.current;
    } catch {}
    attempt();
    window.addEventListener(EVENTO_CONSENSO_APPLICATO, attempt);
    return () => window.removeEventListener(EVENTO_CONSENSO_APPLICATO, attempt);
  }, [pathname]);
  return null;
}
