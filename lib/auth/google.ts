/**
 * "Continue with Google": what the button and the /auth/callback route share.
 * The route only ever passes a code from this list in the address, never the
 * provider's own text.
 */

/** Where the button keeps returnTo while the visitor is away at Google. */
export const OAUTH_NEXT_COOKIE = "oauth_next";

/**
 * In the address after the callback made a new account, for the sign_up event,
 * which only the browser can send (components/google-sign-up-event.tsx). In the
 * address and not in a cookie: nothing is stored for Analytics before the
 * consent. Its value, when the account was made, tells two accounts apart.
 */
export const NEW_SIGN_UP_PARAM = "google_sign_up";

export function withNewSignUp(path: string, createdAt: number): string {
  const url = new URL(path, "https://www.bioergotech.org");
  url.searchParams.set(NEW_SIGN_UP_PARAM, String(createdAt));
  return `${url.pathname}${url.search}${url.hash}`;
}

export const GOOGLE_ERROR_PARAM = "google_error";

const MESSAGES = {
  disabled: "Sign-in with Google is not available yet. Please use your email and password.",
  cancelled: "Sign-in with Google was cancelled. You can try again, or use your email and password.",
  signup_disabled: "New registrations with Google are not open at the moment. Please register with your email.",
  no_email: "Google did not share an email address for this account. Please try another account, or use your email.",
  failed: "We could not sign you in with Google. Please try again, or use your email and password.",
} as const;

export type GoogleError = keyof typeof MESSAGES;

export function messageForGoogleError(code: string | null): string | null {
  if (!code) return null;
  return Object.hasOwn(MESSAGES, code) ? MESSAGES[code as GoogleError] : MESSAGES.failed;
}

/** Reads what Supabase appends to the callback address when the sign-in fails. */
export function googleErrorFrom(params: URLSearchParams): GoogleError {
  const code = params.get("error_code") ?? "";
  const description = params.get("error_description") ?? "";
  if (/provider is not enabled|unsupported provider/i.test(description)) return "disabled";
  if (code === "signup_disabled") return "signup_disabled";
  if (/email from external provider/i.test(description)) return "no_email";
  if (params.get("error") === "access_denied") return "cancelled";
  return "failed";
}
