import { GOOGLE_ERROR_PARAM, OAUTH_NEXT_COOKIE, googleErrorFrom, type GoogleError } from "@/lib/auth/google";
import { safeReturnTo } from "@/lib/auth/return-to";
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
 * Nothing is written to profiles: the database trigger on auth.users creates
 * the row of a new account, and an existing account keeps its role.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const cookieStore = await cookies();
  const returnTo = cookieStore.get(OAUTH_NEXT_COOKIE)?.value ?? null;
  if (returnTo) cookieStore.delete(OAUTH_NEXT_COOKIE);
  const next = safeReturnTo(returnTo, origin);

  const code = searchParams.get("code");
  let failure: GoogleError = googleErrorFrom(searchParams);

  if (code && !searchParams.has("error")) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) redirect(next);
    console.error("Google sign-in: code exchange failed:", error.message);
    failure = "failed";
  }

  const query = new URLSearchParams({ [GOOGLE_ERROR_PARAM]: failure });
  if (returnTo) query.set("returnTo", next);
  redirect(`/auth/login?${query}`);
}
