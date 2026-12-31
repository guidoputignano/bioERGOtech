/**
 * L'attestato di partecipazione dei licei, lato server: chi ne ha diritto,
 * i dati che vanno sul PDF, il codice e il link personale.
 *
 * La regola sta in `statoAttestato` ed e una sola per tutti: l'area dello
 * studente, la console dei docenti, il pannello dello staff, le email e le
 * rotte del PDF la chiamano con gli stessi dati, cosi non possono dire cose
 * diverse sulla stessa persona (vedi app/eventi/vivere-piu-a-lungo/licei/
 * attestato/regole.ts per i requisiti).
 *
 * Le lezioni si contano per slug, solo fra quelle del corso: la rotta che le
 * salva accetta qualsiasi slug, e un conteggio di righe potrebbe gonfiarsi.
 * Se la lettura non riesce lo stato e "non letto" (null), mai "non idoneo".
 *
 * Il PDF non si conserva: si genera a ogni richiesta dai dati del percorso, e
 * con la cancellazione dei dati di fine corso non si genera piu.
 *
 * Solo server: usa il client con service role.
 */

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { SUBMITTABLE_LESSONS } from "@/app/courses/course-data";
import { lessonProgress } from "@/lib/course/requirements";
import { normalizzaClasse } from "@/lib/eventi/licei-iscrizioni";
import { accountAltrui } from "@/lib/eventi/licei-correggi-email";
import { erroreSchemaMancante } from "@/lib/eventi/licei-server";
import { EDIZIONE_CONCLUSA, edizioneDi } from "@/lib/eventi/licei-edizione";
import {
  SITE_URL,
  STATI_ADESIONE_CHE_ACCETTANO,
  consegnaFuoriConcorso,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import type { StatoAttestato } from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/regole";
import type { DatiAttestato } from "@/lib/eventi/attestato/pdf";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = SupabaseClient<any, "public", any>;

const PAGINA = 1000;
const SLUG_CORSO = new Set(SUBMITTABLE_LESSONS.map((l) => l.slug));

/* ── Le lezioni ───────────────────────────────────────────────────────── */

/**
 * Le lezioni del corso con riflessione di ogni utente. `letto: false` se una
 * lettura non riesce: chi chiama mostra "non disponibile", non "non idoneo".
 */
export async function lezioniPerUtenti(
  db: Db,
  userIds: (string | null | undefined)[],
): Promise<{ letto: boolean; perUtente: Map<string, string[]> }> {
  const ids = [...new Set(userIds.filter((x): x is string => !!x))];
  const perUtente = new Map<string, string[]>();
  // 40 persone per richiesta: con 21 lezioni a testa resta sotto il tetto.
  for (let i = 0; i < ids.length; i += 40) {
    const blocco = ids.slice(i, i + 40);
    for (let da = 0; ; da += PAGINA) {
      const { data, error } = await db
        .from("lesson_submissions")
        .select("user_id, lesson_slug")
        .in("user_id", blocco)
        .order("id", { ascending: true })
        .range(da, da + PAGINA - 1);
      if (error) {
        console.error("Attestato licei: lezioni non lette:", error.message);
        return { letto: false, perUtente: new Map() };
      }
      for (const r of (data ?? []) as { user_id: string; lesson_slug: string }[]) {
        if (!SLUG_CORSO.has(r.lesson_slug)) continue;
        const v = perUtente.get(r.user_id) ?? [];
        if (!v.includes(r.lesson_slug)) v.push(r.lesson_slug);
        perUtente.set(r.user_id, v);
      }
      if (!data || data.length < PAGINA) break;
    }
  }
  return { letto: true, perUtente };
}

/* ── La regola ────────────────────────────────────────────────────────── */

export type IngressoStato = {
  iscrizioneConfermata: boolean;
  scuolaPartecipa: boolean;
  /** Le lezioni fatte (slug del corso), o null se non si sono potute leggere. */
  lezioni: string[] | null;
  progettoConsegnato: boolean;
  finalista: boolean;
};

export function statoAttestato(i: IngressoStato): StatoAttestato {
  const iscrizione_ok = i.iscrizioneConfermata && i.scuolaPartecipa;
  const base = {
    lezioni_totali: SUBMITTABLE_LESSONS.length,
    progetto_ok: i.progettoConsegnato,
    iscrizione_ok,
    finalista: i.progettoConsegnato && i.finalista,
  };
  if (i.lezioni === null) {
    return {
      ...base,
      lezioni_fatte: null,
      lezioni_mancanti: [],
      indirizzo: null,
      lezioni_ok: null,
      // Se manca gia qualcos'altro, la risposta non dipende dalle lezioni.
      idoneo: iscrizione_ok && i.progettoConsegnato ? null : false,
    };
  }
  const p = lessonProgress(i.lezioni);
  return {
    ...base,
    lezioni_fatte: p.done,
    lezioni_mancanti: p.missingCore.map((m) => m.number),
    indirizzo: p.trackDone,
    lezioni_ok: p.complete,
    idoneo: iscrizione_ok && i.progettoConsegnato && p.complete,
  };
}

/* ── Le righe del percorso ────────────────────────────────────────────── */

export type RigaAttestato = {
  iscrizione_id: string;
  user_id: string | null;
  nome: string;
  cognome: string;
  email: string;
  classe: string;
  adesione_id: string;
  istituto: string;
  comune: string;
  progetto: string | null;
  /** Progetto consegnato dopo il termine del concorso: conta, ma non e stato valutato. */
  progetto_fuori_concorso: boolean;
  stato: StatoAttestato;
};

type AdesioneLetta = {
  istituto_denominazione: string | null;
  istituto_comune: string | null;
  stato: string | null;
  edizione?: string | null;
};

type IscrizioneLetta = {
  id: string;
  user_id: string | null;
  nome: string | null;
  cognome: string | null;
  email: string | null;
  classe: string | null;
  stato: string;
  adesione_id: string;
  squadra_id: string | null;
  licei_adesioni: AdesioneLetta | AdesioneLetta[] | null;
};

type ProgettoLetto = {
  squadra_id: string;
  stato: string;
  titolo: string | null;
  finalista: boolean | null;
  consegnato_at?: string | null;
};

const COLONNE_ISCRIZIONE =
  "id, user_id, nome, cognome, email, classe, stato, adesione_id, squadra_id, licei_adesioni!inner(istituto_denominazione, istituto_comune, stato, edizione)";

const uno = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? (v[0] ?? null) : (v ?? null));

