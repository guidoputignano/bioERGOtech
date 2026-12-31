import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireAdmin } from "@/lib/auth/admin";
import {
  CHIAVE_DATI_CANCELLATI,
  CHIAVE_ESITO_CANCELLAZIONE,
  CHIAVE_PERCORSO_CHIUSO,
  erroreSchemaMancante,
  leggiChiusuraPercorso,
  type EsitoCancellazione,
} from "@/lib/eventi/licei-server";
import { TABELLA_TALK } from "@/lib/eventi/talk-server";
import { chiaveCicloRimandaTutti, chiaveRimandaTutti } from "@/lib/eventi/licei-rimanda-accesso";
import { EDIZIONE_CONCLUSA } from "@/lib/eventi/licei-edizione";
import {
  CHIAVE_CONSEGNA_TARDIVA,
  CHIUSURA_SBLOCCATA_DAL,
  CHIUSURA_SBLOCCATA_LABEL,
  chiusuraBloccata,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";

/** I ruoli dei talk che appartengono al percorso licei. */
const RUOLI_TALK_LICEI = ["studente_licei", "docente"];

/**
 * Chiusura dell'edizione conclusa (`EDIZIONE_CONCLUSA`, il 2026) del percorso
 * licei: il comando che mantiene la promessa dell'informativa. I dati di
 * un'edizione si cancellano entro un mese dalla sua conclusione, e l'accesso di
 * docenti (referenti e docenti del progetto) e commissari si spegne a fine corso.
 *
 * L'ACCOUNT RESTA FINCHE LA PERSONA LO USA. Si cancella solo quello che, finita
 * l'edizione, nessuno ha piu usato e che non serve ad altro (vedi `MOTIVI`).
 *
 * Due passi separati, e non uno solo, perche hanno costi diversi. Spegnere
 * gli accessi e reversibile e va fatto il giorno in cui il corso finisce.
 * Cancellare non si annulla, e conviene farlo dopo, quando lo staff ha
 * esportato quello che deve tenere (classifica, attestati) e nessuno scrive
 * piu nelle tabelle. Il secondo passo resta bloccato finche il primo non e
 * stato fatto.
 *
 * Che cosa NON si tocca: `event_registrations` (i finalisti iscritti
 * all'evento seguono la conservazione dell'evento, non del corso) e
 * `newsletter_subscribers` (un consenso a parte, dato a parte).
 *
 * E NON SI TOCCA LA NUOVA EDIZIONE. L'edizione e una colonna di
 * `licei_adesioni`, e tutto il resto le appartiene per `adesione_id`: si
 * cancellano le adesioni del 2026 e, in cascata, le loro iscrizioni,
 * squadre, progetti, schede, docenti, inviti e accettazioni. Chi c'e anche
 * nella nuova edizione (stesso account o stessa email) tiene l'account e
 * l'accettazione delle istruzioni, che si fa una volta per versione. Le
 * riflessioni sul corso non hanno edizione: di uno studente che resta si
 * cancellano quelle scritte prima della fine dell'edizione, non le successive. Se la colonna `edizione`
 * non c'e, la verifica fallisce e non si cancella niente.
 *
 * Tre cose non hanno un'edizione. I commissari sono del 2026, tranne chi ha
 * progetti della nuova edizione da valutare. Le iscrizioni ai talk
 * (`talk_iscrizioni`) di studenti e docenti si riconoscono dall'istituto;
 * quelle senza istituto si cancellano se la persona non e nella nuova
 * edizione. Le risposte al questionario sono anonime: si cancellano solo
 * finche nessun invito e della nuova edizione, dopo non si distinguono piu.
 */

// Cancellare qualche centinaio di account sono qualche centinaio di
// chiamate all'API di autenticazione: il tempo di default non basta.
export const maxDuration = 300;

const PAROLA_CONFERMA = "CHIUDI";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Db = SupabaseClient<any, "public", any>;

type Errore = { code?: string; message?: string } | null;

/**
 * La tabella non esiste in questo database. Non e un caso di scuola:
 * `lesson_submissions` non ha migrazione nel repository, su un ambiente
 * nuovo alcune tabelle del portale possono mancare, e `licei_docenti` e
 * `licei_accettazioni` arrivano con una migrazione che in produzione si
 * applica a mano. Chi non ha la tabella non puo comparirci, quindi conta
 * come "nessuna riga".
 *
 * Il controllo e stretto di proposito: una colonna sbagliata (42703) non e
 * una tabella assente, ed e un errore vero che deve fermare tutto. Il
 * criterio e quello condiviso del modulo, in `licei-server`.
 */
function tabellaAssente(e: Errore): boolean {
  return erroreSchemaMancante(e, "tabella");
}

/** Spezza un elenco in blocchi: i filtri `in` viaggiano nella URL. */
function blocchi<T>(valori: T[], dimensione = 50): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < valori.length; i += dimensione) out.push(valori.slice(i, i + dimensione));
  return out;
}

