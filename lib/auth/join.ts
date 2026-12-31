/**
 * "Join your school": what the sign-up form, the step and My space share.
 *
 * A teacher shares /join?code=LIC-XXXXXXXX, which opens the step on
 * /auth/join: under /auth like the rest of the registration, so no advertising
 * tag loads there and search engines stay out. Inside the site the code travels
 * as ?school=, never as ?code=: that is the name of the one-time code of
 * Supabase, and its browser client would try to exchange a school code for a
 * session, losing the verifier of an email still to be confirmed.
 */

import { normalizzaCodice } from "@/lib/eventi/licei-iscrizioni";
import { safeReturnTo } from "@/lib/auth/return-to";

/** The short address, for links and for teachers. */
export const JOIN_PATH = "/join";
/** The step itself. */
const STEP_PATH = "/auth/join";

/** Any address of the site works: only paths come out of safeReturnTo. */
const ORIGIN = "https://www.bioergotech.org";

/** The code as it goes in an address or a form: normalised, never longer than a code with a slip in it. */
export function cleanSchoolCode(value: unknown): string {
  return typeof value === "string" ? normalizzaCodice(value).slice(0, 24) : "";
}

/** `welcome`: right after registering, so whoever has nothing to do here goes straight to `next`. */
export function joinPath(school?: unknown, { next, welcome }: { next?: string | null; welcome?: boolean } = {}): string {
  const query = new URLSearchParams();
  const code = cleanSchoolCode(school);
  if (code) query.set("school", code);
  if (welcome) query.set("welcome", "1");
  if (next) query.set("next", next);
  return query.size > 0 ? `${STEP_PATH}?${query}` : STEP_PATH;
}

/** Does this address lead to the step? */
export const leadsToJoin = (path: string) => [JOIN_PATH, STEP_PATH].includes(new URL(path, ORIGIN).pathname);

/** The school code inside a returnTo that leads to the step, or "". */
export function schoolCodeIn(returnTo: string | null | undefined): string {
  const url = new URL(safeReturnTo(returnTo ?? null, ORIGIN), ORIGIN);
  if (!leadsToJoin(url.href)) return "";
  return cleanSchoolCode(url.searchParams.get("school") ?? url.searchParams.get("code") ?? url.searchParams.get("codice"));
}

/**
 * Where a new account goes. Whoever came for the course, or for nothing in
 * particular, is asked for the school code first and then goes on. Other pages
 * that asked for an account (a talk open to everyone) get the person back.
 */
export function afterSignUp(returnTo: string | null): string {
  const to = safeReturnTo(returnTo, ORIGIN);
  const { pathname } = new URL(to, ORIGIN);
  if (pathname === "/member-portal") return joinPath("", { welcome: true });
  if (pathname === "/courses/agentic-ai" || pathname.startsWith("/courses/agentic-ai/")) return joinPath("", { welcome: true, next: to });
  return to;
}

export type PersonName = { nome: string; cognome: string };
/** `guessed`: where the surname starts is a guess, so the person has to check it. */
export type AccountName = PersonName & { guessed: boolean };

const tidy = (v: unknown) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "");

/** The first word is the name, the rest the surname: only a guess from three words on ("Maria Teresa De Luca"). */
function splitName(fullName: string): AccountName {
  const [nome = "", ...rest] = fullName.split(" ");
  return { nome, cognome: rest.join(" "), guessed: rest.length > 1 };
}

/**
 * First and last name of an account, "" for what is not known. Used wherever
 * the step is shown, so nobody writes again what the account already says.
 *
 * Google may give the two parts (given_name, family_name) or only the whole
 * name (full_name, name); the sign-up form gives full_name. The profile starts
 * as a copy of full_name: when it says something else, the person has corrected
 * it in My space, and the correction wins.
 */
export function accountName(metadata: Record<string, unknown> | null | undefined, profileName?: string | null): AccountName {
  const given = tidy(metadata?.given_name);
  const family = tidy(metadata?.family_name);
  const fromAccount = [tidy(metadata?.full_name), tidy(metadata?.name)];
  const profile = tidy(profileName);

  const whole = [...fromAccount, profile].filter(Boolean);
  const complete = (name: string) => name.includes(" ");
  const corrected = complete(profile) && ![...fromAccount, tidy(`${given} ${family}`)].includes(profile);

  let found: PersonName & { guessed?: boolean };
  if (corrected) found = splitName(profile);
  else if (given && family) found = { nome: given, cognome: family };
  else {
    const full = whole.find(complete) ?? whole[0] ?? "";
    // One part is known: the other is what is left of the whole name.
    if (given) found = { nome: given, cognome: full.startsWith(`${given} `) ? full.slice(given.length + 1) : "" };
    else if (family) found = { nome: full.endsWith(` ${family}`) ? full.slice(0, -family.length - 1) : "", cognome: family };
    else found = splitName(full);
  }
  // As long as the fields of the form allow.
  return { nome: found.nome.slice(0, 80), cognome: found.cognome.slice(0, 80), guessed: found.guessed ?? false };
}
