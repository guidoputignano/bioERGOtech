/**
 * La scuola di un codice, e il legame di un account con una scuola: quello
 * che serve a "Join your school" (`app/auth/join`), alla registrazione e alla
 * rotta delle iscrizioni. Solo server: legge con il service role.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { STATI_ADESIONE_CHE_ACCETTANO } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { altroRuoloDellAccount } from "@/lib/eventi/licei-correggi-email";
import { EDIZIONE_IN_CORSO, edizioneDi } from "@/lib/eventi/licei-edizione";
import { CODICE_RE, normalizzaCodice } from "@/lib/eventi/licei-iscrizioni";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = SupabaseClient<any, "public", any>;

export type ScuolaDaCodice =
  | { esito: "trovata"; id: string; istituto: string; comune: string }
  /**
   * `in_verifica`: l'adesione c'e, ma lo staff non l'ha ancora confermata.
   * `edizione_conclusa`: il codice e di un'edizione passata.
   */
  | { esito: "sconosciuta" | "in_verifica" | "edizione_conclusa" | "errore" };

export async function scuolaDaCodice(client: Db, codice: string): Promise<ScuolaDaCodice> {
  const c = normalizzaCodice(codice);
  if (!CODICE_RE.test(c)) return { esito: "sconosciuta" };
  const { data, error } = await client
    .from("licei_adesioni")
    .select("id, stato, edizione, istituto_denominazione, istituto_comune")
    .eq("codice", c)
    .maybeSingle();
  if (error) {
    console.error("Licei: scuola dal codice non letta:", error.message);
    return { esito: "errore" };
  }
  if (!data) return { esito: "sconosciuta" };
  // Ogni adesione ha il suo codice, e quello di un'edizione conclusa e ancora
  // in giro per la scuola: circolari, chat, vecchie email. Non iscrive piu a
  // niente, nemmeno alla nuova edizione della stessa scuola: il docente ne ha
  // ricevuto uno nuovo.
  if (data.edizione !== EDIZIONE_IN_CORSO) return { esito: "edizione_conclusa" };
  /**
   * Un istituto accetta studenti solo dopo che lo staff ne ha confermato
   * l'adesione. Il codice gira per forza di cose in tutta la scuola, quindi
   * senza questo controllo basterebbe conoscerlo per iscriversi a un istituto
   * la cui adesione e ancora da verificare.
   */
  if (!STATI_ADESIONE_CHE_ACCETTANO.has(data.stato)) return { esito: "in_verifica" };
  return { esito: "trovata", id: data.id, istituto: data.istituto_denominazione ?? "", comune: data.istituto_comune ?? "" };
}

export type LegameScuola =
  | { tipo: "iscritto"; stato: "in_attesa" | "confermata"; istituto: string }
  /** Docenti, giudici, universita, membri della Fondazione: non si iscrivono come studenti. */
  | { tipo: "docente" | "altro_ruolo" }
  | { tipo: "libero" };

/**
 * A che punto e un account con la sua scuola. Decide solo che cosa mostrare:
 * chi puo iscriversi lo controlla la rotta, e se una lettura non riesce qui
 * l'account risulta libero.
 */
export async function legameScuola(client: Db, userId: string): Promise<LegameScuola> {
  const [ruolo, { data: righe }] = await Promise.all([
    altroRuoloDellAccount(client, userId),
    client
      .from("licei_iscrizioni")
      .select("stato, licei_adesioni(istituto_denominazione, edizione)")
      .eq("user_id", userId)
      .in("stato", ["in_attesa", "confermata"]),
  ]);
  if (ruolo === "docente") return { tipo: "docente" };
  // Conta solo l'edizione in corso: chi ha partecipato a quella conclusa puo
  // iscriversi di nuovo. Fra due iscrizioni vale quella confermata.
  const attuali = (righe ?? []).filter((r) => edizioneDi(r.licei_adesioni) === EDIZIONE_IN_CORSO);
  const riga = attuali.find((r) => r.stato === "confermata") ?? attuali[0];
  if (riga) {
    const adesione = riga.licei_adesioni as unknown as { istituto_denominazione?: string } | null;
    return { tipo: "iscritto", stato: riga.stato, istituto: adesione?.istituto_denominazione ?? "" };
  }
  if (ruolo && ruolo !== "staff" && ruolo !== "iscrizione") return { tipo: "altro_ruolo" };
  return { tipo: "libero" };
}
