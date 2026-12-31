/**
 * Reading and writing the consent of an account (`profiles.consensi`, migration
 * 20270102000000). Server only, always with the service role: a trigger keeps
 * the column out of reach of the browser, so the time and the text are not
 * something the account can rewrite.
 *
 * `consensi` is a list, one entry for each version accepted: a new version adds
 * an entry and keeps the proof of the one before. For a registration with the
 * email the entry is written by the database, when the account is created.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { STATI_ISCRIZIONE_ATTIVI } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { versioniInVigore } from "@/app/eventi/vivere-piu-a-lungo/licei/versioni";
import { CONSENT_TEXT, type ConsentShown } from "@/lib/auth/consent";
import type { AreaAccount } from "@/lib/eventi/area-account";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = SupabaseClient<any, "public", any>;

/** Where it was given: the sign-up form, Google from the sign-up page, or the step at the first access. */
export type ConsentSource = "registrazione" | "google" | "accesso";
export type Consent = ConsentShown & { ts: string; origine: ConsentSource };

/** Is this the sentence and are these the documents in force now? Nothing else counts, whoever sends it. */
export function isCurrent(c: unknown): c is ConsentShown {
  const x = c as Partial<ConsentShown> | null | undefined;
  const now = versioniInVigore();
  return (
    x?.testo === CONSENT_TEXT &&
    x.versioni?.informativa_studenti === now.informativa_studenti &&
    x.versioni?.regolamento === now.regolamento
  );
}

/** The consent to the versions in force, null if there is none, undefined if it could not be read. */
export async function currentConsent(client: Db, userId: string): Promise<Consent | null | undefined> {
  const { data, error } = await client.from("profiles").select("consensi").eq("id", userId).maybeSingle();
  if (error) {
    console.error("Account consent not read:", error.message);
    return undefined;
  }
  const list: unknown[] = Array.isArray(data?.consensi) ? data.consensi : [];
  return (list.find(isCurrent) as Consent | undefined) ?? null;
}

/** Saves the consent to the versions in force, with the time of the server. False if it could not be saved. */
export async function recordConsent(client: Db, user: { id: string; email?: string | null }, origine: ConsentSource): Promise<boolean> {
  const { data, error } = await client.from("profiles").select("consensi").eq("id", user.id).maybeSingle();
  if (error) {
    console.error("Account consent not saved:", error.message);
    return false;
  }
  const before: unknown[] = Array.isArray(data?.consensi) ? data.consensi : [];
  if (before.some(isCurrent)) return true;
  const entry: Consent = { testo: CONSENT_TEXT, versioni: versioniInVigore(), ts: new Date().toISOString(), origine };
  const consensi = [...before, entry];
  const saved = data
    ? await client.from("profiles").update({ consensi }).eq("id", user.id)
    : await client.from("profiles").insert({ id: user.id, email: user.email ?? "", consensi });
  if (saved.error) console.error("Account consent not saved:", saved.error.message);
  return !saved.error;
}

/**
 * Did this student already accept the same things when joining a school, before
 * the consent moved to the account? The three points are the same (14 years,
 * privacy notice, rules), so My space does not ask again. It does not count for
 * joining a school of the new edition, whose documents are different ones. It
 * ends by itself when the registrations of 2026 are deleted.
 */
async function acceptedWithSchool(client: Db, userId: string): Promise<boolean> {
  const { data, error } = await client
    .from("licei_iscrizioni")
    .select("dichiarazioni_testo")
    .eq("user_id", userId)
    .in("stato", [...STATI_ISCRIZIONE_ATTIVI]);
  if (error) console.error("School declarations not read:", error.message);
  return (data ?? []).some(({ dichiarazioni_testo: d }) => !!d?.privacy && !!d?.eta_14 && !!d?.regolamento);
}

/**
 * Does My space stop here until the consent is given? Not for staff, members
 * and partners of the Foundation, teachers and judges: the documents are for
 * students, and they come here for their own tools. When the account or its
 * consent cannot be read nobody is stopped: it could not be saved either.
 */
export async function mustConsent(client: Db | null, userId: string, area: AreaAccount | null): Promise<boolean> {
  if (!client || !area || area.portale || area.docente || area.commissione) return false;
  if ((await currentConsent(client, userId)) !== null) return false;
  return !(await acceptedWithSchool(client, userId));
}