async function tutte<T>(
  cosa: string,
  query: (da: number, a: number) => PromiseLike<{ data: unknown; error: { code?: string; message?: string } | null }>,
): Promise<T[]> {
  const righe: T[] = [];
  for (let da = 0; ; da += PAGINA) {
    const { data, error } = await query(da, da + PAGINA - 1);
    if (error) throw new Error(`${cosa}: ${error.message ?? "lettura non riuscita"}`);
    const pagina = (data ?? []) as T[];
    righe.push(...pagina);
    if (pagina.length < PAGINA) break;
  }
  return righe;
}

function riga(i: IscrizioneLetta, progetto: ProgettoLetto | null, lezioni: string[] | null): RigaAttestato {
  const a = uno(i.licei_adesioni);
  const consegnato = progetto?.stato === "consegnato";
  return {
    iscrizione_id: i.id,
    user_id: i.user_id,
    nome: (i.nome ?? "").trim(),
    cognome: (i.cognome ?? "").trim(),
    email: (i.email ?? "").trim(),
    classe: (i.classe ?? "").trim(),
    adesione_id: i.adesione_id,
    istituto: (a?.istituto_denominazione ?? "").trim(),
    comune: (a?.istituto_comune ?? "").trim(),
    progetto: consegnato ? (progetto?.titolo ?? "").trim() || null : null,
    progetto_fuori_concorso: consegnato && consegnaFuoriConcorso(progetto?.consegnato_at),
    stato: statoAttestato({
      iscrizioneConfermata: i.stato === "confermata",
      // L'attestato, la sua regola e il suo codice sono dell'edizione conclusa.
      scuolaPartecipa: STATI_ADESIONE_CHE_ACCETTANO.has(a?.stato ?? "") && edizioneDi(a) === EDIZIONE_CONCLUSA,
      lezioni,
      progettoConsegnato: consegnato,
      // Un progetto fuori concorso non e mai finalista, qualunque cosa dica il dato.
      finalista: progetto?.finalista === true && !(consegnato && consegnaFuoriConcorso(progetto?.consegnato_at)),
    }),
  };
}

/**
 * Le iscrizioni legate all'account di un altro (di un docente dell'istituto,
 * o con un'altra email): le lezioni di quell'account non sono dello
 * studente, quindi per l'attestato non si contano (stato "non disponibile",
 * come nella console dei docenti). Se il controllo non riesce, non si
 * rilascia niente a nessuno della scuola: meglio un "riprova" che un
 * attestato sulle lezioni di un altro.
 */
