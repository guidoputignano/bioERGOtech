/**
 * Il calendario automatico della Commissione dei licei: promemoria di
 * consegna, smistamento, promemoria ai giudici, ridistribuzione, copertura
 * con la riserva. Lo esegue ogni mattina il cron
 * (`/api/cron/licei-commissione`); lo staff puo farlo partire anche dal
 * pannello, con lo stesso effetto.
 *
 * Ogni passo e dovuto da una data (`PASSI_AUTOMATICI`) e si fa una volta:
 * la chiave `auto_<passo>` in `licei_config` lo segna come fatto. Ogni
 * invio ha la sua prenotazione (`inviaAvvisoUnaVolta`), quindi un passo
 * rifatto (cron e pannello insieme, o un invio fallito a meta) non manda
 * due volte la stessa email. Le assegnazioni si aggiungono con
 * `ignoreDuplicates`, e la regola guarda quelle che ci sono gia: rifare lo
 * smistamento non cambia niente.
 *
 * Prima della migrazione 20261231100000 i passi che ne hanno bisogno non
 * partono e lo dicono; i promemoria di consegna partono comunque.
 *
 * Solo server: usa il client con service role.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import type { Resend } from "resend";
import { erroreSchemaMancante, leggiChiusuraPercorso } from "@/lib/eventi/licei-server";
import { EDIZIONE_CONCLUSA } from "@/lib/eventi/licei-edizione";
import {
  STATI_ADESIONE_CHE_ACCETTANO,
  consegnaFuoriConcorso,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import {
  GIUDICI_PER_PROGETTO,
  APERTI_PER_CHIEDERE_ALTRI,
  OFFERTA_ALTRI_FINO,
  PASSI_AUTOMATICI,
  TESTI_SMISTAMENTO,
  altriAperti,
  type SceltaAltri,
  PROGETTI_MAX_PER_GIUDICE,
  SCADENZA_GIUDICI,
  SCHEDE_MINIME,
  chiavePasso,
  type IdPasso,
} from "@/app/eventi/vivere-piu-a-lungo/licei/smistamento";
import {
  assegnazioneAttiva,
  bisognoSmistamento,
  pianoAssegnazioni,
  progettiExtra,
  type AssegnazioneLetta,
  type NuovaAssegnazione,
} from "@/lib/eventi/licei-smistamento";
import {
  RISPOSTE_AVVISI,
  chiaveAvvisoTalk,
  chiaveEsitoAvvisoTalk,
  destinatariUnici,
  inviaAvvisoUnaVolta,
  righeDocentiAvviso,
  righeStudentiAvviso,
  type Destinatario,
} from "@/lib/eventi/licei-avvisi";
import * as E from "@/lib/eventi/licei-commissione-email";
import { linkDiventaGiudice, mentorDaInvitare } from "@/lib/eventi/licei-mentor-giudici";
import { accessiGiudici, promemoriaAccessoGiudici } from "@/lib/eventi/licei-commissari";
import {
  avvisoTalkDocenti,
  avvisoTalkEmailHtml,
  avvisoTalkStudenti,
  promemoriaTalkIscritti,
  promemoriaTalkIscrittiDocenti,
  promemoriaTalkNonIscritti,
} from "@/lib/eventi/licei-email";
import { destinatariPromemoriaTalk } from "@/lib/eventi/talk-promemoria";
import { TALKS, talkConcluso } from "@/app/eventi/vivere-piu-a-lungo/talk/content";
import {
  CHIAVE_SALVATAGGIO_CORRETTO,
  MIGRAZIONE_SALVATAGGIO,
  QUESTIONARIO_CHIUDE_LABEL,
} from "@/app/eventi/vivere-piu-a-lungo/licei/questionario/domande";
import {
  MIGRAZIONE_QUESTIONARIO,
  TABELLA_INVITI,
  linkQuestionario,
} from "@/lib/eventi/licei-questionario";
import { attestatiStudenti, linkAttestato, type RigaAttestato } from "@/lib/eventi/licei-attestato";
import {
  MIGRAZIONE_SONDAGGIO,
  SONDAGGIO_CHIUDE_LABEL,
  sondaggioAperto,
} from "@/app/eventi/vivere-piu-a-lungo/licei/sondaggio/regole";
import {
  creaInvitiSondaggio,
  leggiInvitiSondaggio,
  linkSondaggio,
  type InvitoSondaggio,
} from "@/lib/eventi/licei-sondaggio";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Db = SupabaseClient<any, "public", any>;
export type Invio = Pick<Resend, "batch">;

const PAGINA = 1000;
const MIGRAZIONE = "20261231100000_licei_smistamento";

/* ── Letture ──────────────────────────────────────────────────────────── */

type Esito<T> = { presente: boolean; righe: T[] };

/** Tutte le righe, a pagine. Una tabella o colonna mancante torna `presente: false`. */
async function tutte<T>(
  cosa: string,
  query: (da: number, a: number) => PromiseLike<{ data: unknown; error: { code?: string; message?: string } | null }>,
): Promise<Esito<T>> {
  const righe: T[] = [];
  for (let da = 0; ; da += PAGINA) {
    const { data, error } = await query(da, da + PAGINA - 1);
    if (error) {
      if (erroreSchemaMancante(error)) return { presente: false, righe: [] };
      throw new Error(`${cosa}: ${error.message ?? "lettura non riuscita"}`);
    }
    const pagina = (data ?? []) as T[];
    righe.push(...pagina);
    if (pagina.length < PAGINA) break;
  }
  return { presente: true, righe };
}

export type Giudice = {
  id: string;
  nome: string;
  cognome: string;
  email: string;
  ruolo: string | null;
  diritto_voto: boolean;
  attivo: boolean;
  temi: string[];
  riserva: boolean;
};

export type ProgettoConsegnato = {
  id: string;
  titolo: string;
  temi: string[] | null;
  adesione_id: string;
  squadra_id: string;
};

export type Assegnazione = AssegnazioneLetta & { id: string; origine: string };

export type Scheda = { progetto_id: string; commissario_id: string; chiusa: boolean };

export async function leggiGiudici(db: Db): Promise<Giudice[]> {
  const { righe } = await tutte<Record<string, unknown>>("licei_commissari", (da, a) =>
    db.from("licei_commissari").select("*").order("created_at", { ascending: true }).range(da, a),
  );
  return righe.map((r) => ({
    id: String(r.id),
    nome: String(r.nome ?? ""),
    cognome: String(r.cognome ?? ""),
    email: String(r.email ?? ""),
    ruolo: (r.ruolo as string | null) ?? null,
    diritto_voto: r.diritto_voto !== false,
    attivo: r.attivo !== false,
    temi: Array.isArray(r.temi) ? (r.temi as string[]) : [],
    riserva: r.riserva === true,
  }));
}

export async function leggiAssegnazioni(db: Db): Promise<Esito<Assegnazione>> {
  return tutte<Assegnazione>("licei_assegnazioni", (da, a) =>
    db
      .from("licei_assegnazioni")
      .select("id, progetto_id, commissario_id, origine, conflitto, rimossa_at")
      .order("created_at", { ascending: true })
      .range(da, a),
  );
}

export async function leggiProgettiConsegnati(db: Db): Promise<ProgettoConsegnato[]> {
  // `*` e non l'elenco delle colonne: prima della migrazione `temi` non c'e.
  const { righe } = await tutte<Record<string, unknown>>("licei_progetti", (da, a) =>
    db.from("licei_progetti").select("*").eq("stato", "consegnato").order("consegnato_at", { ascending: true }).range(da, a),
  );
  // I progetti consegnati dopo il termine del concorso (consegna tardiva)
  // non vanno ai giudici: fuori da smistamento, copertura, altri.
  return righe
    .filter((r) => !consegnaFuoriConcorso(r.consegnato_at as string | null))
    .map((r) => ({
      id: String(r.id),
      titolo: String(r.titolo ?? ""),
      temi: Array.isArray(r.temi) ? (r.temi as string[]) : null,
      adesione_id: String(r.adesione_id),
      squadra_id: String(r.squadra_id),
    }));
}

export async function leggiSchede(db: Db): Promise<Scheda[]> {
  const { righe } = await tutte<Scheda>("licei_valutazioni", (da, a) =>
    db.from("licei_valutazioni").select("progetto_id, commissario_id, chiusa").order("id", { ascending: true }).range(da, a),
  );
  return righe;
}

/** La colonna dei temi c'e? E il segno che la migrazione 20261231100000 e applicata. */
export async function migrazioneApplicata(db: Db): Promise<boolean> {
  const { error } = await db.from("licei_assegnazioni").select("id").limit(1);
  if (!error) return true;
  if (erroreSchemaMancante(error)) return false;
  throw new Error(`licei_assegnazioni: ${error.message}`);
}

/** Tutto quello che serve per decidere, letto una volta. */
export type Quadro = {
  giudici: Giudice[];
  assegnazioni: Esito<Assegnazione>;
  progetti: ProgettoConsegnato[];
  schede: Scheda[];
};

export async function leggiQuadro(db: Db): Promise<Quadro> {
  const [giudici, assegnazioni, progetti, schede] = await Promise.all([
    leggiGiudici(db),
    leggiAssegnazioni(db),
    leggiProgettiConsegnati(db),
    leggiSchede(db),
  ]);
  return { giudici, assegnazioni, progetti, schede };
}

/** I numeri che servono a tutti: chi vota, chi e in riserva, quante schede. */
export function analizza(q: Quadro) {
  const votanti = q.giudici.filter((g) => g.attivo && g.diritto_voto);
  const validi = new Set(votanti.map((g) => g.id));
  const ordinari = votanti.filter((g) => !g.riserva);
  const riserva = votanti.filter((g) => g.riserva);
  const chiusa = new Set(q.schede.filter((s) => s.chiusa).map((s) => `${s.progetto_id}:${s.commissario_id}`));
  const chiusePerProgetto = new Map<string, number>();
  for (const s of q.schede) {
    if (s.chiusa && validi.has(s.commissario_id)) {
      chiusePerProgetto.set(s.progetto_id, (chiusePerProgetto.get(s.progetto_id) ?? 0) + 1);
    }
  }
  const consegnati = new Set(q.progetti.map((p) => p.id));
  const attive = q.assegnazioni.righe.filter((a) => assegnazioneAttiva(a) && consegnati.has(a.progetto_id));
  const perGiudice = new Map<string, { assegnati: number; chiusi: number; schede: number }>();
  for (const g of q.giudici) perGiudice.set(g.id, { assegnati: 0, chiusi: 0, schede: 0 });
  for (const a of attive) {
    const c = perGiudice.get(a.commissario_id);
    if (!c) continue;
    c.assegnati += 1;
    if (chiusa.has(`${a.progetto_id}:${a.commissario_id}`)) c.chiusi += 1;
  }
  for (const s of q.schede) {
    const c = perGiudice.get(s.commissario_id);
    if (c) c.schede += 1;
  }
  return { votanti, validi, ordinari, riserva, chiusa, chiusePerProgetto, attive, perGiudice };
}

/* ── Scritture ────────────────────────────────────────────────────────── */

type Origine = "smistamento" | "richiesta" | "sostituzione" | "ridistribuzione" | "riserva" | "staff";

async function inserisci(db: Db, nuove: NuovaAssegnazione[], origine: Origine): Promise<void> {
  if (nuove.length === 0) return;
  for (let i = 0; i < nuove.length; i += 200) {
    const { error } = await db
      .from("licei_assegnazioni")
      .upsert(
        nuove.slice(i, i + 200).map((n) => ({ ...n, origine })),
        { onConflict: "progetto_id,commissario_id", ignoreDuplicates: true },
      );
    if (error) throw new Error(`licei_assegnazioni: ${error.message}`);
  }
}

/** Quante nuove assegnazioni per giudice. */
const contaPer = (nuove: NuovaAssegnazione[]) => {
  const m = new Map<string, number>();
  for (const n of nuove) m.set(n.commissario_id, (m.get(n.commissario_id) ?? 0) + 1);
  return m;
};

/**
 * Lo smistamento, e la sua manutenzione: a ogni progetto consegnato i
 * giudici attivi che gli mancano fino a `GIUDICI_PER_PROGETTO`, presi fra i
 * giudici ordinari (non la riserva). Rifatto, aggiunge solo quello che
 * manca: un giudice disattivato, un conflitto, un progetto consegnato dopo.
 */
