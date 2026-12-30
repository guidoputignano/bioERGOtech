/**
 * Where to go after signing in or registering. Only a page on this site:
 * anything else in returnTo (another host, "//host", a path that normalises to
 * one, or an API route that acts on the student's behalf) falls back to the
 * account's space. Browser only.
 */
export function safeReturnTo(returnTo: string | null): string {
  // Without a returnTo, everyone goes to their space, which links to the
  // student, teacher or committee area of the account.
  const fallback = "/member-portal";
  if (!returnTo || !returnTo.startsWith("/")) return fallback;
  try {
    const u = new URL(returnTo, window.location.origin);
    if (u.origin !== window.location.origin) return fallback;
    // Checked decoded as well: the server routes "/api%2Fcourses/..." to the
    // same handler as "/api/courses/...".
    const decoded = decodeURIComponent(u.pathname).toLowerCase();
    for (const p of [u.pathname.toLowerCase(), decoded]) {
      if (p.startsWith("//") || p.startsWith("/\\") || p === "/api" || p.startsWith("/api/")) return fallback;
    }
    return `${u.pathname}${u.search}${u.hash}`;
  } catch {
    return fallback;
  }
}
