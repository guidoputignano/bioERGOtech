/**
 * Il sondaggio "Che cosa vorresti da noi?", lato server: i link personali,
 * la lettura di un invito con il contesto dello studente, il salvataggio
 * della risposta, gli inviti del calendario e i dati per il pannello staff.
 *
 * Il link. Come per il questionario di fine percorso: ogni invito ha un id
 * casuale, e il link porta quell'id firmato con una chiave derivata dalla
 * chiave di servizio (`licei-sondaggio:v1`, diversa da quella del
 * questionario: una firma non vale per l'altro). Nel database non c'e
 * nessun token da rubare, e il promemoria ricostruisce lo stesso link.
 *
 * Le risposte NON sono anonime: la riga dell'invito tiene l'iscrizione e,
 * quando lo studente risponde, una fotografia di nome, email, istituto,
 * classe e squadra. Restano anche se l'iscrizione si cancella con la
 * chiusura del percorso (la chiave esterna e `on delete set null`), fino al
 * 30 giugno 2027 promesso nell'informativa della pagina.
 *
 * Chi le vede. Le rotte dello staff restituiscono solo i totali finche
 * `sondaggio_nomi_visibili` in licei_config non vale "true": la regola sta
 * in `datiPannelloSondaggio`, che le rotte usano tutte.
 *
 * Nei log, mai il token, l'email o il contenuto delle risposte.
 *
 * Solo server: usa il client con service role.
 */

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import {
  CHIAVE_NOMI_VISIBILI,
  DOMANDE,
  SONDAGGIO_PATH,
  VERSIONE_SONDAGGIO,
  nomiVisibili,
  perSquadra,
  rispostaInParole,
  totaliSondaggio,
  type Risposte,
  type TotaleDomanda,
  type TotaleSquadra,
} from "@/app/eventi/vivere-piu-a-lungo/licei/sondaggio/regole";
import { erroreSchemaMancante } from "@/lib/eventi/licei-server";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = SupabaseClient<any, "public", any>;

export const TABELLA_SONDAGGIO = "licei_sondaggio";

const PAGINA = 1000;

/* ── Il link personale ────────────────────────────────────────────────── */