export async function assicuraSmistamento(
  db: Db,
  q: Quadro,
  origine: Origine = "smistamento",
): Promise<NuovaAssegnazione[]> {
  // Chi non vota piu (disattivato, o diventato consultivo) lascia i progetti
  // che non ha chiuso: la riga si toglie, cosi se viene riattivato non si
  // ritrova con progetti che nel frattempo hanno gia un altro giudice.
  const a0 = analizza(q);
  const decadute = a0.attive.filter(
    (r) => !a0.validi.has(r.commissario_id) && !a0.chiusa.has(`${r.progetto_id}:${r.commissario_id}`),
  );
  if (decadute.length > 0) {
    const adesso = new Date().toISOString();
    const ids = new Set(decadute.map((r) => r.id));
    for (let i = 0; i < decadute.length; i += 200) {
      const { error } = await db
        .from("licei_assegnazioni")
        .update({ rimossa_at: adesso })
        .in("id", decadute.slice(i, i + 200).map((r) => r.id));
      if (error) throw new Error(`licei_assegnazioni: ${error.message}`);
    }
    q = { ...q, assegnazioni: { ...q.assegnazioni, righe: q.assegnazioni.righe.map((r) => (ids.has(r.id) ? { ...r, rimossa_at: adesso } : r)) } };
  }
  const a = analizza(q);
  const come = (n: NuovaAssegnazione[]) => n.map((x) => ({ ...x, conflitto: false, rimossa_at: null }));

  // Prima una lettura a ogni progetto, poi la seconda: se il tetto di
  // `PROGETTI_MAX_PER_GIUDICE` non basta per tutte e due, nessun progetto
  // resta senza giudice e quelli con una lettura sola si vedono nel pannello.
  const prima = pianoAssegnazioni(
    q.progetti,
    a.ordinari,
    q.assegnazioni.righe,
    bisognoSmistamento(q.progetti, q.assegnazioni.righe, a.validi, 1),
    PROGETTI_MAX_PER_GIUDICE,
  );
  let righe = [...q.assegnazioni.righe, ...come(prima)];
  // Un progetto che nessun ordinario puo prendere (tetto, conflitti): la riserva.
  const senza = bisognoSmistamento(q.progetti, righe, a.validi, 1);
  const riserva1 = senza.size > 0 && a.riserva.length > 0 ? pianoAssegnazioni(q.progetti, a.riserva, righe, senza) : [];
  righe = [...righe, ...come(riserva1)];
  const seconda = pianoAssegnazioni(
    q.progetti,
    a.ordinari,
    righe,
    bisognoSmistamento(q.progetti, righe, a.validi, GIUDICI_PER_PROGETTO),
    PROGETTI_MAX_PER_GIUDICE,
  );
  const nuove = [...prima, ...riserva1, ...seconda];
  await inserisci(db, nuove, origine);
  return nuove;
}

const contaProgetti = (nuove: NuovaAssegnazione[]) => {
  const m = new Map<string, number>();
  for (const n of nuove) m.set(n.progetto_id, (m.get(n.progetto_id) ?? 0) + 1);
  return m;
};

/** Apre le schede della Commissione, se sono chiuse. */
async function apriValutazione(db: Db): Promise<boolean> {
  const { data } = await db.from("licei_config").select("valore").eq("chiave", "stato_valutazione").maybeSingle();
  if ((data?.valore ?? "") === "aperta") return false;
  const { error } = await db
    .from("licei_config")
    .upsert(
      { chiave: "stato_valutazione", valore: "aperta", aggiornato_at: new Date().toISOString(), aggiornato_by: null },
      { onConflict: "chiave" },
    );
  if (error) throw new Error(`licei_config: ${error.message}`);
  return true;
}

/**
 * Toglie a un giudice le assegnazioni attive senza scheda chiusa, e le
 * affida alla riserva (o, senza riserva, agli altri giudici). Serve alla
 * ridistribuzione del 2 dicembre e al bottone dello staff.
 */
export async function ridistribuisci(
  db: Db,
  q: Quadro,
  daTogliere: string[],
): Promise<{ tolte: Map<string, number>; nuove: NuovaAssegnazione[] }> {
  const a = analizza(q);
  const togli = new Set(daTogliere);
  const tolte = new Map<string, number>();
  const adesso = new Date().toISOString();
  const righeTolte: string[] = [];
  for (const r of a.attive) {
    if (!togli.has(r.commissario_id) || a.chiusa.has(`${r.progetto_id}:${r.commissario_id}`)) continue;
    righeTolte.push(r.id);
    tolte.set(r.commissario_id, (tolte.get(r.commissario_id) ?? 0) + 1);
  }
  for (let i = 0; i < righeTolte.length; i += 200) {
    const { error } = await db
      .from("licei_assegnazioni")
      .update({ rimossa_at: adesso })
      .in("id", righeTolte.slice(i, i + 200));
    if (error) throw new Error(`licei_assegnazioni: ${error.message}`);
  }
  const tolteSet = new Set(righeTolte);
  const esistenti = q.assegnazioni.righe.map((r) => (tolteSet.has(r.id) ? { ...r, rimossa_at: adesso } : r));
  const validi = new Set([...a.validi].filter((id) => !togli.has(id)));
  const conRiserva = a.riserva.length > 0;
  const pool = (conRiserva ? a.riserva : a.ordinari).filter((g) => !togli.has(g.id));
  const bisogno = bisognoSmistamento(q.progetti, esistenti, validi, GIUDICI_PER_PROGETTO);
  // Agli ordinari, solo fino al tetto delle due ore; la riserva non ne ha.
  const nuove = pianoAssegnazioni(q.progetti, pool, esistenti, bisogno, conRiserva ? Infinity : PROGETTI_MAX_PER_GIUDICE);
  await inserisci(db, nuove, "ridistribuzione");
  return { tolte, nuove };
}

/**
 * La copertura dopo la scadenza dei giudici: a ogni progetto con meno di
 * `SCHEDE_MINIME` schede chiuse, i giudici della riserva che mancano. Le
 * assegnazioni della riserva ancora aperte contano gia: la riserva sta
 * lavorando.
 */
export async function copertura(db: Db, q: Quadro): Promise<{ nuove: NuovaAssegnazione[]; scoperti: number }> {
  // Scaduto il termine, le schede non chiuse dei giudici ordinari non contano
  // piu: le assegnazioni si tolgono, cosi il progetto passa alla riserva e
  // nessun progetto e letto piu di due volte.
  const a0 = analizza(q);
  const riservaSet = new Set(a0.riserva.map((g) => g.id));
  const scadute = a0.attive.filter(
    (r) => !riservaSet.has(r.commissario_id) && !a0.chiusa.has(`${r.progetto_id}:${r.commissario_id}`),
  );
  if (scadute.length > 0) {
    const adesso = new Date().toISOString();
    for (let i = 0; i < scadute.length; i += 200) {
      const { error } = await db
        .from("licei_assegnazioni")
        .update({ rimossa_at: adesso })
        .in("id", scadute.slice(i, i + 200).map((r) => r.id));
      if (error) throw new Error(`licei_assegnazioni: ${error.message}`);
    }
    const ids = new Set(scadute.map((r) => r.id));
    q = { ...q, assegnazioni: { ...q.assegnazioni, righe: q.assegnazioni.righe.map((r) => (ids.has(r.id) ? { ...r, rimossa_at: adesso } : r)) } };
  }
  const a = analizza(q);
  const riservaIds = new Set(a.riserva.map((g) => g.id));
  const aperteRiserva = new Map<string, number>();
  for (const r of a.attive) {
    if (riservaIds.has(r.commissario_id) && !a.chiusa.has(`${r.progetto_id}:${r.commissario_id}`)) {
      aperteRiserva.set(r.progetto_id, (aperteRiserva.get(r.progetto_id) ?? 0) + 1);
    }
  }
  const bisogno = new Map<string, number>();
  for (const p of q.progetti) {
    const manca = SCHEDE_MINIME - (a.chiusePerProgetto.get(p.id) ?? 0) - (aperteRiserva.get(p.id) ?? 0);
    if (manca > 0) bisogno.set(p.id, manca);
  }
  const pool = a.riserva.length > 0 ? a.riserva : a.ordinari;
  const nuove = pianoAssegnazioni(q.progetti, pool, q.assegnazioni.righe, bisogno);
  await inserisci(db, nuove, "riserva");
  const coperte = contaProgetti(nuove);
  const scoperti = [...bisogno].filter(([id, n]) => (coperte.get(id) ?? 0) < n).length;
  return { nuove, scoperti };
}

/* ── Azioni del giudice ───────────────────────────────────────────────── */

/**
 * "Conosco questa squadra": l'assegnazione passa in conflitto e il
 * progetto riceve un altro giudice. Torna l'id del sostituto, o null se
 * non ce n'e (lo staff lo vede nel pannello: progetto con un giudice solo).
 */
export async function segnaConflitto(
  db: Db,
  commissarioId: string,
  progettoId: string,
): Promise<{ ok: true; sostituto: Giudice | null } | { ok: false; errore: string }> {
  const q = await leggiQuadro(db);
  const a = analizza(q);
  const riga = a.attive.find((r) => r.commissario_id === commissarioId && r.progetto_id === progettoId);
  if (!riga) return { ok: false, errore: "Questo progetto non è fra i suoi." };
  if (a.chiusa.has(`${progettoId}:${commissarioId}`)) {
    return { ok: false, errore: "Ha già chiuso la scheda di questo progetto: per toglierla, ci scriva." };
  }
  const { error } = await db.from("licei_assegnazioni").update({ conflitto: true }).eq("id", riga.id);
  if (error) throw new Error(`licei_assegnazioni: ${error.message}`);
  const dopo = { ...q, assegnazioni: { ...q.assegnazioni, righe: q.assegnazioni.righe.map((r) => (r.id === riga.id ? { ...r, conflitto: true } : r)) } };
  const solo = { ...dopo, progetti: dopo.progetti.filter((p) => p.id === progettoId) };
  const nuove = await assicuraSmistamento(db, solo, "sostituzione");
  const sostituto = nuove[0] ? q.giudici.find((g) => g.id === nuove[0].commissario_id) ?? null : null;
  return { ok: true, sostituto };
}

/* ── "Ho tempo, me ne dia altri" ──────────────────────────────────────── */

type Analisi = ReturnType<typeof analizza>;

/**
 * I giudici "fermi": votano, hanno progetti dallo smistamento (non chiesti
 * da loro con "Ho tempo, me ne dia altri") e non hanno salvato nemmeno una
 * scheda. La stessa regola della ridistribuzione del 2 dicembre.
 */
export const giudiciFermi = (a: Analisi): Giudice[] => {
  const nonChiesti = new Map<string, number>();
  for (const r of a.attive) {
    if (r.origine !== "richiesta") nonChiesti.set(r.commissario_id, (nonChiesti.get(r.commissario_id) ?? 0) + 1);
  }
  return a.votanti.filter((g) => (nonChiesti.get(g.id) ?? 0) > 0 && a.perGiudice.get(g.id)!.schede === 0);
};

async function ridistribuzioneFatta(db: Db): Promise<boolean> {
  const { data } = await db.from("licei_config").select("valore").eq("chiave", chiavePasso("ridistribuzione")).maybeSingle();
  return !!String(data?.valore ?? "").trim();
}

/**
 * Le assegnazioni come le vede la scelta dei progetti in piu: finche la
 * ridistribuzione del 2 dicembre non e fatta, la lettura di un giudice fermo
 * non conta (solo in memoria: nessuno perde i suoi progetti prima di
 * mercoledi, come promette il promemoria del 30 novembre). Cosi chi ha
 * finito prende i progetti che mercoledi andrebbero alla riserva. Se il
 * giudice fermo riprende prima di mercoledi, quel progetto avra una terza
 * lettura: un parere in piu, indipendente, che la media assorbe.
 */
function righePerAltri(q: Quadro, a: Analisi, fatta: boolean): AssegnazioneLetta[] {
  if (fatta) return q.assegnazioni.righe;
  const fermi = new Set(giudiciFermi(a).map((g) => g.id));
  return q.assegnazioni.righe.map((r) =>
    fermi.has(r.commissario_id) && r.origine !== "richiesta" && assegnazioneAttiva(r) ? { ...r, rimossa_at: "fermo" } : r,
  );
}

export type StatoAltriGiudice = {
  /** Progetti in piu gia ricevuti (attivi). */
  ricevuti: number;
  /** Schede ancora da chiudere fra i progetti affidati dallo smistamento. */
  aperti_propri: number;
  /** Progetti che gli si potrebbero affidare adesso. */
  disponibili: number;
  aperto: boolean;
};