/**
 * Tutte le righe di una tabella, a pagine. PostgREST tronca in silenzio
 * oltre un tetto di righe, e le iscrizioni possono superarlo: leggere una
 * pagina sola vorrebbe dire lasciare indietro proprio gli ultimi iscritti.
 * L'ordine per id rende le pagine stabili.
 */
async function tutteLeRighe<T>(client: Db, tabella: string, colonne: string): Promise<T[]> {
  const PAGINA = 1000;
  const righe: T[] = [];
  for (let da = 0; ; da += PAGINA) {
    const { data, error } = await client
      .from(tabella)
      .select(colonne)
      .order("id", { ascending: true })
      .range(da, da + PAGINA - 1);
    if (error) throw new Error(`${tabella}: ${error.message}`);
    righe.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGINA) break;
  }
  return righe;
}

/**
 * Quali dei valori indicati compaiono in `tabella.colonna`. Serve a sapere
 * se un account e usato anche fuori dal percorso.
 *
 * Se un blocco torna pieno fino al tetto, la risposta potrebbe essere
 * troncata: in quel caso si ricontrolla valore per valore con un conteggio,
 * che non ha tetto. Un account che sfugge qui verrebbe cancellato, quindi
 * l'errore per difetto non e accettabile.
 */
async function presenti(
  client: Db,
  tabella: string,
  colonna: string,
  valori: string[],
): Promise<{ trovati: Set<string>; assente: boolean }> {
  const trovati = new Set<string>();
  const TETTO = 1000;
  for (const blocco of blocchi(valori)) {
    const { data, error } = await client.from(tabella).select(colonna).in(colonna, blocco).limit(TETTO);
    if (tabellaAssente(error)) return { trovati, assente: true };
    if (error) throw new Error(`${tabella}.${colonna}: ${error.message}`);
    const righe = (data ?? []) as unknown as Record<string, unknown>[];
    if (righe.length < TETTO) {
      for (const r of righe) {
        const v = r[colonna];
        if (typeof v === "string") trovati.add(v.toLowerCase());
      }
      continue;
    }
    for (const v of blocco) {
      const { count, error: e2 } = await client
        .from(tabella)
        .select(colonna, { count: "exact", head: true })
        .eq(colonna, v);
      if (e2) throw new Error(`${tabella}.${colonna}: ${e2.message}`);
      if ((count ?? 0) > 0) trovati.add(v.toLowerCase());
    }
  }
  return { trovati, assente: false };
}

/**
 * Come `tutteLeRighe`, per una tabella che potrebbe non esserci ancora:
 * torna null invece di sollevare, e chi chiama la segna fra le assenti.
 */
async function tutteLeRigheSeEsiste<T>(client: Db, tabella: string, colonne: string): Promise<T[] | null> {
  const { error } = await client.from(tabella).select("id", { count: "exact", head: true });
  if (tabellaAssente(error)) return null;
  if (error) throw new Error(`${tabella}: ${error.message}`);
  return tutteLeRighe<T>(client, tabella, colonne);
}

/* ── Perche un account resta ─────────────────────────────────────────── */

/**
 * I motivi per cui un account del percorso NON si cancella, in ordine di
 * precedenza: un account con piu motivi si conta sotto il primo.
 *
 * Il criterio e prudente per costruzione. Si cancella solo l'account che il
 * database mostra usato dal percorso licei e da nient'altro; basta una
 * traccia in un altro modulo per tenerlo. L'account resta, i suoi dati del
 * percorso no.
 *
 * `corso` dice se quel motivo riguarda anche il corso online: lo staff, i
 * membri del portale e gli studenti universitari seguono lo stesso corso, e
 * le loro riflessioni sulle lezioni non sono solo del percorso licei. Chi torna
 * nella nuova edizione, o usa ancora l'account, perde invece quelle
 * dell'edizione conclusa: ricomincia con la nuova.
 */
const MOTIVI = {
  staff: { label: "Staff della Fondazione", corso: true },
  portale: { label: "Membro o candidato del portale", corso: true },
  universita: { label: "Percorso universitario", corso: true },
  nuova_edizione: { label: "Nuova edizione del percorso", corso: false },
  bando: { label: "Bando startup", corso: false },
  evento: { label: "Iscritto all'evento", corso: false },
  in_uso: { label: "Account ancora in uso", corso: false },
} as const;

type Motivo = keyof typeof MOTIVI;
const ORDINE_MOTIVI = Object.keys(MOTIVI) as Motivo[];

/**
 * Dove cercare le tracce di un account fuori dal percorso. Le tabelle sono
 * tutte quelle del sito che legano una riga a un utente, per id o per email
 * (le email nel sito si salvano gia in minuscolo).
 *
 * `coin_balances` manca di proposito: ogni scrittura sul saldo passa con una
 * riga in `coin_transactions`, che e il segnale vero di attivita. Le tabelle
 * da tenere (`event_registrations`, `newsletter_subscribers`) non si
 * toccano; la prima conta comunque come motivo per tenere l'account.
 */
