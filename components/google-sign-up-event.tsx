"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { NEW_SIGN_UP_COOKIE, type NewSignUp } from "@/lib/auth/google";
import { getStoredPreferences } from "@/lib/cookie-consent";
import { eventPath, trackEvent, whenAnalyticsReady } from "@/lib/track-event";

const forget = () => {
  document.cookie = `${NEW_SIGN_UP_COOKIE}=; Max-Age=0; Path=/`;
};

function read(): NewSignUp | null {
  const value = document.cookie.split("; ").find((c) => c.startsWith(`${NEW_SIGN_UP_COOKIE}=`))?.slice(NEW_SIGN_UP_COOKIE.length + 1);
  try {
    return value ? JSON.parse(decodeURIComponent(value)) : null;
  } catch {
    return null;
  }
}

/** The account already counted in this tab: signing in again in the first minutes leaves the cookie again. */
const COUNTED = "google_sign_up_counted";
function alreadyCounted(at: number): boolean {
  try {
    if (sessionStorage.getItem(COUNTED) === String(at)) return true;
    sessionStorage.setItem(COUNTED, String(at));
  } catch {}
  return false;
}

/**
 * sign_up for a new account made with Google: /auth/callback runs on the
 * server and leaves a cookie, this sends the event and removes it. Tried again
 * on the next pages until the cookie expires, for a visitor who has not
 * answered the cookie banner yet. After a refusal the cookie just goes.
 */
export default function GoogleSignUpEvent() {
  const pathname = usePathname();
  useEffect(() => {
    if (!read()) return;
    if (getStoredPreferences()?.analytics === false) return forget();
    whenAnalyticsReady(() => {
      // Read again: another tab or an earlier page may have sent it meanwhile.
      const signUp = read();
      if (!signUp) return;
      forget();
      if (!alreadyCounted(signUp.at)) trackEvent("sign_up", { method: "google", return_to: eventPath(signUp.to) });
    });
  }, [pathname]);
  return null;
}