function calcolaAltri(q: Quadro, a: Analisi, g: Giudice, fatta: boolean): StatoAltriGiudice & { candidati: string[] } {
  const mie = a.attive.filter((r) => r.commissario_id === g.id);
  const ricevuti = mie.filter((r) => r.origine === "richiesta").length;
  const aperti_propri = mie.filter((r) => r.origine !== "richiesta" && !a.chiusa.has(`${r.progetto_id}:${g.id}`)).length;
  const candidati = progettiExtra(
    q.progetti.filter((p) => (a.chiusePerProgetto.get(p.id) ?? 0) < SCHEDE_MINIME),
    { id: g.id, temi: g.temi, ruolo: g.ruolo },
    righePerAltri(q, a, fatta),
    a.chiusePerProgetto,
    Infinity,
    // Mai una terza lettura attiva.
    GIUDICI_PER_PROGETTO,
  );
  return { ricevuti, aperti_propri, disponibili: candidati.length, candidati, aperto: altriAperti() };
}

/** Lo stato per l'area del giudice; null per la riserva, per chi non vota e dopo la scadenza dei giudici. */
export async function statoAltri(db: Db, commissarioId: string): Promise<StatoAltriGiudice | null> {
  if (Date.now() > Date.parse(SCADENZA_GIUDICI)) return null;
  const q = await leggiQuadro(db);
  if (!q.assegnazioni.presente || q.assegnazioni.righe.length === 0) return null;
  const a = analizza(q);
  const g = a.ordinari.find((x) => x.id === commissarioId);
  if (!g) return null;
  const s = calcolaAltri(q, a, g, await ridistribuzioneFatta(db));
  return { ricevuti: s.ricevuti, aperti_propri: s.aperti_propri, disponibili: s.disponibili, aperto: s.aperto };
}

export type EsitoAltri =
  | { stato: "fatto"; aggiunti: number; ricevuti: number; disponibili: number; chiesti: number }
  | { stato: "occupato"; da: "calendario" | "collega" }
  | { stato: "rifiutato"; errore: string };

const LOCK_ALTRI = "altri_in_corso";

/**
 * Affida progetti in piu a chi li chiede, fino al totale scelto (5, 10, 15 o
 * 20): due clic sullo stesso numero ne danno uno solo, "10" poi "20" ne da
 * 20 in tutto. Uno alla volta, con un blocco suo (quello del calendario,
 * preso qui, farebbe saltare il giro del mattino), e mai mentre il
 * calendario sta girando.
 */
export async function assegnaAltri(db: Db, commissarioId: string, quanti: SceltaAltri): Promise<EsitoAltri> {
  if (!altriAperti()) return { stato: "rifiutato", errore: TESTI_SMISTAMENTO.altriChiuso };

  // Prima il blocco nostro, poi lo sguardo al calendario: il calendario, a
  // sua volta, aspetta che questo blocco sia libero (eseguiCalendario).
  const marca = new Date().toISOString();
  let preso = false;
  for (let i = 0; i < 5 && !preso; i++) {
    preso = await prendiLock(db, marca, LOCK_ALTRI, 60_000);
    if (!preso) await new Promise((r) => setTimeout(r, 400));
  }
  if (!preso) return { stato: "occupato", da: "collega" };
  try {
    const { data: giro } = await db.from("licei_config").select("valore").eq("chiave", LOCK).maybeSingle();
    if (giro?.valore && Date.now() - Date.parse(String(giro.valore)) < LOCK_MS) return { stato: "occupato", da: "calendario" };
    const q = await leggiQuadro(db);
    if (!q.assegnazioni.presente || q.assegnazioni.righe.length === 0) {
      return { stato: "rifiutato", errore: "I progetti non sono ancora stati smistati." };
    }
    const a = analizza(q);
    const g = a.ordinari.find((x) => x.id === commissarioId);
    if (!g) return { stato: "rifiutato", errore: "I progetti in più si affidano ai giudici della Commissione, non alla riserva." };
    if (giudiciFermi(a).some((x) => x.id === g.id)) {
      return { stato: "rifiutato", errore: "Prima di chiederne altri, cominci dai progetti che ha già: ne trova l'elenco qui sopra." };
    }
    const s = calcolaAltri(q, a, g, await ridistribuzioneFatta(db));
    if (s.aperti_propri > APERTI_PER_CHIEDERE_ALTRI) return { stato: "rifiutato", errore: TESTI_SMISTAMENTO.altriNonAncora };
    const manca = Math.max(0, quanti - s.ricevuti);
    const ids = s.candidati.slice(0, manca);
    await inserisci(db, ids.map((progetto_id) => ({ progetto_id, commissario_id: g.id })), "richiesta");
    return { stato: "fatto", aggiunti: ids.length, ricevuti: s.ricevuti + ids.length, disponibili: s.disponibili - ids.length, chiesti: quanti };
  } finally {
    await lasciaLock(db, marca, LOCK_ALTRI);
  }
}

/** La scelta piu piccola: con meno progetti da offrire, l'email non parte. */
const SCELTA_MINIMA = 5;

/**
 * L'offerta per email a chi ha chiuso tutte le schede, una volta per
 * giudice (chiave `giudice_altri_<id>`), solo se ci sono almeno 5 progetti
 * da affidargli: offrire 5 e darne 2 sarebbe una promessa mancata. Chi
 * finisce dopo la trova comunque nella sua area. Nei dettagli solo numeri.
 */
async function offriAltri(db: Db, resend: Invio, marca: string): Promise<string[]> {
  const q = await leggiQuadro(db);
  if (!q.assegnazioni.presente || q.assegnazioni.righe.length === 0) return ["Nessuna assegnazione."];
  const a = analizza(q);
  const fatta = await ridistribuzioneFatta(db);
  const { data: inviati } = await db.from("licei_config").select("chiave").like("chiave", "giudice_altri_%");
  const gia = new Set(((inviati ?? []) as { chiave: string }[]).map((r) => r.chiave));
  const finiti = a.ordinari.filter((g) => {
    const c = a.perGiudice.get(g.id)!;
    return c.assegnati > 0 && c.chiusi === c.assegnati;
  });
  let mandate = 0;
  let pochi = 0;
  const nomi: string[] = [];
  // Il bacino e uno solo per tutti: si offre finche ci sono almeno 5
  // progetti per ogni offerta, cosi chi riceve l'email trova davvero
  // qualcosa. Chi resta fuori si riconsidera al giro dopo.
  const bacino = new Set<string>();
  for (const g of finiti) for (const id of calcolaAltri(q, a, g, fatta).candidati) bacino.add(id);
  let restano = bacino.size;
  for (const g of finiti) {
    const chiave = `giudice_altri_${g.id}`;
    if (gia.has(chiave)) continue;
    const s = calcolaAltri(q, a, g, fatta);
    // Chi ha gia chiesto progetti in piu conosce gia la scelta: niente email.
    if (s.ricevuti > 0) continue;
    if (s.disponibili < SCELTA_MINIMA || restano < SCELTA_MINIMA) {
      pochi += 1;
      continue;
    }
    const r = await invia(db, resend, chiave, "Offerta", [destGiudice(g)], E.giudiceAltriSubject(),
      () => E.giudiceAltriHtml({ nome: nomeGiudice(g), chiusi: a.perGiudice.get(g.id)!.chiusi }));
    if (r.ok) {
      mandate += 1;
      restano -= SCELTA_MINIMA;
      nomi.push(`${nomeGiudice(g)}: offerta inviata`);
    }
  }
  const dettagli = [
    `${finiti.length} giudici hanno finito: ${mandate} offerte inviate${pochi ? `, ${pochi} senza abbastanza progetti da offrire` : ""}.`,
  ];
  if (mandate > 0) {
    const cosa = "Offerta di altri progetti ai giudici";
    // Una chiave per giro: un secondo giro nello stesso giorno ha il suo riepilogo.
    await invia(db, resend, `auto_offerta_altri_staff_${marca}`, "Staff", STAFF, E.staffRiepilogoSubject(cosa),
      () => E.staffRiepilogoHtml(cosa, [...dettagli, ...nomi]));
  }
  return dettagli;
}

/* ── Destinatari ──────────────────────────────────────────────────────── */

type Adesione = {
  id: string;
  istituto: string;
  referente: Destinatario;
};

type Studente = {
  id: string;
  nome: string;
  email: string;
  adesione_id: string;
  squadra_id: string | null;
};

/**
 * Le scuole che partecipano, gli studenti confermati, le squadre e i loro
 * progetti. Solo l'edizione conclusa: il calendario automatico e il suo, e
 * un passo rimasto indietro non deve scrivere a chi ha aderito alla nuova.
 */
async function leggiScuole(db: Db) {
  const adesioniR = await tutte<Record<string, string | null>>("licei_adesioni", (da, a) =>
    db
      .from("licei_adesioni")
      .select("id, istituto_denominazione, referente_nome, referente_cognome, referente_email, stato")
      .eq("edizione", EDIZIONE_CONCLUSA)
      .in("stato", [...STATI_ADESIONE_CHE_ACCETTANO])
      .order("id", { ascending: true })
      .range(da, a),
  );
  const adesioni = new Map<string, Adesione>(
    adesioniR.righe.map((r) => [
      String(r.id),
      {
        id: String(r.id),
        istituto: r.istituto_denominazione ?? "",
        referente: {
          rif: `adesione ${r.id}`,
          nome: `${r.referente_nome ?? ""} ${r.referente_cognome ?? ""}`.trim(),
          email: r.referente_email ?? "",
        },
      },
    ]),
  );

  const docentiR = await tutte<Record<string, string | null>>("licei_docenti", (da, a) =>
    db
      .from("licei_docenti")
      .select("id, adesione_id, nome, cognome, email")
      .in("stato", ["invitato", "attivo"])
      .order("id", { ascending: true })
      .range(da, a),
  );
  const docentiPer = new Map<string, Destinatario[]>();
  for (const d of docentiR.righe) {
    const id = String(d.adesione_id);
    if (!adesioni.has(id)) continue;
    docentiPer.set(id, [
      ...(docentiPer.get(id) ?? []),
      { rif: `docente ${d.id}`, nome: `${d.nome ?? ""} ${d.cognome ?? ""}`.trim(), email: d.email ?? "" },
    ]);
  }

  const studentiR = await tutte<Studente>("licei_iscrizioni", (da, a) =>
    db
      .from("licei_iscrizioni")
      .select("id, nome, email, adesione_id, squadra_id")
      .eq("stato", "confermata")
      .order("id", { ascending: true })
      .range(da, a),
  );
  const studenti = studentiR.righe.filter((s) => adesioni.has(s.adesione_id));

  const squadreR = await tutte<{ id: string; nome: string; adesione_id: string }>("licei_squadre", (da, a) =>
    db.from("licei_squadre").select("id, nome, adesione_id").order("id", { ascending: true }).range(da, a),
  );
  const squadre = new Map(squadreR.righe.map((s) => [s.id, s]));

  const progettiR = await tutte<{ squadra_id: string; stato: string; titolo: string }>("licei_progetti", (da, a) =>
    db.from("licei_progetti").select("squadra_id, stato, titolo").order("id", { ascending: true }).range(da, a),
  );
  const progettoDi = new Map(progettiR.righe.map((p) => [p.squadra_id, p]));

  /** I docenti di una scuola: prima il referente, poi i docenti del progetto. */
  const docentiDi = (adesioneId: string): Destinatario[] => {
    const a = adesioni.get(adesioneId);
    return a ? [a.referente, ...(docentiPer.get(adesioneId) ?? [])] : [];
  };

  return { adesioni, studenti, squadre, progettoDi, docentiDi };
}

/* ── Invii ────────────────────────────────────────────────────────────── */

type EsitoInvio = { ok: boolean; testo: string };

/**
 * Un invio del calendario, una volta sola. Senza destinatari non c'e
 * niente da fare, ed e un successo. Un invio di cui non parte nessuna email
 * torna da rifare: il cron di domani ci riprova.
 */
async function invia(
  db: Db,
  resend: Invio,
  chiave: string,
  cosa: string,
  righe: Destinatario[],
  subject: string,
  html: (d: Destinatario) => string,
  /** La chiave dell'esito, se non e `<chiave>_esito` (gli avvisi del pannello hanno la loro). */
  chiaveEsito: string = `${chiave}_esito`,
): Promise<EsitoInvio> {
  const { destinatari, scartate } = destinatariUnici(righe, chiave);
  if (destinatari.length === 0 && scartate === 0) return { ok: true, testo: `${cosa}: nessun destinatario` };
  const r = await inviaAvvisoUnaVolta(db, resend, {
    chiave,
    chiaveEsito,
    autore: null,
    etichetta: chiave.replace(/_/g, "-"),
    destinatari,
    scartate,
    subject,
    html,
  });
  if (r.stato === "inviato") return { ok: true, testo: `${cosa}: ${r.esito.inviate} inviate${r.esito.fallite ? `, ${r.esito.fallite} non partite` : ""}` };
  if (r.stato === "gia_inviato") return { ok: true, testo: `${cosa}: già inviate` };
  if (r.stato === "nessuna_partita") return { ok: false, testo: `${cosa}: nessuna email partita, si riprova` };
  return { ok: false, testo: `${cosa}: prenotazione non riuscita, si riprova` };
}