const TRACCE: { tabella: string; colonna: string; tipo: "id" | "email"; motivo: Motivo }[] = [
  { tabella: "applications", colonna: "email", tipo: "email", motivo: "portale" },
  { tabella: "projects", colonna: "created_by", tipo: "id", motivo: "portale" },
  { tabella: "knowledge_documents", colonna: "proposed_by", tipo: "id", motivo: "portale" },
  { tabella: "equipment_proposals", colonna: "proposed_by_email", tipo: "email", motivo: "portale" },
  { tabella: "event_attendees", colonna: "user_id", tipo: "id", motivo: "portale" },
  { tabella: "events", colonna: "created_by", tipo: "id", motivo: "portale" },
  { tabella: "coin_transactions", colonna: "user_id", tipo: "id", motivo: "portale" },
  { tabella: "redemption_requests", colonna: "user_id", tipo: "id", motivo: "portale" },
  { tabella: "universita_candidature", colonna: "user_id", tipo: "id", motivo: "universita" },
  { tabella: "universita_candidature", colonna: "email", tipo: "email", motivo: "universita" },
  { tabella: "universita_commissari", colonna: "user_id", tipo: "id", motivo: "universita" },
  { tabella: "universita_mentor", colonna: "user_id", tipo: "id", motivo: "universita" },
  { tabella: "universita_mentor", colonna: "email", tipo: "email", motivo: "universita" },
  { tabella: "bando_applications", colonna: "user_id", tipo: "id", motivo: "bando" },
  { tabella: "bando_applications", colonna: "referente_email", tipo: "email", motivo: "bando" },
  { tabella: "event_registrations", colonna: "user_id", tipo: "id", motivo: "evento" },
  { tabella: "event_registrations", colonna: "email", tipo: "email", motivo: "evento" },
];

/**
 * La fine dell'edizione conclusa: passati i due giorni dell'evento. Quello che
 * un account fa da qui in poi e uso di adesso, non dell'edizione.
 */
const FINE_EDIZIONE = Date.parse(CHIUSURA_SBLOCCATA_DAL);
const dopoLaFine = (quando: unknown): boolean => typeof quando === "string" && Date.parse(quando) >= FINE_EDIZIONE;

/**
 * Chi, finita l'edizione, e entrato o e tornato con la sessione aperta.
 * Nel dubbio non si cancella: se la funzione non c'e o fallisce, si solleva.
 */
async function entratiDopo(client: Db, ids: string[]): Promise<Set<string>> {
  const usati = new Set<string>();
  for (const blocco of blocchi(ids)) {
    const { data, error } = await client.rpc("account_ultimo_uso", { p_utenti: blocco });
    if (error) {
      throw new Error(`uso degli account non letto, serve la migrazione 20270103000000_account_ultimo_uso: ${error.message}`);
    }
    for (const r of (data ?? []) as { user_id: string; ultimo_uso: string | null }[]) {
      if (dopoLaFine(r.ultimo_uso)) usati.add(r.user_id);
    }
  }
  return usati;
}

type Riflessione = { id: string; user_id: string; created_at: string | null; updated_at: string | null };

/** Le riflessioni di questi account, a pagine. Null se la tabella non c'e. */
async function riflessioniDi(client: Db, ids: string[]): Promise<Riflessione[] | null> {
  const PAGINA = 1000;
  const righe: Riflessione[] = [];
  for (const blocco of blocchi(ids)) {
    for (let da = 0; ; da += PAGINA) {
      const { data, error } = await client
        .from("lesson_submissions")
        .select("id, user_id, created_at, updated_at")
        .in("user_id", blocco)
        .order("id", { ascending: true })
        .range(da, da + PAGINA - 1);
      if (tabellaAssente(error)) return null;
      if (error) throw new Error(`lesson_submissions: ${error.message}`);
      righe.push(...((data ?? []) as Riflessione[]));
      if (!data || data.length < PAGINA) break;
    }
  }
  return righe;
}

type Persona = { id: string; studente: boolean; emails: Set<string>; motivi: Set<Motivo> };

