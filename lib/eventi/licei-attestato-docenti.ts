/**
 * L'attestato di partecipazione dei docenti del percorso licei, lato
 * server: chi ne ha diritto con i numeri del suo istituto, i dati del PDF,
 * il codice e il link personale.
 *
 * Chi lo riceve e il testo sono in app/eventi/vivere-piu-a-lungo/licei/
 * attestato/docenti.ts (`aventiDirittoAttestatoDocenti`): qui si leggono le
 * righe e si passano a quella regola, la stessa per il pannello dello staff,
 * l'email, l'area docenti e le rotte del PDF.
 *
 * Il PDF non si conserva: si genera a ogni richiesta dai dati del percorso,
 * e con la cancellazione dei dati di fine corso non si genera piu.
 *
 * Solo server: usa il client con service role.
 */

import { createHmac, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { erroreSchemaMancante } from "@/lib/eventi/licei-server";
import { EDIZIONE_CONCLUSA } from "@/lib/eventi/licei-edizione";
import { chiaveAttestato, istitutoLeggibile } from "@/lib/eventi/licei-attestato";
import { SITE_URL, STATI_ADESIONE_CHE_ACCETTANO } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import {
  CHIAVE_AVVISO_ATTESTATO_DOCENTI,
  aventiDirittoAttestatoDocenti,
  type AdesioneAttestatoDocente,
  type DocenteAttestatoDocente,
  type PersonaAttestatoDocente,
  type RuoloAttestatoDocente,
} from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/docenti";
import type { DatiAttestatoDocente } from "@/lib/eventi/attestato/pdf";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = SupabaseClient<any, "public", any>;

const PAGINA = 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type RigaAttestatoDocente = PersonaAttestatoDocente & {
  istituto: string;
  /** Vuoto se non indicato. */
  comune: string;
  /** Gli studenti dell'istituto con l'iscrizione confermata (almeno uno). */
  studenti: number;
  /** I progetti di squadra consegnati dagli studenti dell'istituto. */
  progetti: number;
};

type Adesione = AdesioneAttestatoDocente & { istituto_denominazione: string | null; istituto_comune: string | null };

/** Quante righe per adesione, con stato dato, in una tabella che ha `adesione_id`. A pagine: PostgREST tronca senza dirlo. */
async function contaPerAdesione(
  db: Db,
  tabella: "licei_iscrizioni" | "licei_progetti",
  stato: string,
  adesioneId: string | undefined,
): Promise<Map<string, number>> {
  const conta = new Map<string, number>();
  for (let da = 0; ; da += PAGINA) {
    let q = db.from(tabella).select("id, adesione_id").eq("stato", stato);
    if (adesioneId) q = q.eq("adesione_id", adesioneId);
    const { data, error } = await q.order("id", { ascending: true }).range(da, da + PAGINA - 1);
    if (error) throw new Error(`${tabella}: ${error.message}`);
    const pagina = (data ?? []) as { adesione_id: string | null }[];
    for (const r of pagina) {
      if (!r.adesione_id) continue;
      conta.set(String(r.adesione_id), (conta.get(String(r.adesione_id)) ?? 0) + 1);
    }
    if (pagina.length < PAGINA) break;
  }
  return conta;
}

/**
 * I docenti dell'edizione conclusa con l'attestato, di tutte le scuole o di una sola, con i numeri
 * del loro istituto. Prima della migrazione dei docenti del progetto
 * restano i referenti. Un errore di lettura solleva: chi chiama non deve
 * scambiarlo per "nessuno".
 */
export async function attestatiDocenti(db: Db, filtro: { adesioneId?: string } = {}): Promise<RigaAttestatoDocente[]> {
  const adesioni: Adesione[] = [];
  for (let da = 0; ; da += PAGINA) {
    let q = db
      .from("licei_adesioni")
      .select("id, stato, referente_nome, referente_cognome, referente_email, istituto_denominazione, istituto_comune")
      .eq("edizione", EDIZIONE_CONCLUSA)
      .in("stato", [...STATI_ADESIONE_CHE_ACCETTANO]);
    if (filtro.adesioneId) q = q.eq("id", filtro.adesioneId);
    const { data, error } = await q.order("id", { ascending: true }).range(da, da + PAGINA - 1);
    if (error) throw new Error(`licei_adesioni: ${error.message}`);
    adesioni.push(...((data ?? []) as Adesione[]));
    if ((data ?? []).length < PAGINA) break;
  }
  if (adesioni.length === 0) return [];

  const docenti: DocenteAttestatoDocente[] = [];
  for (let da = 0; ; da += PAGINA) {
    let q = db.from("licei_docenti").select("id, adesione_id, nome, cognome, email, stato").eq("stato", "attivo");
    if (filtro.adesioneId) q = q.eq("adesione_id", filtro.adesioneId);
    const { data, error } = await q.order("id", { ascending: true }).range(da, da + PAGINA - 1);
    if (error) {
      if (erroreSchemaMancante(error, "tabella")) break;
      throw new Error(`licei_docenti: ${error.message}`);
    }
    docenti.push(...((data ?? []) as DocenteAttestatoDocente[]));
    if ((data ?? []).length < PAGINA) break;
  }

  const [confermati, progetti] = await Promise.all([
    contaPerAdesione(db, "licei_iscrizioni", "confermata", filtro.adesioneId),
    contaPerAdesione(db, "licei_progetti", "consegnato", filtro.adesioneId),
  ]);

  const perId = new Map(adesioni.map((a) => [a.id, a]));
  return aventiDirittoAttestatoDocenti({
    adesioni,
    docenti,
    confermatiPerAdesione: confermati,
    statiCheAccettano: STATI_ADESIONE_CHE_ACCETTANO,
  }).map((p) => {
    const a = perId.get(p.adesione_id);
    return {
      ...p,
      istituto: (a?.istituto_denominazione ?? "").trim(),
      comune: (a?.istituto_comune ?? "").trim(),
      studenti: confermati.get(p.adesione_id) ?? 0,
      progetti: progetti.get(p.adesione_id) ?? 0,
    };
  });
}

/**
 * L'attestato di una persona: `id` e l'adesione per il referente, la riga
 * di `licei_docenti` per un docente del progetto. Null se non ne ha diritto
 * (o se la riga non c'e piu).
 */
export async function attestatoDocenteDi(
  db: Db,
  ruolo: RuoloAttestatoDocente,
  id: string | null | undefined,
): Promise<RigaAttestatoDocente | null> {
  if (!id || !UUID.test(id)) return null;
  let adesioneId = id;
  if (ruolo === "docente") {
    const { data, error } = await db.from("licei_docenti").select("adesione_id").eq("id", id).maybeSingle();
    if (error) {
      if (erroreSchemaMancante(error, "tabella")) return null;
      throw new Error(`licei_docenti: ${error.message}`);
    }
    if (!data?.adesione_id) return null;
    adesioneId = String(data.adesione_id);
  }
  const righe = await attestatiDocenti(db, { adesioneId });
  return righe.find((r) => r.ruolo === ruolo && r.id.toLowerCase() === id.toLowerCase()) ?? null;
}

/**
 * L'attestato di chi guarda l'area docenti: c'e se l'email con gli
 * attestati e partita (lo staff l'ha provata e mandata) e se la persona ne
 * ha diritto. Il referente per la sua adesione, un docente del progetto per
 * la sua riga.
 */
export async function mioAttestatoDocente(
  db: Db,
  ctx: { ruolo: RuoloAttestatoDocente; adesione: { id: string }; docenteId: string | null },
): Promise<RigaAttestatoDocente | null> {
  const { data, error } = await db.from("licei_config").select("valore").eq("chiave", CHIAVE_AVVISO_ATTESTATO_DOCENTI).maybeSingle();
  if (error) throw new Error(`licei_config: ${error.message}`);
  if (!String(data?.valore ?? "").trim()) return null;
  return attestatoDocenteDi(db, ctx.ruolo, ctx.ruolo === "referente" ? ctx.adesione.id : ctx.docenteId);
}

/* ── Codice, PDF e link ───────────────────────────────────────────────── */

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** Ruolo e id insieme: un referente e un docente non possono avere lo stesso messaggio. */
const messaggio = (ruolo: RuoloAttestatoDocente, id: string) => `${ruolo}:${id.toLowerCase()}`;

/**
 * Il codice stampato sull'attestato: sempre lo stesso per la stessa
 * persona e lo stesso ruolo, senza tabelle, non indovinabile. Con "DOC"
 * perche non si confonda con quello di uno studente.
 */
export function codiceAttestatoDocente(p: Pick<PersonaAttestatoDocente, "ruolo" | "id">): string | null {
  const k = chiaveAttestato("codice-docente");
  if (!k) return null;
  const h = createHmac("sha256", k).update(messaggio(p.ruolo, p.id)).digest();
  let s = "";
  for (let i = 0; i < 6; i++) s += CROCKFORD[h[i] % 32];
  return `BIA-2026-DOC-${s}`;
}

export function datiPdfDocente(r: RigaAttestatoDocente): DatiAttestatoDocente | null {
  const codice = codiceAttestatoDocente(r);
  if (!codice) return null;
  return {
    nome: `${r.nome} ${r.cognome}`.trim(),
    ruolo: r.ruolo,
    istituto: istitutoLeggibile(r),
    studenti: r.studenti,
    progetti: r.progetti,
    codice,
  };
}

/** "Attestato-Maria-Bianchi.pdf": solo ASCII, per ogni browser. */
export function nomeFileAttestatoDocente(r: Pick<PersonaAttestatoDocente, "nome" | "cognome">): string {
  const slug = `${r.nome} ${r.cognome}`
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `Attestato-${slug || "docente"}.pdf`;
}

/** "r" o "d", l'id in 16 byte, un punto, la firma: in base64url. Chiave propria, diversa da quella degli studenti. */
const TOKEN = /^([rd])([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{22})$/;

const firma = (k: Buffer, ruolo: RuoloAttestatoDocente, id: string) =>
  createHmac("sha256", k).update(messaggio(ruolo, id)).digest().subarray(0, 16);

export function firmaLinkAttestatoDocente(p: Pick<PersonaAttestatoDocente, "ruolo" | "id">): string | null {
  const k = chiaveAttestato("link-docente");
  if (!k || !UUID.test(p.id)) return null;
  const byte = Buffer.from(p.id.replace(/-/g, ""), "hex");
  return `${p.ruolo === "referente" ? "r" : "d"}${byte.toString("base64url")}.${firma(k, p.ruolo, p.id).toString("base64url")}`;
}

export function leggiLinkAttestatoDocente(token: string | null | undefined): { ruolo: RuoloAttestatoDocente; id: string } | null {
  const k = chiaveAttestato("link-docente");
  if (!k || typeof token !== "string" || token.length > 100) return null;
  const m = TOKEN.exec(token.trim());
  if (!m) return null;
  const ruolo: RuoloAttestatoDocente = m[1] === "r" ? "referente" : "docente";
  const byte = Buffer.from(m[2], "base64url");
  if (byte.length !== 16) return null;
  const hex = byte.toString("hex");
  const id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  const data = Buffer.from(m[3], "base64url");
  const attesa = firma(k, ruolo, id);
  if (data.length !== attesa.length || !timingSafeEqual(data, attesa)) return null;
  return { ruolo, id };
}

/** Il link dell'email: scarica il PDF senza accesso, finche ci sono i dati del percorso. */
export function linkAttestatoDocente(p: Pick<PersonaAttestatoDocente, "ruolo" | "id">): string | null {
  const t = firmaLinkAttestatoDocente(p);
  return t ? `${SITE_URL}/api/eventi/licei/attestato/docente?t=${t}` : null;
}