const STAFF: Destinatario[] = [{ rif: "staff", nome: "", email: RISPOSTE_AVVISI }];

const nomeGiudice = (g: Giudice) => `${g.nome} ${g.cognome}`.trim();
const destGiudice = (g: Giudice): Destinatario => ({ rif: `commissario ${g.id}`, nome: nomeGiudice(g), email: g.email });

/* ── I passi ──────────────────────────────────────────────────────────── */

type RisultatoPasso = { fatto: boolean; dettagli: string[] };

async function passoAggiornamento(db: Db, resend: Invio): Promise<RisultatoPasso> {
  if (!(await migrazioneApplicata(db))) {
    return { fatto: false, dettagli: [`L'aggiornamento parla dei temi: parte dopo la migrazione ${MIGRAZIONE}.`] };
  }
  // Il prossimo talk, se non e ancora passato: un'email sola invece di due.
  const talk = E.talkDaAnnunciare();
  const s = await invia(db, resend, "auto_aggiornamento_studenti", "Studenti", await righeStudentiAvviso(db),
    E.aggiornamentoStudentiSubject(talk), (d) => E.aggiornamentoStudentiHtml({ nome: d.nome, talk }));
  const d = await invia(db, resend, "auto_aggiornamento_scuole", "Docenti", await righeDocentiAvviso(db),
    E.aggiornamentoScuoleSubject(talk), (x) => E.aggiornamentoScuoleHtml({ nome: x.nome, talk }));
  return { fatto: s.ok && d.ok, dettagli: [s.testo, d.testo] };
}

/**
 * L'invito ai mentor approvati che non sono ancora in Commissione, con il
 * link firmato al pulsante "Si, partecipo come giudice". Il promemoria va a
 * chi, nel frattempo, non ha cliccato.
 */
async function passoInvitoMentor(db: Db, resend: Invio, promemoria: boolean): Promise<RisultatoPasso> {
  const daInvitare = await mentorDaInvitare(db);
  const link = new Map<string, string>();
  const righe: Destinatario[] = [];
  for (const m of daInvitare) {
    const url = linkDiventaGiudice(m.id);
    if (!url) continue;
    const rif = `mentor ${m.id}`;
    link.set(rif, url);
    righe.push({ rif, nome: m.nome, email: m.email });
  }
  if (daInvitare.length > 0 && righe.length === 0) {
    return { fatto: false, dettagli: ["Link non firmati: manca SUPABASE_SERVICE_ROLE_KEY."] };
  }
  const id = promemoria ? "invito_mentor_promemoria" : "invito_mentor";
  const r = await invia(db, resend, `auto_${id}_mentor`, "Mentor", righe,
    E.invitoMentorSubject(promemoria), (d) => E.invitoMentorHtml({ nome: d.nome, url: link.get(d.rif)!, promemoria }));
  return { fatto: r.ok, dettagli: [r.testo] };
}

/** Il talk di cui il calendario manda l'avviso a docenti e studenti. */
const TALK_AVVISO = "roberta-gilardi";

/**
 * L'avviso sul talk del 19 novembre, a ogni docente e a ogni studente
 * iscritto: le stesse email dei due avvisi del pannello dei licei, con le
 * stesse chiavi, quindi chi le ha gia mandate da li non le rimanda.
 */
async function passoAvvisoTalk(db: Db, resend: Invio, adesso: Date): Promise<RisultatoPasso> {
  const t = TALKS.find((x) => x.slug === TALK_AVVISO);
  if (!t || talkConcluso(t, adesso)) return { fatto: true, dettagli: ["Il talk è già passato."] };
  const docenti = avvisoTalkDocenti(t);
  const studenti = avvisoTalkStudenti(t);
  const d = await invia(db, resend, chiaveAvvisoTalk("docenti", t.slug), "Docenti", await righeDocentiAvviso(db),
    docenti.oggetto, (x) => avvisoTalkEmailHtml(docenti, x.nome, "docenti"), chiaveEsitoAvvisoTalk("docenti", t.slug));
  const s = await invia(db, resend, chiaveAvvisoTalk("studenti", t.slug), "Studenti", await righeStudentiAvviso(db),
    studenti.oggetto, (x) => avvisoTalkEmailHtml(studenti, x.nome, "studenti"), chiaveEsitoAvvisoTalk("studenti", t.slug));
  return { fatto: d.ok && s.ok, dettagli: [d.testo, s.testo] };
}

/**
 * Il giorno del talk: a chi studia nel percorso (licei e universita) e non
 * si e ancora iscritto, l'invito a farlo; a chi e iscritto, il promemoria
 * con il link alla pagina (mai il link della riunione). Una email per
 * persona, una volta: ogni gruppo ha la sua prenotazione.
 */
async function passoTalkOggi(db: Db, resend: Invio, adesso: Date): Promise<RisultatoPasso> {
  const t = TALKS.find((x) => x.slug === TALK_AVVISO);
  if (!t || talkConcluso(t, adesso)) return { fatto: true, dettagli: ["Il talk è già passato."] };
  if (adesso.getTime() >= Date.parse(t.inizio)) return { fatto: true, dettagli: ["Il talk è già iniziato."] };
  const dest = await destinatariPromemoriaTalk(db, t);
  if (!dest.presente) return { fatto: false, dettagli: ["Manca la tabella delle iscrizioni ai talk (migrazione 20261216000000)."] };

  const licei = promemoriaTalkNonIscritti(t, "licei");
  const universita = promemoriaTalkNonIscritti(t, "universita");
  const iscritti = promemoriaTalkIscritti(t);
  const docenti = promemoriaTalkIscrittiDocenti(t);
  const base = `auto_talk_oggi_${t.slug}`;
  const a = await invia(db, resend, `${base}_licei`, "Studenti dei licei non iscritti", dest.nonIscrittiLicei,
    licei.oggetto, (x) => avvisoTalkEmailHtml(licei, x.nome, "studenti"));
  const u = await invia(db, resend, `${base}_universita`, "Universitari non iscritti", dest.nonIscrittiUniversita,
    universita.oggetto, (x) => avvisoTalkEmailHtml(universita, x.nome, "studenti"));
  const i = await invia(db, resend, `${base}_iscritti`, "Iscritti", dest.iscritti,
    iscritti.oggetto, (x) => avvisoTalkEmailHtml(iscritti, x.nome, "studenti"));
  const d = await invia(db, resend, `${base}_iscritti_docenti`, "Docenti iscritti", dest.iscrittiDocenti,
    docenti.oggetto, (x) => avvisoTalkEmailHtml(docenti, x.nome, "docenti"));
  return { fatto: a.ok && u.ok && i.ok && d.ok, dettagli: [a.testo, u.testo, i.testo, d.testo] };
}

/** Un giorno: chi ha ricevuto un'email di accesso da meno di cosi, oggi non ne riceve un'altra. */
const GIORNO_MS = 24 * 60 * 60 * 1000;

/**
 * Il 24 novembre, ai giudici che votano e non hanno ancora scelto i temi:
 * lo smistamento del 26 li usa per affidare a ognuno i progetti del suo
 * campo. Restano fuori, per non mandare due email in un giorno: chi e in
 * Commissione da meno di 24 ore (l'email di accesso chiede gia i temi),
 * chi ha ricevuto il promemoria di accesso da meno di 24 ore, e chi non e
 * mai entrato e non l'ha ancora ricevuto (parte in questo stesso giro, e
 * chiede anche i temi). A chi non e mai entrato l'email aggiunge il link
 * per scegliere la password.
 */
async function passoGiudiciTemi(db: Db, resend: Invio, adesso: Date): Promise<RisultatoPasso> {
  if (!(await migrazioneApplicata(db))) {
    return { fatto: false, dettagli: [`I temi arrivano con la migrazione ${MIGRAZIONE}.`] };
  }
  const { data, error } = await db
    .from("licei_commissari")
    .select("id, user_id, nome, cognome, email, ruolo, diritto_voto, attivo, riserva, created_at, temi");
  if (error) throw new Error(`licei_commissari: ${error.message}`);
  const t = adesso.getTime();
  const recente = (iso: string | null | undefined) => !!iso && t - Date.parse(iso) < GIORNO_MS;
  const senzaTemi = ((data ?? []) as {
    id: string; user_id: string; nome: string; cognome: string; email: string; ruolo: string | null;
    diritto_voto: boolean; attivo: boolean; riserva: boolean | null; created_at: string | null; temi: unknown;
  }[]).filter(
    (g) =>
      g.attivo !== false &&
      g.diritto_voto !== false &&
      g.riserva !== true &&
      !(Array.isArray(g.temi) && g.temi.length > 0) &&
      !recente(g.created_at),
  );
  const accessi = await accessiGiudici(db, senzaTemi);
  const entrato = new Map<string, boolean>();
  const righe: Destinatario[] = [];
  for (const g of senzaTemi) {
    const a = accessi.get(g.id);
    if (!a) continue;
    if (recente(a.promemoria_at)) continue;
    if (!a.entrato && !a.promemoria_at) continue;
    const d: Destinatario = { rif: `commissario ${g.id}`, nome: `${g.nome} ${g.cognome}`.trim(), email: g.email };
    entrato.set(d.rif, a.entrato);
    righe.push(d);
  }
  const r = await invia(db, resend, "auto_giudici_temi", "Giudici senza temi", righe,
    E.giudiceTemiSubject(), (d) => E.giudiceTemiHtml({ nome: d.nome, entrato: entrato.get(d.rif) ?? false }));
  return { fatto: r.ok, dettagli: [r.testo] };
}

async function passoConsegna(db: Db, resend: Invio, ultimo: boolean): Promise<RisultatoPasso> {
  const { adesioni, studenti, squadre, progettoDi, docentiDi } = await leggiScuole(db);
  const consegnata = (squadraId: string | null) => !!squadraId && progettoDi.get(squadraId)?.stato === "consegnato";

  const daAvvisare = studenti.filter((s) => (ultimo ? !!s.squadra_id : true) && !consegnata(s.squadra_id));
  const dati = new Map<string, E.PromemoriaStudente>();
  const righe: Destinatario[] = daAvvisare.map((s) => {
    const rif = `iscrizione ${s.id}`;
    dati.set(rif, {
      nome: s.nome,
      squadra: s.squadra_id ? squadre.get(s.squadra_id)?.nome ?? "" : null,
      titolo: s.squadra_id ? progettoDi.get(s.squadra_id)?.titolo ?? "" : "",
      ultimo,
    });
    return { rif, nome: s.nome, email: s.email };
  });
  const id = ultimo ? "consegna_ultimo_giorno" : "consegna_tre_giorni";
  const st = await invia(db, resend, `auto_${id}_studenti`, "Studenti", righe,
    E.promemoriaConsegnaSubject(ultimo), (d) => E.promemoriaConsegnaStudenteHtml(dati.get(d.rif)!));
  if (ultimo) return { fatto: st.ok, dettagli: [st.testo] };

  // Ai docenti, il quadro della propria scuola: solo dove c'e ancora qualcosa da fare.
  const perDocente = new Map<string, E.PromemoriaDocente>();
  const righeDocenti: Destinatario[] = [];
  for (const a of adesioni.values()) {
    const suoi = studenti.filter((s) => s.adesione_id === a.id);
    const squadreSue = [...squadre.values()].filter((s) => s.adesione_id === a.id && suoi.some((x) => x.squadra_id === s.id));
    const inBozza = squadreSue
      .filter((s) => !consegnata(s.id))
      .map((s) => ({ squadra: s.nome, componenti: suoi.filter((x) => x.squadra_id === s.id).length }))
      .sort((x, y) => x.squadra.localeCompare(y.squadra, "it"));
    const senzaSquadra = suoi.filter((s) => !s.squadra_id).length;
    if (inBozza.length === 0 && senzaSquadra === 0) continue;
    const consegnati = squadreSue.filter((s) => consegnata(s.id)).length;
    for (const d of docentiDi(a.id)) {
      const rif = `${d.rif} (${a.id})`;
      perDocente.set(rif, { nome: d.nome, istituto: a.istituto, inBozza, senzaSquadra, consegnati });
      righeDocenti.push({ ...d, rif });
    }
  }
  const dc = await invia(db, resend, `auto_${id}_docenti`, "Docenti", righeDocenti,
    E.promemoriaConsegnaDocenteSubject(), (d) => E.promemoriaConsegnaDocenteHtml(perDocente.get(d.rif)!));
  return { fatto: st.ok && dc.ok, dettagli: [st.testo, dc.testo] };
}