type Piano = {
  conteggi: {
    adesioni: number;
    iscrizioni: number;
    squadre: number;
    progetti: number;
    valutazioni: number;
    commissari: number;
    docenti: number;
    riflessioni: number;
    /** Iscrizioni ai talk di studenti e docenti dei licei. */
    talk: number;
    /** Questionario di fine percorso: a chi e stato mandato, e le risposte (anonime). */
    questionario_inviti: number;
    questionario_risposte: number;
  };
  account: {
    totali: number;
    da_cancellare: number;
    mantenuti: number;
    mantenuti_per_motivo: Record<string, number>;
  };
  /** Tabelle che in questo database non esistono: contate come vuote. */
  tabelle_assenti: string[];
  /** Interni, non escono dalla rotta. */
  daCancellare: string[];
  /** Le riflessioni dell'edizione conclusa di chi tiene l'account, per id. */
  riflessioniConcluse: string[];
  /** Le righe dell'edizione conclusa, per id. */
  adesioniConcluse: string[];
  commissariConclusi: string[];
  talkConclusi: string[];
  /** Le accettazioni che restano a chi e nella nuova edizione. */
  accettazioniDaStaccare: string[];
  /** Quelle senza istituto di chi nella nuova edizione non c'e. */
  accettazioniOrfane: string[];
  risposteDaCancellare: boolean;
};

/**
 * Che cosa farebbe la cancellazione, senza farla. La stessa funzione serve
 * all'anteprima del pannello e all'esecuzione: lo staff conferma esattamente
 * i numeri che ha letto, non una stima fatta da un'altra parte.
 *
 * Se una qualsiasi verifica fallisce si solleva, e la rotta non cancella
 * niente: meglio un comando che si rifiuta di un account cancellato perche
 * una query e andata in errore e sembrava vuota.
 */