const chiave = (): Buffer | null => {
  const base = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base) return null;
  return createHash("sha256").update(`licei-sondaggio:v1:${base}`).digest();
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TOKEN = /^([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{22})$/;

const firma = (k: Buffer, id: string) => createHmac("sha256", k).update(id.toLowerCase()).digest().subarray(0, 16);

/** "<id in 16 byte>.<firma>", in base64url: 45 caratteri. */
export function firmaSondaggio(id: string): string | null {
  const k = chiave();
  if (!k || !UUID.test(id)) return null;
  const byte = Buffer.from(id.replace(/-/g, ""), "hex");
  return `${byte.toString("base64url")}.${firma(k, id).toString("base64url")}`;
}

/** L'id dell'invito, se il token e integro e firmato da noi; altrimenti null. */
export function leggiFirmaSondaggio(token: string | null | undefined): string | null {
  const k = chiave();
  if (!k || typeof token !== "string" || token.length > 100) return null;
  const m = TOKEN.exec(token.trim());
  if (!m) return null;
  const byte = Buffer.from(m[1], "base64url");
  if (byte.length !== 16) return null;
  const hex = byte.toString("hex");
  const id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  const data = Buffer.from(m[2], "base64url");
  const attesa = firma(k, id);
  if (data.length !== attesa.length || !timingSafeEqual(data, attesa)) return null;
  return id;
}

export function linkSondaggio(id: string): string | null {
  const t = firmaSondaggio(id);
  return t ? `${SITE_URL}${SONDAGGIO_PATH}?t=${t}` : null;
}

/* ── Un invito, con lo studente ───────────────────────────────────────── */

export type ContestoSondaggio = {
  id: string;
  risposto: boolean;
  /** Il nome di battesimo, per il saluto. */
  nome: string;
  /** La fotografia che si salva con la risposta. */
  foto: {
    nome: string;
    cognome: string;
    email: string;
    istituto: string;
    classe: string;
    squadra_id: string | null;
    squadra: string | null;
  };
  /** La squadra ha un progetto consegnato: dal database, non chiesto. */
  conProgetto: boolean;
};

/**
 * `presente: false` prima della migrazione; `invito: null` se l'invito non
 * esiste o la sua iscrizione non c'e piu.
 */
export async function leggiInvitoSondaggio(
  db: Db,
  id: string,
): Promise<{ presente: false } | { presente: true; invito: ContestoSondaggio | null }> {
  const { data, error } = await db
    .from(TABELLA_SONDAGGIO)
    .select("id, iscrizione_id, risposto_at")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    if (erroreSchemaMancante(error)) return { presente: false };
    throw new Error(`${TABELLA_SONDAGGIO}: ${error.message}`);
  }
  if (!data?.iscrizione_id) return { presente: true, invito: null };

  const { data: isc, error: e1 } = await db
    .from("licei_iscrizioni")
    .select("id, nome, cognome, email, classe, adesione_id, squadra_id")
    .eq("id", data.iscrizione_id)
    .maybeSingle();
  if (e1) throw new Error(`licei_iscrizioni: ${e1.message}`);
  if (!isc) return { presente: true, invito: null };

  const [adesione, squadra, progetto] = await Promise.all([
    db.from("licei_adesioni").select("istituto_denominazione").eq("id", isc.adesione_id).maybeSingle(),
    isc.squadra_id
      ? db.from("licei_squadre").select("id, nome").eq("id", isc.squadra_id).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    isc.squadra_id
      ? db.from("licei_progetti").select("id").eq("squadra_id", isc.squadra_id).eq("stato", "consegnato").limit(1)
      : Promise.resolve({ data: [], error: null }),
  ]);
  for (const r of [adesione, squadra, progetto]) {
    if (r.error) throw new Error(`sondaggio, contesto: ${r.error.message}`);
  }

  const nome = String(isc.nome ?? "").trim();
  return {
    presente: true,
    invito: {
      id: String(data.id),
      risposto: !!data.risposto_at,
      nome: nome.split(/\s+/)[0] ?? "",
      foto: {
        nome,
        cognome: String(isc.cognome ?? "").trim(),
        email: String(isc.email ?? "").trim(),
        istituto: String((adesione.data as { istituto_denominazione?: string } | null)?.istituto_denominazione ?? "").trim(),
        classe: String(isc.classe ?? "").trim(),
        squadra_id: squadra.data ? String((squadra.data as { id: string }).id) : null,
        squadra: squadra.data ? String((squadra.data as { nome?: string }).nome ?? "").trim() : null,
      },
      conProgetto: Array.isArray(progetto.data) && progetto.data.length > 0,
    },
  };
}

export type EsitoRispostaSondaggio = "ok" | "gia_risposto" | "non_trovato" | "assente";

/**
 * Salva la risposta, una volta sola: l'aggiornamento vale solo se la riga
 * non ha ancora risposte, quindi due invii insieme dallo stesso link ne
 * salvano uno. `assente`: la tabella non c'e (migrazione non applicata).
 */
export async function registraRispostaSondaggio(
  db: Db,
  c: ContestoSondaggio,
  risposte: Risposte,
): Promise<EsitoRispostaSondaggio> {
  const { data, error } = await db
    .from(TABELLA_SONDAGGIO)
    .update({
      risposte,
      versione: VERSIONE_SONDAGGIO,
      risposto_at: new Date().toISOString(),
      con_progetto: c.conProgetto,
      ...c.foto,
    })
    .eq("id", c.id)
    .is("risposto_at", null)
    .select("id");
  if (error) {
    if (erroreSchemaMancante(error)) return "assente";
    throw new Error(`${TABELLA_SONDAGGIO}: ${error.message}`);
  }
  if ((data ?? []).length > 0) return "ok";
  const { data: c2 } = await db.from(TABELLA_SONDAGGIO).select("id").eq("id", c.id).maybeSingle();
  return c2 ? "gia_risposto" : "non_trovato";
}