async function passoSmistamento(db: Db, resend: Invio): Promise<RisultatoPasso> {
  if (!(await migrazioneApplicata(db))) {
    return { fatto: false, dettagli: [`Smistamento non fatto: manca la migrazione ${MIGRAZIONE}.`] };
  }
  let q = await leggiQuadro(db);
  const a0 = analizza(q);
  if (a0.ordinari.length === 0) {
    return { fatto: false, dettagli: ["Smistamento non fatto: nessun giudice attivo con diritto di voto fuori dalla riserva."] };
  }
  if (q.progetti.length === 0) {
    return { fatto: false, dettagli: ["Smistamento non fatto: nessun progetto consegnato."] };
  }

  const nuove = await assicuraSmistamento(db, q, "smistamento");
  const aperta = await apriValutazione(db);
  q = await leggiQuadro(db);
  const a = analizza(q);
  const dettagli = [
    `${q.progetti.length} progetti, ${a.ordinari.length} giudici: ${nuove.length} assegnazioni nuove.`,
    aperta ? "Schede della Commissione aperte." : "Schede della Commissione già aperte.",
  ];
  const conGiudici = new Map<string, number>();
  for (const r of a.attive) conGiudici.set(r.progetto_id, (conGiudici.get(r.progetto_id) ?? 0) + 1);
  const scoperti = q.progetti.filter((p) => (conGiudici.get(p.id) ?? 0) < GIUDICI_PER_PROGETTO).length;
  if (scoperti) dettagli.push(`${scoperti} progetti con meno di ${GIUDICI_PER_PROGETTO} giudici: aggiungere giudici.`);

  // Ai giudici ordinari, e alla riserva.
  const conteggio = (g: Giudice) => a.perGiudice.get(g.id)?.assegnati ?? 0;
  const giudici = a.ordinari.filter((g) => conteggio(g) > 0);
  const gi = await invia(db, resend, "auto_smistamento_giudici", "Giudici", giudici.map(destGiudice),
    E.giudiceSmistamentoSubject(false),
    (d) => {
      const g = giudici.find((x) => `commissario ${x.id}` === d.rif)!;
      return E.giudiceSmistamentoHtml({ nome: nomeGiudice(g), assegnati: conteggio(g), riserva: false });
    });
  const ri = await invia(db, resend, "auto_smistamento_riserva", "Riserva", a.riserva.map(destGiudice),
    E.giudiceSmistamentoSubject(true),
    (d) => {
      const g = a.riserva.find((x) => `commissario ${x.id}` === d.rif)!;
      return E.giudiceSmistamentoHtml({ nome: nomeGiudice(g), assegnati: conteggio(g), riserva: true });
    });

  // Alle scuole e agli studenti.
  const { adesioni, studenti, squadre, progettoDi, docentiDi } = await leggiScuole(db);
  const perScuola = new Map<string, E.ScuolaConsegne>();
  const righeScuole: Destinatario[] = [];
  for (const ad of adesioni.values()) {
    const squadreSue = [...squadre.values()].filter((s) => s.adesione_id === ad.id && studenti.some((x) => x.squadra_id === s.id));
    if (squadreSue.length === 0 && !studenti.some((s) => s.adesione_id === ad.id)) continue;
    const consegnati = squadreSue
      .filter((s) => progettoDi.get(s.id)?.stato === "consegnato")
      .map((s) => ({ squadra: s.nome, titolo: progettoDi.get(s.id)?.titolo ?? "" }))
      .sort((x, y) => x.squadra.localeCompare(y.squadra, "it"));
    const nonConsegnati = squadreSue.filter((s) => progettoDi.get(s.id)?.stato !== "consegnato").length;
    for (const d of docentiDi(ad.id)) {
      const rif = `${d.rif} (${ad.id})`;
      perScuola.set(rif, { nome: d.nome, istituto: ad.istituto, consegnati, nonConsegnati });
      righeScuole.push({ ...d, rif });
    }
  }
  const sc = await invia(db, resend, "auto_smistamento_scuole", "Scuole", righeScuole,
    E.scuolaConsegneSubject(), (d) => E.scuolaConsegneHtml(perScuola.get(d.rif)!));

  const perStudente = new Map<string, E.StudenteDopoConsegna>();
  const righeStudenti: Destinatario[] = [];
  for (const s of studenti) {
    if (!s.squadra_id || progettoDi.get(s.squadra_id)?.stato !== "consegnato") continue;
    const rif = `iscrizione ${s.id}`;
    perStudente.set(rif, { nome: s.nome, squadra: squadre.get(s.squadra_id)?.nome ?? "", titolo: progettoDi.get(s.squadra_id)?.titolo ?? "" });
    righeStudenti.push({ rif, nome: s.nome, email: s.email });
  }
  const st = await invia(db, resend, "auto_smistamento_studenti", "Studenti", righeStudenti,
    E.studenteDopoConsegnaSubject(), (d) => E.studenteDopoConsegnaHtml(perStudente.get(d.rif)!));

  const righeStaff = [
    ...dettagli,
    ...a.ordinari.map((g) => `${nomeGiudice(g)}: ${conteggio(g)} progetti`),
    gi.testo, ri.testo, sc.testo, st.testo,
  ];
  const sf = await invia(db, resend, "auto_smistamento_staff", "Staff", STAFF,
    E.staffRiepilogoSubject("Smistamento fatto"), () => E.staffRiepilogoHtml("Smistamento fatto", righeStaff));

  return { fatto: gi.ok && ri.ok && sc.ok && st.ok && sf.ok, dettagli: [...dettagli, gi.testo, ri.testo, sc.testo, st.testo] };
}

async function passoGiudiciMeta(db: Db, resend: Invio): Promise<RisultatoPasso> {
  const q = await leggiQuadro(db);
  if (!q.assegnazioni.presente || q.assegnazioni.righe.length === 0) {
    return { fatto: false, dettagli: ["Nessuna assegnazione: lo smistamento non è ancora stato fatto."] };
  }
  const a = analizza(q);
  const indietro = a.votanti.filter((g) => {
    const c = a.perGiudice.get(g.id)!;
    return c.assegnati > 0 && c.chiusi < c.assegnati;
  });
  const gi = await invia(db, resend, "auto_giudici_meta", "Giudici", indietro.map(destGiudice),
    E.giudiceMetaSubject(),
    (d) => {
      const g = indietro.find((x) => `commissario ${x.id}` === d.rif)!;
      const c = a.perGiudice.get(g.id)!;
      return E.giudiceMetaHtml({ nome: nomeGiudice(g), assegnati: c.assegnati, chiusi: c.chiusi, nonIniziato: c.schede === 0 });
    });
  const righe = a.votanti
    .filter((g) => (a.perGiudice.get(g.id)?.assegnati ?? 0) > 0)
    .map((g) => {
      const c = a.perGiudice.get(g.id)!;
      return `${nomeGiudice(g)}: ${c.chiusi}/${c.assegnati} chiuse${c.schede === 0 ? " (non ha iniziato)" : ""}`;
    });
  const sf = await invia(db, resend, "auto_giudici_meta_staff", "Staff", STAFF,
    E.staffRiepilogoSubject("A metà strada"), () => E.staffRiepilogoHtml("A metà strada", [...righe, gi.testo]));
  return { fatto: gi.ok && sf.ok, dettagli: [gi.testo, `${indietro.length} giudici con schede aperte`] };
}

/** Avvisa chi ha ricevuto progetti nuovi. `chiave` unica per l'occasione. */
async function avvisaNuovi(
  db: Db,
  resend: Invio,
  q: Quadro,
  nuove: NuovaAssegnazione[],
  chiave: string,
  entro: string,
): Promise<EsitoInvio> {
  const per = contaPer(nuove);
  const giudici = q.giudici.filter((g) => per.has(g.id));
  return invia(db, resend, chiave, "Giudici con progetti nuovi", giudici.map(destGiudice),
    E.giudiceNuoviSubject(),
    (d) => {
      const g = giudici.find((x) => `commissario ${x.id}` === d.rif)!;
      return E.giudiceNuoviHtml({ nome: nomeGiudice(g), n: per.get(g.id) ?? 0, entro });
    });
}

async function passoRidistribuzione(db: Db, resend: Invio): Promise<RisultatoPasso> {
  const q = await leggiQuadro(db);
  if (!q.assegnazioni.presente || q.assegnazioni.righe.length === 0) {
    return { fatto: false, dettagli: ["Nessuna assegnazione: lo smistamento non è ancora stato fatto."] };
  }
  const a = analizza(q);
  const fermi = giudiciFermi(a);
  if (fermi.length === 0) {
    return { fatto: true, dettagli: ["Tutti i giudici hanno iniziato: nessuna ridistribuzione."] };
  }
  const { tolte, nuove } = await ridistribuisci(db, q, fermi.map((g) => g.id));
  const to = await invia(db, resend, "auto_ridistribuzione_tolti", "Giudici fermi", fermi.map(destGiudice),
    E.giudiceTolteSubject(),
    (d) => {
      const g = fermi.find((x) => `commissario ${x.id}` === d.rif)!;
      return E.giudiceTolteHtml({ nome: nomeGiudice(g), n: tolte.get(g.id) ?? 0 });
    });
  const nu = await avvisaNuovi(db, resend, q, nuove, "auto_ridistribuzione_nuovi", E.ENTRO_GIUDICI);
  const righe = [
    ...fermi.map((g) => `${nomeGiudice(g)}: ${tolte.get(g.id) ?? 0} progetti tolti`),
    ...[...contaPer(nuove)].map(([id, n]) => {
      const g = q.giudici.find((x) => x.id === id);
      return `${g ? nomeGiudice(g) : id}: ${n} progetti ricevuti`;
    }),
    to.testo,
    nu.testo,
  ];
  const sf = await invia(db, resend, "auto_ridistribuzione_staff", "Staff", STAFF,
    E.staffRiepilogoSubject("Ridistribuzione"), () => E.staffRiepilogoHtml("Ridistribuzione", righe));
  // Nei dettagli solo numeri: finiscono in `licei_config`, che e leggibile da
  // chiunque. I nomi restano nell'email allo staff.
  const totale = [...tolte.values()].reduce((x, y) => x + y, 0);
  return {
    fatto: to.ok && nu.ok && sf.ok,
    dettagli: [`${fermi.length} giudici senza schede: ${totale} progetti affidati ad altri.`, to.testo, nu.testo],
  };
}

async function passoGiudiciUltimoGiorno(db: Db, resend: Invio): Promise<RisultatoPasso> {
  const q = await leggiQuadro(db);
  const a = analizza(q);
  const aperti = a.votanti.filter((g) => {
    const c = a.perGiudice.get(g.id)!;
    return c.assegnati > c.chiusi;
  });
  const gi = await invia(db, resend, "auto_giudici_ultimo_giorno", "Giudici", aperti.map(destGiudice),
    E.giudiceUltimoGiornoSubject(),
    (d) => {
      const g = aperti.find((x) => `commissario ${x.id}` === d.rif)!;
      const c = a.perGiudice.get(g.id)!;
      return E.giudiceUltimoGiornoHtml({ nome: nomeGiudice(g), mancano: c.assegnati - c.chiusi, assegnati: c.assegnati });
    });
  return { fatto: gi.ok, dettagli: [gi.testo] };
}