async function iscrizioniAltrui(db: Db, iscrizioni: IscrizioneLetta[]): Promise<Set<string> | null> {
  const perScuola = new Map<string, IscrizioneLetta[]>();
  for (const i of iscrizioni) if (i.user_id) perScuola.set(i.adesione_id, [...(perScuola.get(i.adesione_id) ?? []), i]);
  const altrui = new Set<string>();
  try {
    for (const [adesioneId, righe] of perScuola) {
      const m = await accountAltrui(db, adesioneId, righe.map((r) => ({ id: r.id, email: r.email ?? "", user_id: r.user_id })), "");
      for (const id of m.keys()) altrui.add(id);
    }
  } catch (err) {
    console.error("Attestato licei: account delle iscrizioni non verificati:", err instanceof Error ? err.message : String(err));
    return null;
  }
  return altrui;
}

/**
 * Gli studenti confermati dell'edizione conclusa (di tutte le scuole, o di una sola) con lo stato
 * del loro attestato. `lezioni_lette: false` se le lezioni non si sono
 * potute leggere: lo stato di tutti ha allora `idoneo` null dove conta.
 */
export async function attestatiStudenti(
  db: Db,
  filtro: { adesioneId?: string } = {},
): Promise<{ lezioni_lette: boolean; righe: RigaAttestato[] }> {
  const iscrizioni = await tutte<IscrizioneLetta>("licei_iscrizioni", (da, a) => {
    let q = db
      .from("licei_iscrizioni")
      .select(COLONNE_ISCRIZIONE)
      .eq("licei_adesioni.edizione", EDIZIONE_CONCLUSA)
      .eq("stato", "confermata");
    if (filtro.adesioneId) q = q.eq("adesione_id", filtro.adesioneId);
    return q.order("id", { ascending: true }).range(da, a);
  });
  const squadre = [...new Set(iscrizioni.map((i) => i.squadra_id).filter((x): x is string => !!x))];
  const progetti = new Map<string, ProgettoLetto>();
  for (let i = 0; i < squadre.length; i += 100) {
    const { data, error } = await db
      .from("licei_progetti")
      .select("squadra_id, stato, titolo, finalista, consegnato_at")
      .in("squadra_id", squadre.slice(i, i + 100));
    if (error) throw new Error(`licei_progetti: ${error.message}`);
    for (const p of (data ?? []) as ProgettoLetto[]) progetti.set(p.squadra_id, p);
  }
  const [lezioni, altrui] = await Promise.all([
    lezioniPerUtenti(db, iscrizioni.map((i) => i.user_id)),
    iscrizioniAltrui(db, iscrizioni),
  ]);
  const lette = lezioni.letto && altrui !== null;
  return {
    lezioni_lette: lette,
    righe: iscrizioni.map((i) =>
      riga(
        i,
        i.squadra_id ? (progetti.get(i.squadra_id) ?? null) : null,
        !lette || altrui.has(i.id) ? null : i.user_id ? (lezioni.perUtente.get(i.user_id) ?? []) : [],
      ),
    ),
  };
}

/** Lo stato di una sola iscrizione (e della sua scuola, se indicata). */
export async function attestatoDi(
  db: Db,
  iscrizioneId: string,
  filtro: { adesioneId?: string } = {},
): Promise<RigaAttestato | null> {
  let q = db.from("licei_iscrizioni").select(COLONNE_ISCRIZIONE).eq("id", iscrizioneId);
  if (filtro.adesioneId) q = q.eq("adesione_id", filtro.adesioneId);
  const { data, error } = await q.maybeSingle();
  if (error) {
    if (erroreSchemaMancante(error)) return null;
    throw new Error(`licei_iscrizioni: ${error.message}`);
  }
  if (!data) return null;
  const i = data as IscrizioneLetta;
  let progetto: ProgettoLetto | null = null;
  if (i.squadra_id) {
    const r = await db
      .from("licei_progetti")
      .select("squadra_id, stato, titolo, finalista, consegnato_at")
      .eq("squadra_id", i.squadra_id)
      .maybeSingle();
    if (r.error) throw new Error(`licei_progetti: ${r.error.message}`);
    progetto = (r.data as ProgettoLetto | null) ?? null;
  }
  const [lezioni, altrui] = await Promise.all([
    i.user_id ? lezioniPerUtenti(db, [i.user_id]) : Promise.resolve({ letto: true, perUtente: new Map<string, string[]>() }),
    iscrizioniAltrui(db, [i]),
  ]);
  const lette = lezioni.letto && altrui !== null && !altrui.has(i.id);
  return riga(i, progetto, !lette ? null : i.user_id ? (lezioni.perUtente.get(i.user_id) ?? []) : []);
}