/* ── Gli inviti, per il calendario ────────────────────────────────────── */

export type InvitoSondaggio = { id: string; iscrizione_id: string | null; risposto: boolean };

/** Tutti gli inviti. `null` prima della migrazione. */
export async function leggiInvitiSondaggio(db: Db): Promise<InvitoSondaggio[] | null> {
  const out: InvitoSondaggio[] = [];
  for (let da = 0; ; da += PAGINA) {
    const { data, error } = await db
      .from(TABELLA_SONDAGGIO)
      .select("id, iscrizione_id, risposto_at")
      .order("id", { ascending: true })
      .range(da, da + PAGINA - 1);
    if (error) {
      if (erroreSchemaMancante(error)) return null;
      throw new Error(`${TABELLA_SONDAGGIO}: ${error.message}`);
    }
    const pagina = (data ?? []) as { id: string; iscrizione_id: string | null; risposto_at: string | null }[];
    out.push(...pagina.map((r) => ({ id: String(r.id), iscrizione_id: r.iscrizione_id, risposto: !!r.risposto_at })));
    if (pagina.length < PAGINA) break;
  }
  return out;
}

/**
 * Crea gli inviti che mancano (uno per iscrizione, anche se il passo si
 * ripete) e li rilegge: i link si costruiscono dagli id salvati, cosi il
 * promemoria e un secondo giro mandano lo stesso link.
 */
export async function creaInvitiSondaggio(db: Db, iscrizioni: string[]): Promise<InvitoSondaggio[] | null> {
  const righe = [...new Set(iscrizioni.filter((id) => UUID.test(id)))].map((iscrizione_id) => ({ iscrizione_id }));
  for (let i = 0; i < righe.length; i += 500) {
    const { error } = await db
      .from(TABELLA_SONDAGGIO)
      .upsert(righe.slice(i, i + 500), { onConflict: "iscrizione_id", ignoreDuplicates: true });
    if (error) {
      if (erroreSchemaMancante(error)) return null;
      throw new Error(`${TABELLA_SONDAGGIO}: ${error.message}`);
    }
  }
  return leggiInvitiSondaggio(db);
}

/* ── Il pannello staff ────────────────────────────────────────────────── */

type RigaRisposta = {
  id: string;
  risposte: Record<string, unknown> | null;
  con_progetto: boolean | null;
  nome: string | null;
  cognome: string | null;
  email: string | null;
  istituto: string | null;
  classe: string | null;
  squadra_id: string | null;
  squadra: string | null;
};

/** Le righe con una risposta. `null` prima della migrazione. Con i dati personali: solo per chi li puo vedere. */
async function righeRisposte(db: Db, conDatiPersonali: boolean): Promise<RigaRisposta[] | null> {
  const colonne = conDatiPersonali
    ? "id, risposte, con_progetto, nome, cognome, email, istituto, classe, squadra_id, squadra"
    : "id, risposte, con_progetto";
  const out: RigaRisposta[] = [];
  for (let da = 0; ; da += PAGINA) {
    const { data, error } = await db
      .from(TABELLA_SONDAGGIO)
      .select(colonne)
      .not("risposto_at", "is", null)
      .order("id", { ascending: true })
      .range(da, da + PAGINA - 1);
    if (error) {
      if (erroreSchemaMancante(error)) return null;
      throw new Error(`${TABELLA_SONDAGGIO}: ${error.message}`);
    }
    const pagina = (data ?? []) as unknown as RigaRisposta[];
    out.push(...pagina);
    if (pagina.length < PAGINA) break;
  }
  return out;
}