async function calcolaPiano(client: Db): Promise<Piano> {
  type Riga = { id: string; user_id: string | null; email: string | null; adesione_id: string };
  const [tutteAdesioni, tutteIscrizioni, tuttiCommissari, docentiOppureNull, tutteSquadre, tuttiProgetti, tutteValutazioni, assegnazioniOppureNull] =
    await Promise.all([
      tutteLeRighe<{ id: string; edizione: string; user_id: string | null; referente_email: string | null }>(
        client,
        "licei_adesioni",
        "id, edizione, user_id, referente_email",
      ),
      tutteLeRighe<Riga>(client, "licei_iscrizioni", "id, user_id, email, adesione_id"),
      tutteLeRighe<{ id: string; user_id: string | null; email: string | null }>(
        client,
        "licei_commissari",
        "id, user_id, email",
      ),
      // I docenti del progetto, revocati compresi: l'account di un docente
      // revocato non entra piu da nessuna parte, ma esiste, e la promessa
      // "credenziali cancellate entro un mese" vale anche per lui.
      tutteLeRigheSeEsiste<Riga>(client, "licei_docenti", "id, user_id, email, adesione_id"),
      tutteLeRighe<{ adesione_id: string }>(client, "licei_squadre", "id, adesione_id"),
      tutteLeRighe<{ id: string; adesione_id: string }>(client, "licei_progetti", "id, adesione_id"),
      tutteLeRighe<{ progetto_id: string; commissario_id: string }>(
        client,
        "licei_valutazioni",
        "id, progetto_id, commissario_id",
      ),
      tutteLeRigheSeEsiste<{ progetto_id: string; commissario_id: string }>(
        client,
        "licei_assegnazioni",
        "id, progetto_id, commissario_id",
      ),
    ]);
  const tuttiDocenti = docentiOppureNull ?? [];

  // Il confine fra le due edizioni. Una riga e del 2026 solo se la sua
  // adesione e nell'elenco: una nata mentre si legge, che l'elenco non ha,
  // conta come nuova e resta.
  const conclusa = (a: { edizione: string }) => a.edizione === EDIZIONE_CONCLUSA;
  const adesioni = tutteAdesioni.filter(conclusa);
  const idAdesioni = new Set(adesioni.map((a) => a.id));
  const nelConcluso = (r: { adesione_id: string | null }) => !!r.adesione_id && idAdesioni.has(r.adesione_id);
  const iscrizioni = tutteIscrizioni.filter(nelConcluso);
  const docenti = tuttiDocenti.filter(nelConcluso);
  const progetti = tuttiProgetti.filter(nelConcluso);
  const idProgetti = new Set(progetti.map((p) => p.id));
  const valutazioni = tutteValutazioni.filter((v) => idProgetti.has(v.progetto_id));
  const commissariNuovi = new Set(
    [...tutteValutazioni, ...(assegnazioniOppureNull ?? [])]
      .filter((x) => !idProgetti.has(x.progetto_id))
      .map((x) => x.commissario_id),
  );
  const commissari = tuttiCommissari.filter((c) => !commissariNuovi.has(c.id));

  // Chi e nella nuova edizione, per account e per email: un docente puo
  // aver aderito di nuovo senza essere entrato nel sito.
  const nuoviId = new Set<string>();
  const nuoveEmail = new Set<string>();
  const nuovo = (id: string | null, email: string | null) => {
    if (id) nuoviId.add(id);
    if (email) nuoveEmail.add(email.trim().toLowerCase());
  };
  for (const x of tutteAdesioni) if (!conclusa(x)) nuovo(x.user_id, x.referente_email);
  for (const x of [...tutteIscrizioni, ...tuttiDocenti]) if (!nelConcluso(x)) nuovo(x.user_id, x.email);
  for (const x of tuttiCommissari) if (commissariNuovi.has(x.id)) nuovo(x.user_id, x.email);

  const persone = new Map<string, Persona>();
  const aggiungi = (id: string | null, email: string | null, studente: boolean) => {
    if (!id) return;
    const p = persone.get(id) ?? { id, studente: false, emails: new Set(), motivi: new Set() };
    if (studente) p.studente = true;
    if (email) p.emails.add(email.trim().toLowerCase());
    persone.set(id, p);
  };
  for (const a of adesioni) aggiungi(a.user_id, a.referente_email, false);
  for (const i of iscrizioni) aggiungi(i.user_id, i.email, true);
  for (const c of commissari) aggiungi(c.user_id, c.email, false);
  for (const d of docenti) aggiungi(d.user_id, d.email, false);

  const ids = [...persone.keys()];
  const tabelleAssenti = new Set<string>();
  if (docentiOppureNull === null) tabelleAssenti.add("licei_docenti");

  // Il profilo dice due cose: il livello (staff, membro, partner) e se la
  // persona ha mai chiesto di entrare nel portale. Si legge con `*` perche
  // `application_status` arriva da una migrazione che un ambiente potrebbe
  // non avere, e in quel caso la colonna semplicemente non c'e.
  for (const blocco of blocchi(ids)) {
    const { data, error } = await client.from("profiles").select("*").in("id", blocco);
    if (error) throw new Error(`profiles: ${error.message}`);
    for (const r of (data ?? []) as Record<string, unknown>[]) {
      const p = persone.get(r.id as string);
      if (!p) continue;
      if (typeof r.email === "string" && r.email) p.emails.add(r.email.trim().toLowerCase());
      const livello = r.partnership_level as string | undefined;
      if (livello === "admin") p.motivi.add("staff");
      else if (livello === "member" || livello === "partner") p.motivi.add("portale");
      const domanda = r.application_status as string | undefined;
      if (domanda && domanda !== "none") p.motivi.add("portale");
      // Ha accettato i testi a edizione finita: vuole continuare.
      const consensi = Array.isArray(r.consensi) ? (r.consensi as { ts?: string }[]) : [];
      if (consensi.some((c) => dopoLaFine(c?.ts))) p.motivi.add("in_uso");
    }
  }

  const perEmail = new Map<string, Persona[]>();
  for (const p of persone.values()) {
    for (const e of p.emails) perEmail.set(e, [...(perEmail.get(e) ?? []), p]);
  }
  const emails = [...perEmail.keys()];

  for (const p of persone.values()) {
    if (nuoviId.has(p.id) || [...p.emails].some((e) => nuoveEmail.has(e))) p.motivi.add("nuova_edizione");
  }
  const nellaNuova = (userId: string) => nuoviId.has(userId) || !!persone.get(userId)?.motivi.has("nuova_edizione");

  // Le accettazioni non portano account nuovi: quelle delle istruzioni sono
  // di docenti gia contati, le scelte sulle riflessioni passate di studenti
  // gia contati. Se ne fa una per persona e per versione, quindi quella
  // fatta nel 2026 vale anche nella nuova edizione: a chi c'e si lascia,
  // staccata dall'adesione che se ne va.
  const accettazioni = await tutteLeRigheSeEsiste<{ id: string; user_id: string; adesione_id: string | null }>(
    client,
    "licei_accettazioni",
    "id, user_id, adesione_id",
  );
  if (accettazioni === null) tabelleAssenti.add("licei_accettazioni");

  for (const t of TRACCE) {
    const valori = t.tipo === "id" ? ids : emails;
    if (valori.length === 0) continue;
    const { trovati, assente } = await presenti(client, t.tabella, t.colonna, valori);
    if (assente) {
      tabelleAssenti.add(t.tabella);
      continue;
    }
    for (const v of trovati) {
      if (t.tipo === "id") persone.get(v)?.motivi.add(t.motivo);
      else for (const p of perEmail.get(v) ?? []) p.motivi.add(t.motivo);
    }
  }

  // Chi usa ancora l'account: e entrato, o ha scritto una riflessione, dopo la
  // fine dell'edizione.
  const tutteRiflessioni = await riflessioniDi(client, ids);
  if (tutteRiflessioni === null) tabelleAssenti.add("lesson_submissions");
  const scritta = (r: Riflessione) => r.updated_at ?? r.created_at;
  const inUso = await entratiDopo(client, ids);
  for (const r of tutteRiflessioni ?? []) if (dopoLaFine(scritta(r))) inUso.add(r.user_id);
  for (const id of inUso) persone.get(id)?.motivi.add("in_uso");

  const daCancellare: string[] = [];
  const perMotivo: Record<string, number> = {};
  /** Studenti che tengono l'account: perdono le riflessioni dell'edizione conclusa. */
  const soloConcluse = new Set<string>();
  for (const p of persone.values()) {
    if (p.motivi.size === 0) {
      daCancellare.push(p.id);
      continue;
    }
    const primo = ORDINE_MOTIVI.find((m) => p.motivi.has(m)) as Motivo;
    const label = MOTIVI[primo].label;
    perMotivo[label] = (perMotivo[label] ?? 0) + 1;
    // Lo studente che resta perde comunque le riflessioni dell'edizione: sono
    // avanzamento del percorso. Chi segue il corso anche per un'altra via
    // (staff, portale, universita) le tiene.
    const corsoCondiviso = [...p.motivi].some((m) => MOTIVI[m].corso);
    if (p.studente && !corsoCondiviso) soloConcluse.add(p.id);
  }

  // Di chi perde l'account se ne vanno tutte, che sia studente, referente o
  // commissario.
  const senzaAccount = new Set(daCancellare);
  const riflessioniConcluse = (tutteRiflessioni ?? [])
    .filter((r) => soloConcluse.has(r.user_id) && !dopoLaFine(scritta(r)))
    .map((r) => r.id);
  const riflessioni =
    riflessioniConcluse.length + (tutteRiflessioni ?? []).filter((r) => senzaAccount.has(r.user_id)).length;

  // Le iscrizioni ai talk di studenti e docenti dei licei, che l'account
  // resti o no. Prima della migrazione 20261216000000 la tabella non c'e e
  // conta come vuota.
  const talkOppureNull = await tutteLeRigheSeEsiste<{
    id: string;
    user_id: string;
    ruolo: string;
    adesione_id: string | null;
  }>(client, TABELLA_TALK, "id, user_id, ruolo, adesione_id");
  if (talkOppureNull === null) tabelleAssenti.add(TABELLA_TALK);
  const talk = (talkOppureNull ?? []).filter(
    (t) =>
      RUOLI_TALK_LICEI.includes(t.ruolo) &&
      (t.adesione_id ? idAdesioni.has(t.adesione_id) : !nellaNuova(t.user_id)),
  );

  // Il questionario di fine percorso: gli inviti (chi l'ha ricevuto) e le
  // risposte, anonime ma scritte dai partecipanti. Prima della migrazione
  // 20261231500000 le tabelle non ci sono e contano come vuote.
  const inviti = await tutteLeRigheSeEsiste<{
    iscrizione_id: string | null;
    adesione_id: string | null;
    docente_id: string | null;
  }>(client, "licei_questionario_inviti", "id, iscrizione_id, adesione_id, docente_id");
  if (inviti === null) tabelleAssenti.add("licei_questionario_inviti");
  const idIscrizioni = new Set(iscrizioni.map((i) => i.id));
  const idDocenti = new Set(docenti.map((d) => d.id));
  const invitiConclusi = (inviti ?? []).filter(
    (i) =>
      (i.iscrizione_id && idIscrizioni.has(i.iscrizione_id)) ||
      (i.adesione_id && idAdesioni.has(i.adesione_id)) ||
      (i.docente_id && idDocenti.has(i.docente_id)),
  );
  const risposte = await tutteLeRigheSeEsiste<{ id: string }>(client, "licei_questionario_risposte", "id");
  if (risposte === null) tabelleAssenti.add("licei_questionario_risposte");
  const risposteDaCancellare = (inviti ?? []).length === invitiConclusi.length;

  return {
    conteggi: {
      adesioni: adesioni.length,
      iscrizioni: iscrizioni.length,
      squadre: tutteSquadre.filter(nelConcluso).length,
      progetti: progetti.length,
      valutazioni: valutazioni.length,
      commissari: commissari.length,
      docenti: docenti.length,
      riflessioni,
      talk: talk.length,
      questionario_inviti: invitiConclusi.length,
      questionario_risposte: risposteDaCancellare ? (risposte ?? []).length : 0,
    },
    account: {
      totali: persone.size,
      da_cancellare: daCancellare.length,
      mantenuti: persone.size - daCancellare.length,
      mantenuti_per_motivo: perMotivo,
    },
    tabelle_assenti: [...tabelleAssenti],
    daCancellare,
    riflessioniConcluse,
    adesioniConcluse: [...idAdesioni],
    commissariConclusi: commissari.map((c) => c.id),
    talkConclusi: talk.map((t) => t.id),
    accettazioniDaStaccare: (accettazioni ?? []).filter((a) => nelConcluso(a) && nellaNuova(a.user_id)).map((a) => a.id),
    accettazioniOrfane: (accettazioni ?? []).filter((a) => !a.adesione_id && !nellaNuova(a.user_id)).map((a) => a.id),
    risposteDaCancellare,
  };
}