async function passoCopertura(db: Db, resend: Invio): Promise<RisultatoPasso> {
  const q = await leggiQuadro(db);
  if (!q.assegnazioni.presente) {
    return { fatto: false, dettagli: [`Copertura non fatta: manca la migrazione ${MIGRAZIONE}.`] };
  }
  const { nuove, scoperti } = await copertura(db, q);
  const nu = await avvisaNuovi(db, resend, q, nuove, "auto_copertura_nuovi", E.ENTRO_RISERVA);
  const a = analizza(q);
  const sotto = q.progetti.filter((p) => (a.chiusePerProgetto.get(p.id) ?? 0) < SCHEDE_MINIME).length;

  // I progetti a cavallo del 10° posto, da rivedere insieme prima dell'annuncio.
  const confine: string[] = [];
  const { data: classifica } = await db.rpc("licei_classifica");
  // Solo i progetti in concorso: i consegnati in ritardo non entrano in classifica.
  const inConcorso = ((classifica ?? []) as { titolo: string; squadra_nome: string; media_totale: number | null; schede: number; consegnato_at: string | null }[])
    .filter((r) => !consegnaFuoriConcorso(r.consegnato_at));
  for (const r of inConcorso.slice(7, 13)) {
    confine.push(`${r.titolo} (${r.squadra_nome}): media ${r.media_totale ?? "n.d."}, ${r.schede} schede`);
  }
  const righe = [
    `${sotto} progetti con meno di ${SCHEDE_MINIME} schede chiuse alla scadenza; ${nuove.length} affidati alla riserva.`,
    ...(scoperti ? [`${scoperti} progetti restano senza giudici disponibili: aggiungere persone alla riserva.`] : []),
    nu.testo,
    ...(confine.length ? ["Dall'8° al 13° posto, da rivedere insieme prima dell'annuncio:", ...confine] : []),
  ];
  const sf = await invia(db, resend, "auto_copertura_staff", "Staff", STAFF,
    E.staffRiepilogoSubject("Scadenza dei giudici: copertura"), () => E.staffRiepilogoHtml("Scadenza dei giudici: copertura", righe));
  // Solo numeri nei dettagli, come sopra: titoli e squadre restano nell'email allo staff.
  return { fatto: nu.ok && sf.ok, dettagli: righe.slice(0, scoperti ? 3 : 2) };
}

/* ── Il questionario di fine percorso ─────────────────────────────────── */

type RuoloInvito = "studente" | "docente";

/**
 * A chi va il questionario: gli studenti confermati delle scuole che
 * partecipano e i loro docenti (il referente, poi i docenti del progetto).
 * Una riga per indirizzo, come negli altri invii: chi e referente di due
 * scuole riceve un'email sola, e chi e gia fra gli studenti non la riceve
 * anche come docente.
 */
async function destinatariQuestionario(db: Db): Promise<{ studenti: Destinatario[]; docenti: Destinatario[] }> {
  const s = await leggiScuole(db);
  const studenti = destinatariUnici(
    s.studenti.map((x) => ({ rif: `iscrizione ${x.id}`, nome: x.nome, email: x.email })),
    null,
  ).destinatari;
  const giaStudenti = new Set(studenti.map((d) => d.email.trim().toLowerCase()));
  const docenti = destinatariUnici([...s.adesioni.keys()].flatMap((id) => s.docentiDi(id)), null).destinatari.filter(
    (d) => !giaStudenti.has(d.email.trim().toLowerCase()),
  );
  return { studenti, docenti };
}