/** Il flag, letto dal database a ogni richiesta: mai dal browser. */
export async function leggiNomiVisibili(db: Db): Promise<boolean> {
  const { data, error } = await db.from("licei_config").select("valore").eq("chiave", CHIAVE_NOMI_VISIBILI).maybeSingle();
  if (error) throw new Error(`licei_config: ${error.message}`);
  return nomiVisibili(data?.valore);
}

/** Accende o spegne il flag. Scrive solo licei_config. */
export async function scriviNomiVisibili(db: Db, visibili: boolean, autore: string): Promise<void> {
  const adesso = new Date().toISOString();
  const { error } = await db
    .from("licei_config")
    .upsert(
      { chiave: CHIAVE_NOMI_VISIBILI, valore: visibili ? "true" : "false", aggiornato_at: adesso, aggiornato_by: autore },
      { onConflict: "chiave" },
    );
  if (error) throw new Error(`licei_config: ${error.message}`);
}

export type RigaStudente = {
  nome: string;
  cognome: string;
  email: string;
  istituto: string;
  classe: string;
  squadra: string;
  con_progetto: boolean;
  /** Una cella per domanda, nell'ordine di DOMANDE, in parole. */
  risposte: string[];
};

export type DatiPannelloSondaggio =
  | { disponibile: false }
  | {
      disponibile: true;
      invitati: number;
      hanno_risposto: number;
      con_progetto: number;
      domande: TotaleDomanda[];
      nomi_visibili: false;
    }
  | {
      disponibile: true;
      invitati: number;
      hanno_risposto: number;
      con_progetto: number;
      domande: TotaleDomanda[];
      nomi_visibili: true;
      squadre: TotaleSquadra[];
      studenti: RigaStudente[];
    };

/**
 * I dati per il pannello. Senza il flag, solo totali: nessuna colonna
 * personale si legge nemmeno dal database. Con il flag, anche la tabella
 * per squadra e quella per studente (con i testi liberi).
 */
export async function datiPannelloSondaggio(db: Db): Promise<DatiPannelloSondaggio> {
  const visibili = await leggiNomiVisibili(db);
  const inviti = await leggiInvitiSondaggio(db);
  if (inviti === null) return { disponibile: false };
  const righe = await righeRisposte(db, visibili);
  if (righe === null) return { disponibile: false };

  const totali = totaliSondaggio(righe);
  const base = {
    disponibile: true as const,
    invitati: inviti.length,
    hanno_risposto: totali.risposte,
    con_progetto: totali.con_progetto,
    domande: totali.domande,
  };
  if (!visibili) return { ...base, nomi_visibili: false };

  const studenti: RigaStudente[] = righe
    .map((r) => ({
      nome: r.nome ?? "",
      cognome: r.cognome ?? "",
      email: r.email ?? "",
      istituto: r.istituto ?? "",
      classe: r.classe ?? "",
      squadra: r.squadra ?? "",
      con_progetto: r.con_progetto === true,
      risposte: DOMANDE.map((d) => rispostaInParole(d, r.risposte)),
    }))
    .sort(
      (a, b) =>
        a.istituto.localeCompare(b.istituto, "it") ||
        a.squadra.localeCompare(b.squadra, "it") ||
        a.cognome.localeCompare(b.cognome, "it") ||
        a.nome.localeCompare(b.nome, "it"),
    );
  return { ...base, nomi_visibili: true, squadre: perSquadra(righe), studenti };
}

/** Le righe del CSV: intestazione, poi una riga per studente. Solo con il flag acceso (lo controlla la rotta). */
export function righeCsvSondaggio(studenti: RigaStudente[]): string[][] {
  const intestazione = ["Nome", "Cognome", "Email", "Istituto", "Classe", "Squadra", "Progetto consegnato", ...DOMANDE.map((d) => d.testo)];
  return [
    intestazione,
    ...studenti.map((s) => [s.nome, s.cognome, s.email, s.istituto, s.classe, s.squadra, s.con_progetto ? "Sì" : "No", ...s.risposte]),
  ];
}