/** Il piano senza gli elenchi interni: al browser vanno solo i numeri. */
function pubblico(piano: Piano) {
  return {
    conteggi: piano.conteggi,
    account: piano.account,
    tabelle_assenti: piano.tabelle_assenti,
  };
}

async function scriviConfig(client: Db, righe: Record<string, string>, autore: string) {
  const adesso = new Date().toISOString();
  const { error } = await client.from("licei_config").upsert(
    Object.entries(righe).map(([chiave, valore]) => ({
      chiave,
      valore,
      aggiornato_at: adesso,
      aggiornato_by: autore,
    })),
    { onConflict: "chiave" },
  );
  if (error) throw new Error(`licei_config: ${error.message}`);
}

/** Stato della chiusura e anteprima di cio che la cancellazione toccherebbe. */
export async function GET() {
  const guard = await requireAdmin();
  if (guard.error !== null) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const { client } = guard;

  const chiusura = await leggiChiusuraPercorso(client);
  const blocco = { bloccata: chiusuraBloccata(), sblocco_label: CHIUSURA_SBLOCCATA_LABEL };

  try {
    const piano = await calcolaPiano(client);
    return NextResponse.json({ chiusura, piano: pubblico(piano), ...blocco });
  } catch (err) {
    // Lo stato si mostra comunque: senza anteprima il pannello non abilita
    // la cancellazione, ma lo staff deve poter vedere a che punto e.
    return NextResponse.json({
      chiusura,
      piano: null,
      errore_piano: err instanceof Error ? err.message : "Verifica non riuscita.",
      ...blocco,
    });
  }
}