/* ── Il PDF ───────────────────────────────────────────────────────────── */

/** "4A" diventa "Classe 4ª A"; quello che non si riconosce resta com'e scritto. */
export function classeLeggibile(classe: string): string {
  const c = classe.trim();
  const m = /^([3-5])([A-Z]{1,3})$/.exec(normalizzaClasse(c));
  if (m) return `Classe ${m[1]}ª ${m[2]}`;
  return c ? `Classe ${c}` : "";
}

export function istitutoLeggibile(r: Pick<RigaAttestato, "istituto" | "comune">): string {
  const comune = r.comune && !r.istituto.toLowerCase().includes(r.comune.toLowerCase()) ? `, ${r.comune}` : "";
  return `${r.istituto}${comune}`;
}

/* ── Codice e link ────────────────────────────────────────────────────── */

const chiave = (uso: string): Buffer | null => {
  const base = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base) return null;
  return createHash("sha256").update(`licei-attestato-${uso}:v1:${base}`).digest();
};

/** La stessa derivazione per l'attestato dei docenti, con usi propri (`lib/eventi/licei-attestato-docenti.ts`). */
export const chiaveAttestato = chiave;

const CROCKFORD = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/**
 * Il codice stampato sull'attestato: sempre lo stesso per la stessa
 * iscrizione, senza tabelle, e non indovinabile per le altre.
 */
export function codiceAttestato(iscrizioneId: string): string | null {
  const k = chiave("codice");
  if (!k) return null;
  const h = createHmac("sha256", k).update(iscrizioneId.toLowerCase()).digest();
  let s = "";
  for (let i = 0; i < 6; i++) s += CROCKFORD[h[i] % 32];
  return `BIA-2026-${s}`;
}

export function datiPdf(r: RigaAttestato): DatiAttestato | null {
  const codice = codiceAttestato(r.iscrizione_id);
  if (!codice || !r.stato.idoneo || r.stato.lezioni_fatte === null) return null;
  return {
    nome: `${r.nome} ${r.cognome}`.trim(),
    classe: classeLeggibile(r.classe),
    istituto: istitutoLeggibile(r),
    progetto: r.progetto ?? "",
    finalista: r.stato.finalista,
    valutato: !r.progetto_fuori_concorso,
    lezioni: r.stato.lezioni_fatte,
    codice,
  };
}

/** "Attestato-Giulia-Rossi.pdf": solo ASCII, per ogni browser. */
export function nomeFileAttestato(r: Pick<RigaAttestato, "nome" | "cognome">): string {
  const slug = `${r.nome} ${r.cognome}`
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^A-Za-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `Attestato-${slug || "studente"}.pdf`;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TOKEN = /^([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{22})$/;

const firma = (k: Buffer, id: string) => createHmac("sha256", k).update(id.toLowerCase()).digest().subarray(0, 16);

/** Il token del link personale: "<iscrizione in 16 byte>.<firma>", in base64url. */
export function firmaLinkAttestato(iscrizioneId: string): string | null {
  const k = chiave("link");
  if (!k || !UUID.test(iscrizioneId)) return null;
  const byte = Buffer.from(iscrizioneId.replace(/-/g, ""), "hex");
  return `${byte.toString("base64url")}.${firma(k, iscrizioneId).toString("base64url")}`;
}

export function leggiLinkAttestato(token: string | null | undefined): string | null {
  const k = chiave("link");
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

/** Il link dell'email del rilascio: scarica il PDF senza accesso. */
export function linkAttestato(iscrizioneId: string): string | null {
  const t = firmaLinkAttestato(iscrizioneId);
  return t ? `${SITE_URL}/api/eventi/licei/attestato?t=${t}` : null;
}

/* ── La risposta HTTP ─────────────────────────────────────────────────── */

/** Il PDF come allegato da scaricare, mai in cache. */
export function rispostaPdf(byte: Uint8Array, nomeFile: string): Response {
  return new Response(new Uint8Array(byte), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${nomeFile}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
