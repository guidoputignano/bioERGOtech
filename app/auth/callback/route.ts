import { OAUTH_CONSENT_COOKIE, consentPath } from "@/lib/auth/consent";
import { isCurrent, mustConsent, recordConsent } from "@/lib/auth/consent-server";
import { GOOGLE_ERROR_PARAM, NEW_SIGN_UP_COOKIE, OAUTH_NEXT_COOKIE, googleErrorFrom, type GoogleError, type NewSignUp } from "@/lib/auth/google";
import { safeReturnTo } from "@/lib/auth/return-to";
import { areaAccount } from "@/lib/eventi/area-account";
import { liceiAdminClient } from "@/lib/eventi/licei-server";
import { eventPath } from "@/lib/track-event";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

/**
 * The way back from "Continue with Google": exchanges the PKCE ?code= for a
 * session. Email links keep going through /auth/confirm.
 *
 * Every redirect here is a relative path, so the browser stays on the address
 * it used (www, a preview, localhost) whatever host the server sees behind
 * Cloudflare.
 *
 * The database trigger on auth.users creates the profile of a new account, and
 * an existing account keeps its role. Only the consent ticked on the sign-up
 * page is written here. A new account without it (made from the sign-in page)
 * goes to the consent step before anything else, lessons included.
 */

/** Longer than the trip back from Google, shorter than a second visit. */
const NEW_ACCOUNT_MS = 5 * 60 * 1000;

function parseConsent(value: string | undefined): unknown {
  try {
    return JSON.parse(value ?? "null");
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const cookieStore = await cookies();
  const returnTo = cookieStore.get(OAUTH_NEXT_COOKIE)?.value ?? null;
  if (returnTo) cookieStore.delete(OAUTH_NEXT_COOKIE);
  const consent = parseConsent(cookieStore.get(OAUTH_CONSENT_COOKIE)?.value);
  if (consent) cookieStore.delete(OAUTH_CONSENT_COOKIE);
  const next = safeReturnTo(returnTo, origin);

  const code = searchParams.get("code");
  let failure: GoogleError = googleErrorFrom(searchParams);

  if (code && !searchParams.has("error")) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const client = liceiAdminClient();
      const user = data.user;
      const saved = !!client && isCurrent(consent) && (await recordConsent(client, user, "google"));
      const isNew = Date.now() - Date.parse(user.created_at) < NEW_ACCOUNT_MS;
      // Not for an account made minutes ago in another way: with the email it was counted by the form.
      if (isNew && user.app_metadata?.provider === "google") {
        const flag: NewSignUp = { at: Date.parse(user.created_at), to: eventPath(next) };
        cookieStore.set(NEW_SIGN_UP_COOKIE, JSON.stringify(flag), { path: "/", maxAge: 600, sameSite: "lax", secure: origin.startsWith("https:") });
      }
      if (!saved && isNew && (await mustConsent(client, user.id, await areaAccount(user.id)))) redirect(consentPath(next));
      redirect(next);
    }
    console.error("Google sign-in: code exchange failed:", error.message);
    failure = "failed";
  }

  const query = new URLSearchParams({ [GOOGLE_ERROR_PARAM]: failure });
  if (returnTo) query.set("returnTo", next);
  redirect(`/auth/login?${query}`);
}