/**
 * Tre azioni, tutte con la parola di conferma ripetuta anche qui e non solo
 * nel browser: una richiesta costruita a mano non deve poter saltare il
 * secondo passo.
 *
 * - `disattiva`: registra la data di chiusura. Da quel momento le guardie
 *   di referente, studente e commissario rispondono 403 per l'edizione
 *   conclusa. Chi e nella nuova edizione entra in quella.
 * - `riattiva`: la toglie, ma solo finche i dati ci sono ancora. Serve per
 *   l'errore di un click, non per riaprire un percorso svuotato.
 * - `cancella`: esegue il piano. Solo a percorso gia chiuso.
 */
export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard.error !== null) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const { client, chiamante } = guard;

  const body = (await request.json().catch(() => ({}))) as { azione?: string; conferma?: string };
  if ((body.conferma ?? "").trim() !== PAROLA_CONFERMA) {
    return NextResponse.json(
      { error: `Per confermare scrivi ${PAROLA_CONFERMA} nel campo di conferma.` },
      { status: 400 },
    );
  }

  // Fino al 12 dicembre niente si spegne e niente si cancella: il percorso,
  // la commissione e i mentor lavorano fino all'evento. Riattivare resta
  // possibile, perche rimedia e non distrugge.
  if ((body.azione === "disattiva" || body.azione === "cancella") && chiusuraBloccata()) {
    return NextResponse.json(
      {
        error: `La chiusura del percorso è bloccata fino a ${CHIUSURA_SBLOCCATA_LABEL}: prima di allora non si possono disattivare gli accessi né cancellare i dati.`,
      },
      { status: 423 },
    );
  }

  const chiusura = await leggiChiusuraPercorso(client);

  try {
    if (body.azione === "disattiva") {
      if (chiusura.chiusoAt) {
        return NextResponse.json({ error: "Gli accessi sono già disattivati." }, { status: 409 });
      }
      await scriviConfig(client, { [CHIAVE_PERCORSO_CHIUSO]: new Date().toISOString() }, chiamante.id);
      return NextResponse.json({ success: true, chiusura: await leggiChiusuraPercorso(client) });
    }

    if (body.azione === "riattiva") {
      if (chiusura.cancellatiAt) {
        return NextResponse.json(
          { error: "I dati dell'edizione 2026 sono già stati cancellati: gli accessi non si riattivano." },
          { status: 409 },
        );
      }
      await scriviConfig(client, { [CHIAVE_PERCORSO_CHIUSO]: "" }, chiamante.id);
      return NextResponse.json({ success: true, chiusura: await leggiChiusuraPercorso(client) });
    }

    if (body.azione !== "cancella") {
      return NextResponse.json({ error: "Azione non prevista." }, { status: 400 });
    }

    if (!chiusura.chiusoAt) {
      return NextResponse.json(
        { error: "Prima disattiva gli accessi: la cancellazione si fa a percorso chiuso." },
        { status: 409 },
      );
    }

    const piano = await calcolaPiano(client);

    // 1. Le riflessioni, per prime. Dopo, cancellato l'account, non ci
    //    sarebbe piu modo di sapere di chi erano, e un vincolo verso
    //    `auth.users` che non vediamo (la tabella non ha migrazione) potrebbe
    //    impedire la cancellazione dell'account.
    if (!piano.tabelle_assenti.includes("lesson_submissions")) {
      for (const [colonna, valori] of [["user_id", piano.daCancellare], ["id", piano.riflessioniConcluse]] as const) {
        for (const blocco of blocchi(valori)) {
          const { error } = await client.from("lesson_submissions").delete().in(colonna, blocco);
          if (error) throw new Error(`lesson_submissions: ${error.message}`);
        }
      }
    }

    // 2. Gli account, prima delle righe del percorso. L'ordine conta: le
    //    righe sono l'unico registro di quali account appartengono al
    //    percorso. Se si cancellassero prima e qualche account fallisse, un
    //    secondo tentativo non li troverebbe piu e resterebbero per sempre.
    //    Cosi invece, se qualcosa va storto, le righe sono ancora li e il
    //    comando si puo ripetere.
    const falliti: string[] = [];
    for (const blocco of blocchi(piano.daCancellare, 8)) {
      const esiti = await Promise.all(
        blocco.map(async (id) => {
          const { error } = await client.auth.admin.deleteUser(id);
          // Gia cancellato da un tentativo precedente: va bene cosi.
          if (error && (error as { status?: number }).status !== 404) {
            console.error("Licei chiusura deleteUser error:", id, error);
            return error.message;
          }
          return null;
        }),
      );
      for (const e of esiti) if (e) falliti.push(e);
    }
    if (falliti.length > 0) {
      return NextResponse.json(
        {
          error: `${falliti.length} account non sono stati cancellati (${falliti[0]}). I dati del percorso sono rimasti al loro posto: ripeti il comando, e se l'errore resta segnalalo allo sviluppo.`,
        },
        { status: 500 },
      );
    }

    const cancella = async (tabella: string, colonna: string, valori: string[]) => {
      for (const blocco of blocchi(valori)) {
        const { error } = await client.from(tabella).delete().in(colonna, blocco);
        if (error) throw new Error(`${tabella}: ${error.message}`);
      }
    };

    // 3. Quello che la cascata delle adesioni non raggiunge, per id: i talk
    //    (la loro `adesione_id` diventerebbe solo nulla), i commissari con
    //    le loro schede, le accettazioni senza istituto e le risposte
    //    anonime al questionario.
    await cancella(TABELLA_TALK, "id", piano.talkConclusi);
    await cancella("licei_commissari", "id", piano.commissariConclusi);
    await cancella("licei_accettazioni", "id", piano.accettazioniOrfane);
    for (const blocco of blocchi(piano.accettazioniDaStaccare)) {
      const { error } = await client.from("licei_accettazioni").update({ adesione_id: null }).in("id", blocco);
      if (error) throw new Error(`licei_accettazioni: ${error.message}`);
    }
    if (piano.risposteDaCancellare && !piano.tabelle_assenti.includes("licei_questionario_risposte")) {
      const { error } = await client.from("licei_questionario_risposte").delete().not("id", "is", null);
      if (error) throw new Error(`licei_questionario_risposte: ${error.message}`);
    }
    // Le ore dell'ultimo rinvio del link a tutti, una per istituto, e
    // l'elenco delle scuole con la consegna tardiva, che e solo del 2026.
    // Prima delle adesioni: le chiavi si calcolano dai loro id.
    await cancella(
      "licei_config",
      "chiave",
      piano.adesioniConcluse.flatMap((id) => [chiaveRimandaTutti(id), chiaveCicloRimandaTutti(id)]),
    );
    await cancella("licei_config", "chiave", [CHIAVE_CONSEGNA_TARDIVA]);

    // 4. Le adesioni dell'edizione conclusa, per ultime: in cascata portano
    //    via iscrizioni, squadre, progetti, schede, docenti, inviti al
    //    questionario e accettazioni. Il filtro sull'edizione ripete quello
    //    sugli id: una riga della nuova edizione non puo passare.
    for (const blocco of blocchi(piano.adesioniConcluse)) {
      const { error } = await client
        .from("licei_adesioni")
        .delete()
        .eq("edizione", EDIZIONE_CONCLUSA)
        .in("id", blocco);
      if (error) throw new Error(`licei_adesioni: ${error.message}`);
    }

    // 5. Il registro: quando, e quanto. Solo numeri, perche `licei_config`
    //    e leggibile da chiunque.
    const esito: EsitoCancellazione = {
      ...piano.conteggi,
      account_cancellati: piano.account.da_cancellare,
      account_mantenuti: piano.account.mantenuti,
      mantenuti_per_motivo: piano.account.mantenuti_per_motivo,
    };
    await scriviConfig(
      client,
      {
        [CHIAVE_DATI_CANCELLATI]: new Date().toISOString(),
        [CHIAVE_ESITO_CANCELLAZIONE]: JSON.stringify(esito),
      },
      chiamante.id,
    );

    return NextResponse.json({ success: true, chiusura: await leggiChiusuraPercorso(client) });
  } catch (err) {
    console.error("Licei chiusura error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Operazione non riuscita." },
      { status: 500 },
    );
  }
}