const RIF_INVITO = /^(iscrizione|adesione|docente) ([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

/** La riga dell'invito per un destinatario; null se il riferimento non e una persona del percorso. */
function rigaInvito(d: Destinatario, ruolo: RuoloInvito) {
  const m = RIF_INVITO.exec(d.rif);
  if (!m) return null;
  const tipo = m[1].toLowerCase();
  if ((ruolo === "studente") !== (tipo === "iscrizione")) return null;
  return {
    ruolo,
    chi: d.rif,
    iscrizione_id: tipo === "iscrizione" ? m[2] : null,
    adesione_id: tipo === "adesione" ? m[2] : null,
    docente_id: tipo === "docente" ? m[2] : null,
  };
}

type InvitoLetto = { id: string; chi: string; risposto: boolean };

/** Gli inviti gia creati. `null` prima della migrazione. */
async function leggiInviti(db: Db): Promise<InvitoLetto[] | null> {
  const r = await tutte<InvitoLetto>(TABELLA_INVITI, (da, a) =>
    db.from(TABELLA_INVITI).select("id, chi, risposto").order("id", { ascending: true }).range(da, a),
  );
  return r.presente ? r.righe : null;
}

/**
 * Crea gli inviti che mancano (una riga per persona, anche se il passo si
 * ripete) e li rilegge dal database: i link si costruiscono dagli id
 * salvati, cosi il promemoria e un secondo giro mandano lo stesso link.
 */
async function creaInviti(db: Db, righe: { d: Destinatario; ruolo: RuoloInvito }[]): Promise<InvitoLetto[] | null> {
  const nuove = righe.map((r) => rigaInvito(r.d, r.ruolo)).filter((r): r is NonNullable<typeof r> => r !== null);
  for (let i = 0; i < nuove.length; i += 500) {
    const { error } = await db
      .from(TABELLA_INVITI)
      .upsert(nuove.slice(i, i + 500), { onConflict: "chi", ignoreDuplicates: true });
    if (error) {
      if (erroreSchemaMancante(error)) return null;
      throw new Error(`${TABELLA_INVITI}: ${error.message}`);
    }
  }
  return leggiInviti(db);
}

/** Il link di ogni invito, per riferimento ("iscrizione <id>"...). Solo quelli ancora da rispondere, se richiesto. */
function linkPerRif(inviti: InvitoLetto[], soloAperti: boolean): Map<string, string> {
  const link = new Map<string, string>();
  for (const i of inviti) {
    if (soloAperti && i.risposto) continue;
    const url = linkQuestionario(i.id);
    if (url) link.set(i.chi, url);
  }
  return link;
}

const SENZA_MIGRAZIONE_QUESTIONARIO = `Il questionario parte dopo la migrazione ${MIGRAZIONE_QUESTIONARIO}.`;
const SENZA_FIRMA = "Link non firmati: manca SUPABASE_SERVICE_ROLE_KEY.";

/**
 * 30 novembre: il questionario a studenti e docenti, ognuno con il suo
 * link. Un invio per pubblico (chiavi `auto_questionario_<pubblico>`): se
 * uno non riesce, il giro di domani rifa solo quello.
 */
async function passoQuestionario(db: Db, resend: Invio): Promise<RisultatoPasso> {
  if ((await leggiChiusuraPercorso(db)).chiusoAt) {
    return { fatto: false, dettagli: ["Percorso chiuso: il questionario non parte."] };
  }
  const { studenti, docenti } = await destinatariQuestionario(db);
  const inviti = await creaInviti(db, [
    ...studenti.map((d) => ({ d, ruolo: "studente" as const })),
    ...docenti.map((d) => ({ d, ruolo: "docente" as const })),
  ]);
  if (inviti === null) return { fatto: false, dettagli: [SENZA_MIGRAZIONE_QUESTIONARIO] };
  const link = linkPerRif(inviti, false);
  if (link.size === 0 && studenti.length + docenti.length > 0) return { fatto: false, dettagli: [SENZA_FIRMA] };

  const conLink = (xs: Destinatario[]) => xs.filter((d) => link.has(d.rif));
  const st = await invia(db, resend, "auto_questionario_studenti", "Studenti", conLink(studenti),
    E.questionarioSubject(false, false),
    (d) => E.questionarioHtml({ nome: d.nome, url: link.get(d.rif)!, docente: false, promemoria: false }));
  const dc = await invia(db, resend, "auto_questionario_docenti", "Docenti", conLink(docenti),
    E.questionarioSubject(true, false),
    (d) => E.questionarioHtml({ nome: d.nome, url: link.get(d.rif)!, docente: true, promemoria: false }));

  const righe = [st.testo, dc.testo];
  const cosa = "Questionario di fine percorso inviato";
  const sf = await invia(db, resend, "auto_questionario_staff", "Staff", STAFF, E.staffRiepilogoSubject(cosa),
    () => E.staffRiepilogoHtml(cosa, [...righe, `Si risponde fino a ${QUESTIONARIO_CHIUDE_LABEL}; il 2 dicembre un promemoria a chi non ha risposto.`], "Questionari"));
  return { fatto: st.ok && dc.ok && sf.ok, dettagli: righe };
}

/** Quanto deve passare fra l'invito e il promemoria, se l'invito e partito in ritardo. */
const PROMEMORIA_DOPO_MS = 20 * 60 * 60 * 1000;

/**
 * 2 dicembre: il promemoria, con lo stesso link, solo a chi non ha
 * risposto e fa ancora parte del percorso. Mai nello stesso giro
 * dell'invito: se l'invito e partito tardi, il promemoria aspetta.
 */
async function passoQuestionarioPromemoria(db: Db, resend: Invio, adesso: Date): Promise<RisultatoPasso> {
  if ((await leggiChiusuraPercorso(db)).chiusoAt) {
    return { fatto: false, dettagli: ["Percorso chiuso: il promemoria non parte."] };
  }
  const { data: invio } = await db.from("licei_config").select("valore").eq("chiave", chiavePasso("questionario")).maybeSingle();
  const inviatoAt = Date.parse(String(invio?.valore ?? ""));
  if (!Number.isFinite(inviatoAt)) return { fatto: false, dettagli: ["Il promemoria parte dopo l'invio del questionario."] };
  if (adesso.getTime() - inviatoAt < PROMEMORIA_DOPO_MS) {
    return { fatto: false, dettagli: ["Il questionario è partito da poco: il promemoria parte domani."] };
  }

  const inviti = await leggiInviti(db);
  if (inviti === null) return { fatto: false, dettagli: [SENZA_MIGRAZIONE_QUESTIONARIO] };
  const link = linkPerRif(inviti, true);
  const aperti = inviti.filter((i) => !i.risposto).length;
  if (link.size === 0 && aperti > 0) return { fatto: false, dettagli: [SENZA_FIRMA] };

  // Chi fa ancora parte del percorso, con il nome e l'indirizzo di oggi.
  const { studenti, docenti } = await destinatariQuestionario(db);
  const conLink = (xs: Destinatario[]) => xs.filter((d) => link.has(d.rif));
  const st = await invia(db, resend, "auto_questionario_promemoria_studenti", "Studenti", conLink(studenti),
    E.questionarioSubject(false, true),
    (d) => E.questionarioHtml({ nome: d.nome, url: link.get(d.rif)!, docente: false, promemoria: true }));
  const dc = await invia(db, resend, "auto_questionario_promemoria_docenti", "Docenti", conLink(docenti),
    E.questionarioSubject(true, true),
    (d) => E.questionarioHtml({ nome: d.nome, url: link.get(d.rif)!, docente: true, promemoria: true }));

  const risposti = inviti.length - aperti;
  const righe = [st.testo, dc.testo, `Risposte arrivate finora: ${risposti} su ${inviti.length} inviti.`];
  const cosa = "Promemoria del questionario";
  const sf = await invia(db, resend, "auto_questionario_promemoria_staff", "Staff", STAFF, E.staffRiepilogoSubject(cosa),
    () => E.staffRiepilogoHtml(cosa, righe, "Questionari"));
  return { fatto: st.ok && dc.ok && sf.ok, dettagli: righe };
}

/**
 * Dal 2 dicembre: le scuse per il questionario, solo dopo la migrazione
 * che corregge il salvataggio (fino al 2 dicembre nessuna risposta si
 * salvava). Solo a chi non ha ancora risposto e fa ancora parte del
 * percorso, con lo stesso link. Senza la chiave della
 * migrazione in licei_config non manda niente: un avviso "ora funziona"
 * prima della correzione sarebbe peggio del silenzio.
 */
async function passoQuestionarioRiapertura(db: Db, resend: Invio): Promise<RisultatoPasso> {
  if ((await leggiChiusuraPercorso(db)).chiusoAt) {
    return { fatto: false, dettagli: ["Percorso chiuso: la riapertura non parte."] };
  }
  const { data: segnale } = await db
    .from("licei_config")
    .select("valore")
    .eq("chiave", CHIAVE_SALVATAGGIO_CORRETTO)
    .maybeSingle();
  if (!String(segnale?.valore ?? "").trim()) {
    return {
      fatto: false,
      dettagli: [`Aspetta la migrazione ${MIGRAZIONE_SALVATAGGIO}: senza, le risposte non si salvano e l'avviso non parte.`],
    };
  }

  const inviti = await leggiInviti(db);
  if (inviti === null) return { fatto: false, dettagli: [SENZA_MIGRAZIONE_QUESTIONARIO] };
  const link = linkPerRif(inviti, true);
  const aperti = inviti.filter((i) => !i.risposto).length;
  if (link.size === 0 && aperti > 0) return { fatto: false, dettagli: [SENZA_FIRMA] };

  const { studenti, docenti } = await destinatariQuestionario(db);
  const conLink = (xs: Destinatario[]) => xs.filter((d) => link.has(d.rif));
  const st = await invia(db, resend, "auto_questionario_riapertura_studenti", "Studenti", conLink(studenti),
    E.questionarioRiaperturaSubject(false),
    (d) => E.questionarioRiaperturaHtml({ nome: d.nome, url: link.get(d.rif)!, docente: false }));
  const dc = await invia(db, resend, "auto_questionario_riapertura_docenti", "Docenti", conLink(docenti),
    E.questionarioRiaperturaSubject(true),
    (d) => E.questionarioRiaperturaHtml({ nome: d.nome, url: link.get(d.rif)!, docente: true }));

  const risposti = inviti.length - aperti;
  const righe = [
    st.testo,
    dc.testo,
    `Risposte arrivate finora: ${risposti} su ${inviti.length} inviti. Si risponde fino a ${QUESTIONARIO_CHIUDE_LABEL}.`,
  ];
  const cosa = "Scuse per il questionario";
  const sf = await invia(db, resend, "auto_questionario_riapertura_staff", "Staff", STAFF, E.staffRiepilogoSubject(cosa),
    () => E.staffRiepilogoHtml(cosa, righe, "Questionari"));
  return { fatto: st.ok && dc.ok && sf.ok, dettagli: righe };
}

/* ── Il sondaggio "Che cosa vorresti da noi?" ─────────────────────────── */

/**
 * A chi va il sondaggio: gli stessi studenti del questionario (confermati,
 * delle scuole che partecipano), una riga per indirizzo. Solo studenti. Ai
 * docenti referenti delle loro scuole, un avviso per conoscenza; chi e gia
 * fra gli studenti non lo riceve anche come referente.
 */
async function destinatariSondaggio(db: Db): Promise<{ studenti: Destinatario[]; referenti: Destinatario[] }> {
  const s = await leggiScuole(db);
  const studenti = destinatariUnici(
    s.studenti.map((x) => ({ rif: `iscrizione ${x.id}`, nome: x.nome, email: x.email })),
    null,
  ).destinatari;
  const invitati = new Set(studenti.map((d) => d.rif));
  const scuole = new Set(s.studenti.filter((x) => invitati.has(`iscrizione ${x.id}`)).map((x) => x.adesione_id));
  const giaStudenti = new Set(studenti.map((d) => d.email.trim().toLowerCase()));
  const referenti = destinatariUnici(
    [...scuole].map((id) => s.adesioni.get(id)?.referente).filter((d): d is Destinatario => !!d),
    null,
  ).destinatari.filter((d) => !giaStudenti.has(d.email.trim().toLowerCase()));
  return { studenti, referenti };
}

const PREFISSO_ISCRIZIONE = "iscrizione ";

/** Il link di ogni invito, per riferimento ("iscrizione <id>"). Solo quelli senza risposta, se richiesto. */
function linkSondaggioPerRif(inviti: InvitoSondaggio[], soloAperti: boolean): Map<string, string> {
  const link = new Map<string, string>();
  for (const i of inviti) {
    if (!i.iscrizione_id || (soloAperti && i.risposto)) continue;
    const url = linkSondaggio(i.id);
    if (url) link.set(`${PREFISSO_ISCRIZIONE}${i.iscrizione_id}`, url);
  }
  return link;
}

const SENZA_MIGRAZIONE_SONDAGGIO = `Il sondaggio parte dopo la migrazione ${MIGRAZIONE_SONDAGGIO}.`;

/**
 * 5 dicembre (o 6): il sondaggio a ogni studente confermato, con il suo link, e
 * l'avviso ai referenti. Un invio per pubblico (chiavi
 * `auto_sondaggio_<pubblico>`): nessuno riceve due inviti, e se uno non
 * riesce il giro dopo rifa solo quello. Il riepilogo allo staff parte
 * quando entrambi sono andati, con i numeri definitivi.
 */
async function passoSondaggio(db: Db, resend: Invio, adesso: Date): Promise<RisultatoPasso> {
  if ((await leggiChiusuraPercorso(db)).chiusoAt) {
    return { fatto: false, dettagli: ["Percorso chiuso: il sondaggio non parte."] };
  }
  if (!sondaggioAperto(adesso.getTime())) return { fatto: false, dettagli: ["Il sondaggio è già chiuso: l'invito non parte."] };
  const { studenti, referenti } = await destinatariSondaggio(db);
  const inviti = await creaInvitiSondaggio(db, studenti.map((d) => d.rif.slice(PREFISSO_ISCRIZIONE.length)));
  if (inviti === null) return { fatto: false, dettagli: [SENZA_MIGRAZIONE_SONDAGGIO] };
  const link = linkSondaggioPerRif(inviti, false);
  if (link.size === 0 && studenti.length > 0) return { fatto: false, dettagli: [SENZA_FIRMA] };

  const st = await invia(db, resend, "auto_sondaggio_studenti", "Studenti", studenti.filter((d) => link.has(d.rif)),
    E.sondaggioSubject(false),
    (d) => E.sondaggioHtml({ nome: d.nome, url: link.get(d.rif)!, promemoria: false }));
  // L'avviso dice "abbiamo inviato ai Suoi studenti": solo dopo l'invio agli studenti.
  const rf = st.ok
    ? await invia(db, resend, "auto_sondaggio_referenti", "Docenti referenti", referenti,
      E.sondaggioReferentiSubject(), () => E.sondaggioReferentiHtml())
    : { ok: false, testo: "Docenti referenti: l'avviso parte dopo l'invio agli studenti" };

  const righe = [st.testo, rf.testo];
  if (!st.ok || !rf.ok) return { fatto: false, dettagli: righe };
  const cosa = "Sondaggio «Che cosa vorresti da noi?» inviato";
  const sf = await invia(db, resend, "auto_sondaggio_staff", "Staff", STAFF, E.staffRiepilogoSubject(cosa),
    () => E.staffRiepilogoHtml(cosa, [
      ...righe,
      `Inviti: ${inviti.length}. Si risponde fino a ${SONDAGGIO_CHIUDE_LABEL}; mercoledì alle 8 un promemoria a chi non ha risposto.`,
      "Fino al podio il pannello mostra solo i totali, senza nomi.",
    ], "Sondaggio"));
  return { fatto: sf.ok, dettagli: righe };
}

/**
 * 9 dicembre: il promemoria, con lo stesso link, solo agli studenti che non
 * hanno risposto e fanno ancora parte del percorso. Mai prima dell'invito
 * agli studenti: conta la sua prenotazione (`auto_sondaggio_studenti`), non
 * il passo intero, cosi un avviso ai referenti o un riepilogo allo staff
 * non riuscito non blocca il promemoria.
 */
async function passoSondaggioPromemoria(db: Db, resend: Invio, adesso: Date): Promise<RisultatoPasso> {
  if ((await leggiChiusuraPercorso(db)).chiusoAt) {
    return { fatto: false, dettagli: ["Percorso chiuso: il promemoria non parte."] };
  }
  if (!sondaggioAperto(adesso.getTime())) return { fatto: false, dettagli: ["Il sondaggio è chiuso: il promemoria non parte."] };
  const { data: invio } = await db.from("licei_config").select("valore").eq("chiave", "auto_sondaggio_studenti").maybeSingle();
  if (!String(invio?.valore ?? "").trim()) return { fatto: false, dettagli: ["Il promemoria parte dopo l'invito del sondaggio."] };

  const inviti = await leggiInvitiSondaggio(db);
  if (inviti === null) return { fatto: false, dettagli: [SENZA_MIGRAZIONE_SONDAGGIO] };
  const link = linkSondaggioPerRif(inviti, true);
  const aperti = inviti.filter((i) => !i.risposto && i.iscrizione_id).length;
  if (link.size === 0 && aperti > 0) return { fatto: false, dettagli: [SENZA_FIRMA] };

  // Chi fa ancora parte del percorso, con il nome e l'indirizzo di oggi.
  const { studenti } = await destinatariSondaggio(db);
  const st = await invia(db, resend, "auto_sondaggio_promemoria_studenti", "Studenti", studenti.filter((d) => link.has(d.rif)),
    E.sondaggioSubject(true),
    (d) => E.sondaggioHtml({ nome: d.nome, url: link.get(d.rif)!, promemoria: true }));

  const risposti = inviti.filter((i) => i.risposto).length;
  const righe = [st.testo, `Risposte arrivate finora: ${risposti} su ${inviti.length} inviti.`];
  if (!st.ok) return { fatto: false, dettagli: righe };
  const cosa = "Promemoria del sondaggio «Che cosa vorresti da noi?»";
  const sf = await invia(db, resend, "auto_sondaggio_promemoria_staff", "Staff", STAFF, E.staffRiepilogoSubject(cosa),
    () => E.staffRiepilogoHtml(cosa, [...righe, `Il sondaggio chiude ${SONDAGGIO_CHIUDE_LABEL}.`], "Sondaggio"));
  return { fatto: sf.ok, dettagli: righe };
}

/* ── L'attestato di partecipazione ────────────────────────────────────── */

/** Quante lezioni mancano per completare il percorso: le comuni, piu l'indirizzo se manca. */
const lezioniMancanti = (r: RigaAttestato) => r.stato.lezioni_mancanti.length + (r.stato.indirizzo ? 0 : 1);

/** I docenti delle sole scuole indicate (e che partecipano), una riga per indirizzo. */
async function docentiDelleScuole(db: Db, adesioni: Set<string>): Promise<Destinatario[]> {
  const s = await leggiScuole(db);
  return destinatariUnici(
    [...s.adesioni.keys()].filter((id) => adesioni.has(id)).flatMap((id) => s.docentiDi(id)),
    null,
  ).destinatari;
}

/**
 * L'annuncio dell'attestato: agli studenti la cui squadra ha consegnato il
 * progetto (gli unici che possono ancora averlo), in due versioni, e ai
 * docenti delle loro scuole. Con le lezioni non lette non parte niente: un
 * errore non deve diventare "ti mancano 21 lezioni".
 */
async function passoAttestatoAnnuncio(db: Db, resend: Invio): Promise<RisultatoPasso> {
  const { lezioni_lette, righe } = await attestatiStudenti(db);
  if (!lezioni_lette) return { fatto: false, dettagli: ["Lezioni non lette: l'annuncio riprova domani."] };
  const candidati = righe.filter((r) => r.stato.iscrizione_ok && r.stato.progetto_ok && r.email);
  const mancanti = new Map<string, number>();
  const completi: Destinatario[] = [];
  const incompleti: Destinatario[] = [];
  for (const r of candidati) {
    // Lezioni non attribuibili (account legato a qualcun altro): niente annuncio.
    if (r.stato.lezioni_ok === null) continue;
    const d = { rif: `iscrizione ${r.iscrizione_id}`, nome: r.nome, email: r.email };
    if (r.stato.lezioni_ok) completi.push(d);
    else {
      mancanti.set(d.rif, Math.max(1, lezioniMancanti(r)));
      incompleti.push(d);
    }
  }
  const a = await invia(db, resend, "auto_attestato_annuncio_completi", "Studenti con i requisiti", completi,
    E.attestatoAnnuncioStudenteSubject(true), (d) => E.attestatoAnnuncioStudenteHtml({ nome: d.nome, mancanti: 0 }));
  const b = await invia(db, resend, "auto_attestato_annuncio_incompleti", "Studenti con lezioni da completare", incompleti,
    E.attestatoAnnuncioStudenteSubject(false), (d) => E.attestatoAnnuncioStudenteHtml({ nome: d.nome, mancanti: mancanti.get(d.rif) ?? 1 }));
  const c = await invia(db, resend, "auto_attestato_annuncio_docenti", "Docenti",
    await docentiDelleScuole(db, new Set(candidati.map((r) => r.adesione_id))),
    E.attestatoAnnuncioDocenteSubject(), (d) => E.attestatoAnnuncioDocenteHtml({ nome: d.nome }));
  const righeEsito = [a.testo, b.testo, c.testo];
  const cosa = "Annuncio dell'attestato";
  const sf = await invia(db, resend, "auto_attestato_annuncio_staff", "Staff", STAFF, E.staffRiepilogoSubject(cosa),
    () => E.staffRiepilogoHtml(cosa, [...righeEsito, `Oggi hanno i requisiti ${completi.length} studenti; ad altri ${incompleti.length} mancano lezioni.`], "Attestati"));
  return { fatto: a.ok && b.ok && c.ok && sf.ok, dettagli: righeEsito };
}

/**
 * 11 dicembre: a chi ha i requisiti, il link personale per scaricare il PDF
 * (funziona senza accesso e anche dopo la chiusura del percorso, finche i
 * dati non si cancellano); ai docenti delle loro scuole, l'avviso.
 */
async function passoAttestati(db: Db, resend: Invio): Promise<RisultatoPasso> {
  const { lezioni_lette, righe } = await attestatiStudenti(db);
  if (!lezioni_lette) return { fatto: false, dettagli: ["Lezioni non lette: il rilascio riprova domani."] };
  const idonei = righe.filter((r) => r.stato.idoneo === true && r.email);
  const link = new Map<string, string>();
  const studenti: Destinatario[] = [];
  for (const r of idonei) {
    const url = linkAttestato(r.iscrizione_id);
    if (!url) continue;
    const rif = `iscrizione ${r.iscrizione_id}`;
    link.set(rif, url);
    studenti.push({ rif, nome: r.nome, email: r.email });
  }
  if (idonei.length > 0 && studenti.length === 0) return { fatto: false, dettagli: [SENZA_FIRMA] };
  const a = await invia(db, resend, "auto_attestati_studenti", "Studenti", studenti,
    E.attestatoProntoStudenteSubject(), (d) => E.attestatoProntoStudenteHtml({ nome: d.nome, url: link.get(d.rif)! }));
  // A percorso chiuso l'area docenti non si apre piu: l'avviso non avrebbe senso.
  const chiuso = !!(await leggiChiusuraPercorso(db)).chiusoAt;
  const b = chiuso
    ? { ok: true, testo: "Docenti: non avvisati, il percorso è chiuso" }
    : await invia(db, resend, "auto_attestati_docenti", "Docenti",
      await docentiDelleScuole(db, new Set(idonei.map((r) => r.adesione_id))),
      E.attestatoProntoDocenteSubject(), (d) => E.attestatoProntoDocenteHtml({ nome: d.nome }));
  const righeEsito = [a.testo, b.testo];
  const cosa = "Attestati rilasciati";
  const sf = await invia(db, resend, "auto_attestati_staff", "Staff", STAFF, E.staffRiepilogoSubject(cosa),
    () => E.staffRiepilogoHtml(cosa, [...righeEsito, `Attestati: ${idonei.length}. Il numero per scuola e l'elenco sono nella scheda Attestati.`], "Attestati"));
  return { fatto: a.ok && b.ok && sf.ok, dettagli: righeEsito };
}

const ESEGUI: Record<IdPasso, (db: Db, resend: Invio, adesso: Date) => Promise<RisultatoPasso>> = {
  aggiornamento: passoAggiornamento,
  invito_mentor: (db, r) => passoInvitoMentor(db, r, false),
  avviso_talk: passoAvvisoTalk,
  talk_oggi: passoTalkOggi,
  invito_mentor_promemoria: (db, r) => passoInvitoMentor(db, r, true),
  consegna_tre_giorni: (db, r) => passoConsegna(db, r, false),
  giudici_temi: passoGiudiciTemi,
  consegna_ultimo_giorno: (db, r) => passoConsegna(db, r, true),
  smistamento: passoSmistamento,
  giudici_meta: passoGiudiciMeta,
  questionario: passoQuestionario,
  attestato_annuncio: passoAttestatoAnnuncio,
  ridistribuzione: passoRidistribuzione,
  questionario_promemoria: passoQuestionarioPromemoria,
  questionario_riapertura: passoQuestionarioRiapertura,
  giudici_ultimo_giorno: passoGiudiciUltimoGiorno,
  copertura: passoCopertura,
  sondaggio: passoSondaggio,
  sondaggio_promemoria: passoSondaggioPromemoria,
  attestati: passoAttestati,
};

/* ── Il giro del cron ─────────────────────────────────────────────────── */

export type EsitoPasso = {
  id: IdPasso | "manutenzione" | "promemoria_accesso" | "offerta_altri";
  stato: "eseguito" | "da_rifare" | "gia_fatto" | "futuro" | "scaduto";
  dettagli: string[];
};

const LOCK = "auto_in_corso";
const LOCK_MS = 15 * 60 * 1000;

/** Un giro alla volta: cron e pannello insieme non smistano due volte. */
async function prendiLock(db: Db, adesso: string, chiave: string = LOCK, durataMs: number = LOCK_MS): Promise<boolean> {
  const riga = { chiave, valore: adesso, aggiornato_at: adesso, aggiornato_by: null };
  const { error } = await db.from("licei_config").insert(riga);
  if (!error) return true;
  if (error.code !== "23505") throw new Error(`licei_config: ${error.message}`);
  const { data } = await db.from("licei_config").select("valore").eq("chiave", chiave).maybeSingle();
  const prima = data?.valore ?? "";
  if (prima && Date.now() - Date.parse(prima) < durataMs) return false;
  const { data: preso } = await db.from("licei_config").update(riga).eq("chiave", chiave).eq("valore", prima).select("chiave");
  return (preso ?? []).length > 0;
}

/** Il blocco dei progetti in piu usa una chiave sua (`altri_in_corso`). */
async function lasciaLock(db: Db, adesso: string, chiave: string = LOCK) {
  await db.from("licei_config").delete().eq("chiave", chiave).eq("valore", adesso);
}

/**
 * `licei_config` e leggibile da chiunque: i dettagli che ci finiscono sono
 * solo numeri ed esiti, mai nomi, titoli o email. I passi li scrivono cosi.
 */
async function segnaFatto(db: Db, id: IdPasso, dettagli: string[]) {
  const ora = new Date().toISOString();
  const { error } = await db.from("licei_config").upsert(
    [
      { chiave: chiavePasso(id), valore: ora, aggiornato_at: ora, aggiornato_by: null },
      { chiave: `${chiavePasso(id)}_esito`, valore: JSON.stringify(dettagli), aggiornato_at: ora, aggiornato_by: null },
    ],
    { onConflict: "chiave" },
  );
  if (error) throw new Error(`licei_config: ${error.message}`);
}

async function segnaTentativo(db: Db, id: IdPasso, dettagli: string[]) {
  const ora = new Date().toISOString();
  await db.from("licei_config").upsert(
    { chiave: `${chiavePasso(id)}_esito`, valore: JSON.stringify(dettagli), aggiornato_at: ora, aggiornato_by: null },
    { onConflict: "chiave" },
  );
}

/**
 * Esegue i passi dovuti e non ancora fatti, in ordine. Dopo lo smistamento
 * e fino alla scadenza dei giudici, ogni giro fa anche la manutenzione:
 * ridà un giudice ai progetti che l'hanno perso (giudice disattivato,
 * conflitto senza sostituto) e avvisa chi riceve progetti nuovi.
 */
export async function eseguiCalendario(
  db: Db,
  resend: Invio,
  adesso: Date = new Date(),
  /**
   * Solo questi passi, e niente promemoria di accesso ne manutenzione: per
   * un cron in piu nella giornata (`/api/cron/licei-talk-oggi`), che non deve
   * rifare il giro del mattino.
   */
  soli?: readonly IdPasso[],
): Promise<{ occupato: boolean; esiti: EsitoPasso[] }> {
  const t = adesso.getTime();
  const marca = adesso.toISOString();
  if (!(await prendiLock(db, marca))) return { occupato: true, esiti: [] };
  // Se un giudice sta ricevendo progetti in piu proprio ora, si aspetta che
  // finisca (al massimo qualche secondo): mai saltare il giro del mattino.
  for (let i = 0; i < 15; i++) {
    const { data: altri } = await db.from("licei_config").select("valore").eq("chiave", LOCK_ALTRI).maybeSingle();
    if (!altri?.valore || Date.now() - Date.parse(String(altri.valore)) >= 60_000) break;
    await new Promise((r) => setTimeout(r, 1000));
  }

  const esiti: EsitoPasso[] = [];
  try {
    const { data: config } = await db.from("licei_config").select("chiave, valore").like("chiave", "auto_%");
    const fatto = new Set(((config ?? []) as { chiave: string; valore: string | null }[]).filter((r) => (r.valore ?? "").trim()).map((r) => r.chiave));
    const smistamentoGiaFatto = fatto.has(chiavePasso("smistamento"));

    for (const p of PASSI_AUTOMATICI) {
      if (soli && !soli.includes(p.id)) continue;
      if (fatto.has(chiavePasso(p.id))) {
        esiti.push({ id: p.id, stato: "gia_fatto", dettagli: [] });
        continue;
      }
      if (t < Date.parse(p.da)) {
        esiti.push({ id: p.id, stato: "futuro", dettagli: [] });
        continue;
      }
      if (t > Date.parse(p.fino)) {
        esiti.push({ id: p.id, stato: "scaduto", dettagli: ["Non eseguito nella sua finestra."] });
        continue;
      }
      try {
        const r = await ESEGUI[p.id](db, resend, adesso);
        if (r.fatto) await segnaFatto(db, p.id, r.dettagli);
        else await segnaTentativo(db, p.id, r.dettagli);
        esiti.push({ id: p.id, stato: r.fatto ? "eseguito" : "da_rifare", dettagli: r.dettagli });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error(`Licei calendario: passo ${p.id} non riuscito:`, msg);
        await segnaTentativo(db, p.id, [`Errore: ${msg}`]);
        esiti.push({ id: p.id, stato: "da_rifare", dettagli: [`Errore: ${msg}`] });
      }
    }

    // Chi e in Commissione da un giorno e non e ancora entrato nell'area: un
    // promemoria con le istruzioni di accesso, una volta per giudice.
    if (!soli && t >= Date.parse(PASSI_AUTOMATICI[0].da) && t <= Date.parse(SCADENZA_GIUDICI)) {
      try {
        const r = await promemoriaAccessoGiudici(db, adesso);
        esiti.push({
          id: "promemoria_accesso",
          stato: "eseguito",
          dettagli: [`${r.inviati} promemoria di accesso${r.falliti ? `, ${r.falliti} non partiti (si riprova domani)` : ""}.`],
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("Licei calendario: promemoria di accesso non riuscito:", msg);
        esiti.push({ id: "promemoria_accesso", stato: "da_rifare", dettagli: [`Errore: ${msg}`] });
      }
    }

    if (!soli && smistamentoGiaFatto && t <= Date.parse(SCADENZA_GIUDICI)) {
      try {
        const q = await leggiQuadro(db);
        const nuove = await assicuraSmistamento(db, q, "smistamento");
        const giorno = adesso.toLocaleDateString("sv-SE", { timeZone: "Europe/Rome" });
        const nu = nuove.length
          ? await avvisaNuovi(db, resend, q, nuove, `auto_manutenzione_${giorno}`, E.ENTRO_GIUDICI)
          : { ok: true, testo: "Nessun progetto da riassegnare." };
        esiti.push({ id: "manutenzione", stato: "eseguito", dettagli: [`${nuove.length} assegnazioni nuove.`, nu.testo] });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("Licei calendario: manutenzione non riuscita:", msg);
        esiti.push({ id: "manutenzione", stato: "da_rifare", dettagli: [`Errore: ${msg}`] });
      }
    }

    // L'offerta di altri progetti a chi ha finito, fino al 2 dicembre: dopo
    // la ridistribuzione non c'e piu niente da offrire.
    if (!soli && smistamentoGiaFatto && t <= Date.parse(OFFERTA_ALTRI_FINO)) {
      try {
        esiti.push({ id: "offerta_altri", stato: "eseguito", dettagli: await offriAltri(db, resend, marca) });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        console.error("Licei calendario: offerta di altri progetti non riuscita:", msg);
        esiti.push({ id: "offerta_altri", stato: "da_rifare", dettagli: [`Errore: ${msg}`] });
      }
    }
  } finally {
    await lasciaLock(db, marca);
  }
  return { occupato: false, esiti };
}

/* ── Lo stato per il pannello ─────────────────────────────────────────── */

export type StatoPassoPannello = {
  id: IdPasso;
  quando: string;
  titolo: string;
  descrizione: string;
  stato: "fatto" | "in_programma" | "in_attesa" | "scaduto";
  fatto_at: string | null;
  dettagli: string[];
};

/** Il calendario come lo legge il pannello, dalle righe di `licei_config`. */
export function statoCalendario(
  config: { chiave: string; valore: string | null }[],
  adesso: Date = new Date(),
): StatoPassoPannello[] {
  const valore = (k: string) => (config.find((c) => c.chiave === k)?.valore ?? "").trim();
  const t = adesso.getTime();
  return PASSI_AUTOMATICI.map((p) => {
    const fattoAt = valore(chiavePasso(p.id)) || null;
    let dettagli: string[] = [];
    try {
      const grezzo = valore(`${chiavePasso(p.id)}_esito`);
      dettagli = grezzo ? (JSON.parse(grezzo) as string[]) : [];
    } catch {
      dettagli = [];
    }
    const stato: StatoPassoPannello["stato"] = fattoAt
      ? "fatto"
      : t < Date.parse(p.da)
        ? "in_programma"
        : t > Date.parse(p.fino)
          ? "scaduto"
          : "in_attesa";
    return { id: p.id, quando: p.quando, titolo: p.titolo, descrizione: p.descrizione, stato, fatto_at: fattoAt, dettagli };
  });
}
