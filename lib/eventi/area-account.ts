/**
 * Which area of the site an account belongs to.
 *
 * Everyone lands on /member-portal after signing in or registering. This says
 * what else an account has, so that page can link to it: students of the
 * programmes their student area, teachers their console, judges of the
 * evaluation committees their committee area. It grants nothing: each area
 * checks the session on its own. Server only: it reads with the service role,
 * always for the account of the session.
 */

import { liceiAdminClient } from "@/lib/eventi/licei-server";
import {
  COMMISSIONE_PATH as COMMISSIONE_LICEI_PATH,
  STUDENTE_PATH as STUDENTE_LICEI_PATH,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import {
  COMMISSIONE_PATH as COMMISSIONE_UNIVERSITA_PATH,
  STUDENTE_PATH as STUDENTE_UNIVERSITA_PATH,
} from "@/app/eventi/vivere-piu-a-lungo/universita/content";

export type AreaAccount = {
  /** Staff of the Foundation (`partnership_level = admin`). */
  staff: boolean;
  /** Staff, member or partner of the Foundation. */
  portale: boolean;
  /** Teacher of the high-school programme: referente, or project teacher not revoked. */
  docente: boolean;
  /** The student area, if the account is a student of a programme; otherwise null. */
  studente: string | null;
  /**
   * The committee area, if the account is an active judge (high schools
   * first, then university); otherwise null.
   */
  commissione: string | null;
};

/** Levels of the Foundation itself. */
const LIVELLI_PORTALE = new Set(["admin", "member", "partner"]);

/**
 * The area of an account. Missing tables count as empty; any other failed
 * read gives null, and the portal shows its general view.
 */
export async function areaAccount(userId: string): Promise<AreaAccount | null> {
  const client = liceiAdminClient();
  if (!client) return null;
  try {
    const [profilo, referente, docente, licei, universita, giudiceLicei, giudiceUniversita] = await Promise.all([
      client.from("profiles").select("partnership_level").eq("id", userId).maybeSingle(),
      client.from("licei_adesioni").select("id").eq("user_id", userId).neq("stato", "ritirata").limit(1),
      client.from("licei_docenti").select("id").eq("user_id", userId).in("stato", ["invitato", "attivo"]).limit(1),
      client
        .from("licei_iscrizioni")
        .select("id")
        .eq("user_id", userId)
        .in("stato", ["in_attesa", "confermata"])
        .limit(1),
      client.from("universita_candidature").select("id").eq("user_id", userId).limit(1),
      client.from("licei_commissari").select("id").eq("user_id", userId).eq("attivo", true).limit(1),
      client.from("universita_commissari").select("id").eq("user_id", userId).eq("attivo", true).limit(1),
    ]);
    if (profilo.error) throw new Error(profilo.error.message);
    const ce = (r: { data: unknown[] | null; error: unknown }) => !r.error && (r.data ?? []).length > 0;

    const livello = profilo.data?.partnership_level ?? "";
    const portale = LIVELLI_PORTALE.has(livello);
    const isDocente = ce(referente) || ce(docente);
    const studente = isDocente
      ? null
      : ce(licei)
        ? STUDENTE_LICEI_PATH
        : ce(universita)
          ? STUDENTE_UNIVERSITA_PATH
          : null;
    const commissione = ce(giudiceLicei)
      ? COMMISSIONE_LICEI_PATH
      : ce(giudiceUniversita)
        ? COMMISSIONE_UNIVERSITA_PATH
        : null;
    return { staff: livello === "admin", portale, docente: isDocente, studente, commissione };
  } catch (err) {
    console.error("Area dell'account non letta:", err);
    return null;
  }
}
