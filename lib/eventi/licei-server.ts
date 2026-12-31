/**
 * Helper lato server del modulo licei: lettura della configurazione e
 * cancello sulla raccolta delle adesioni.
 *
 * La configurazione vive a database e non in `content.ts` perche il bando
 * non fissa termini: l'art. 10 li rimanda al referente del consorzio dei
 * licei. Lo staff li inserisce dal pannello, senza un rilascio del sito.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { bandoAdminClient } from "@/lib/eventi/bando-server";
import {
  STATO_ADESIONI_DEFAULT,
  STATO_CONSEGNE_DEFAULT,
  STATO_ISCRIZIONI_DEFAULT,
  STATO_SQUADRE_DEFAULT,
  STATO_VALUTAZIONE_DEFAULT,
  adesioniAperte,
  consegneAperte,
  consegnaScaduta,
  SCADENZA_CONSEGNA_LABEL,
  SCADENZA_CONSEGNA_TARDIVA_LABEL,
  CHIAVE_CONSEGNA_TARDIVA,
  adesioniConsegnaTardiva,
  finestraTardivaAperta,
  iscrizioniAperte,
  squadreAperte,
  valutazioneAperta,
  type StatoAdesioni,
  type StatoConsegne,
  type StatoIscrizioni,
  type StatoSquadre,
  type StatoValutazione,
  CONFERMA_ADESIONI_DEFAULT,
  type ConfermaAdesioni,
  ACCETTAZIONE_ISTRUZIONI_DOCENTE_TESTO,
  DOCUMENTO_ISTRUZIONI_DOCENTE,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { ISTRUZIONI_DOCENTE, type SezioneDoc } from "@/app/eventi/vivere-piu-a-lungo/licei/documenti";
import type { EsitoAvviso, StatoAvviso } from "@/lib/eventi/licei-avvisi";
import {
  COOKIE_EDIZIONE,
  EDIZIONE_CONCLUSA,
  edizioneDi,
  edizionePiuRecente,
  edizioneValida,
} from "@/lib/eventi/licei-edizione";

export type LiceiConfig = {
  stato_adesioni: StatoAdesioni;
  scadenza_adesioni_label: string;
  avviso: string;
  stato_iscrizioni: StatoIscrizioni;
  scadenza_iscrizioni_label: string;
  stato_squadre: StatoSquadre;
  stato_consegne: StatoConsegne;
  scadenza_consegna_label: string;
  stato_valutazione: StatoValutazione;
  conferma_adesioni: ConfermaAdesioni;
};

const DEFAULT: LiceiConfig = {
  stato_adesioni: STATO_ADESIONI_DEFAULT,
  scadenza_adesioni_label: "",
  avviso: "",
  stato_iscrizioni: STATO_ISCRIZIONI_DEFAULT,
  scadenza_iscrizioni_label: "",
  stato_squadre: STATO_SQUADRE_DEFAULT,
  stato_consegne: STATO_CONSEGNE_DEFAULT,
  scadenza_consegna_label: "",
  stato_valutazione: STATO_VALUTAZIONE_DEFAULT,
  conferma_adesioni: CONFERMA_ADESIONI_DEFAULT,
};

const STATI_VALIDI = new Set<StatoAdesioni>([
  "termini_non_comunicati",
  "aperte",
  "chiuse",
]);

const STATI_ISCRIZIONI_VALIDI = new Set<StatoIscrizioni>(["chiuse", "aperte"]);
const STATI_APERTO_CHIUSO = new Set(["chiuse", "aperte"]);
const STATI_VALUTAZIONE_VALIDI = new Set(["chiusa", "aperta"]);

/**
 * Legge `licei_config`. La tabella e pubblicamente leggibile, quindi basta
 * il client dell'utente. Se la migrazione non e ancora stata applicata, o
 * qualcosa va storto, si torna ai valori di default: la pagina resta in
 * piedi e il modulo non promette scadenze inventate.
 */
export async function leggiConfigLicei(): Promise<LiceiConfig> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("licei_config").select("chiave, valore");
    if (error || !data) return DEFAULT;

    const mappa = new Map(data.map((r) => [r.chiave as string, (r.valore as string) ?? ""]));
    const stato = mappa.get("stato_adesioni") as StatoAdesioni | undefined;
    const statoIscr = mappa.get("stato_iscrizioni") as StatoIscrizioni | undefined;
    const statoSquadre = mappa.get("stato_squadre") as StatoSquadre | undefined;
    const statoConsegne = mappa.get("stato_consegne") as StatoConsegne | undefined;
    const statoValut = mappa.get("stato_valutazione") as StatoValutazione | undefined;

    return {
      stato_adesioni: stato && STATI_VALIDI.has(stato) ? stato : DEFAULT.stato_adesioni,
      scadenza_adesioni_label: mappa.get("scadenza_adesioni_label") ?? "",
      avviso: mappa.get("avviso") ?? "",
      stato_iscrizioni:
        statoIscr && STATI_ISCRIZIONI_VALIDI.has(statoIscr)
          ? statoIscr
          : DEFAULT.stato_iscrizioni,
      scadenza_iscrizioni_label: mappa.get("scadenza_iscrizioni_label") ?? "",
      stato_squadre:
        statoSquadre && STATI_APERTO_CHIUSO.has(statoSquadre)
          ? statoSquadre
          : DEFAULT.stato_squadre,
      stato_consegne:
        statoConsegne && STATI_APERTO_CHIUSO.has(statoConsegne)
          ? statoConsegne
          : DEFAULT.stato_consegne,
      scadenza_consegna_label: mappa.get("scadenza_consegna_label") ?? "",
      stato_valutazione:
        statoValut && STATI_VALUTAZIONE_VALIDI.has(statoValut)
          ? statoValut
          : DEFAULT.stato_valutazione,
      conferma_adesioni:
        mappa.get("conferma_adesioni") === "manuale" || mappa.get("conferma_adesioni") === "automatica"
          ? (mappa.get("conferma_adesioni") as ConfermaAdesioni)
          : DEFAULT.conferma_adesioni,
    };
  } catch {
    return DEFAULT;
  }
}

/** Client con service role, condiviso con il modulo bando. */
export const liceiAdminClient = bandoAdminClient;

/* ── Chiusura del percorso ────────────────────────────────────────────── */

/**
 * Le chiavi della chiusura vivono in `licei_config` e non in una tabella
 * nuova: la configurazione e gia chiave/valore, e le migrazioni in
 * produzione si applicano a mano. Con una colonna o una tabella dedicate,
 * un rilascio arrivato prima della migrazione avrebbe rotto le guardie di
 * tutti; cosi, se la chiave non c'e, il percorso risulta semplicemente
 * aperto.
 *
 * Non stanno in `CONFIG_CHIAVI` di proposito: la rotta generica della
 * configurazione accetta solo quelle, e una chiusura che si potesse
 * scrivere e cancellare da li salterebbe la conferma e il registro.
 */
export const CHIAVE_PERCORSO_CHIUSO = "percorso_chiuso_at";
export const CHIAVE_DATI_CANCELLATI = "dati_cancellati_at";
export const CHIAVE_ESITO_CANCELLAZIONE = "dati_cancellati_esito";

export const MESSAGGIO_PERCORSO_CHIUSO =
  "Il percorso si è concluso e l'accesso è stato disattivato.";

/**
 * Che cosa e stato cancellato, in soli numeri. `licei_config` e leggibile
 * da chiunque, quindi qui non finiscono mai email, nomi o id: solo i
 * conteggi che il pannello mostra dopo l'operazione.
 */
export type EsitoCancellazione = {
  adesioni: number;
  iscrizioni: number;
  squadre: number;
  progetti: number;
  valutazioni: number;
  commissari: number;
  /** Docenti del progetto. Assente negli esiti registrati prima di averli. */
  docenti?: number;
  riflessioni: number;
  /** Iscrizioni ai talk di studenti e docenti. Assente negli esiti registrati prima dei talk. */
  talk?: number;
  /** Questionario di fine percorso. Assenti negli esiti registrati prima del questionario. */
  questionario_inviti?: number;
  questionario_risposte?: number;
  account_cancellati: number;
  account_mantenuti: number;
  mantenuti_per_motivo: Record<string, number>;
};

export type ChiusuraPercorso = {
  chiusoAt: string | null;
  cancellatiAt: string | null;
  esito: EsitoCancellazione | null;
};

/**
 * Legge lo stato della chiusura. Accetta il client gia aperto dalla guardia
 * che la chiama, per non aprirne un secondo a ogni richiesta.
 *
 * Se la lettura fallisce si torna a "aperto": e la stessa scelta di
 * `leggiConfigLicei`, e qui e anche l'unica sensata, perche l'alternativa
 * sarebbe chiudere fuori tutti per un errore di rete.
 */
export async function leggiChiusuraPercorso(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  client?: SupabaseClient<any, "public", any> | null,
): Promise<ChiusuraPercorso> {
  const vuota: ChiusuraPercorso = { chiusoAt: null, cancellatiAt: null, esito: null };
  try {
    const db = client ?? (await createClient());
    const { data, error } = await db
      .from("licei_config")
      .select("chiave, valore")
      .in("chiave", [CHIAVE_PERCORSO_CHIUSO, CHIAVE_DATI_CANCELLATI, CHIAVE_ESITO_CANCELLAZIONE]);
    if (error || !data) return vuota;

    const mappa = new Map(data.map((r) => [r.chiave as string, ((r.valore as string) ?? "").trim()]));
    let esito: EsitoCancellazione | null = null;
    const grezzo = mappa.get(CHIAVE_ESITO_CANCELLAZIONE);
    if (grezzo) {
      try {
        esito = JSON.parse(grezzo) as EsitoCancellazione;
      } catch {
        esito = null;
      }
    }
    return {
      chiusoAt: mappa.get(CHIAVE_PERCORSO_CHIUSO) || null,
      cancellatiAt: mappa.get(CHIAVE_DATI_CANCELLATI) || null,
      esito,
    };
  } catch {
    return vuota;
  }
}

/**
 * Scorciatoia per le guardie: lo staff ha chiuso l'edizione conclusa?
 *
 * La chiusura riguarda solo EDIZIONE_CONCLUSA: spegne gli accessi di chi vi
 * ha partecipato e poi ne cancella i dati. La nuova edizione non la guarda.
 */
async function percorsoChiuso(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  client?: SupabaseClient<any, "public", any> | null,
): Promise<boolean> {
  const chiusura = await leggiChiusuraPercorso(client);
  return chiusura.chiusoAt !== null;
}

/**
 * Cancello sulla raccolta delle adesioni. Lo staff passa comunque, cosi il
 * flusso si puo provare end to end anche a raccolta chiusa.
 */
export async function verificaAdesioniAperte(
  staff: boolean,
): Promise<{ ok: true } | { ok: false; errore: string }> {
  if (staff) return { ok: true };
  // La chiusura dell'edizione conclusa non conta: le adesioni nuove vanno
  // sempre all'edizione in corso, che la cancellazione dei dati non tocca.
  const config = await leggiConfigLicei();
  if (!adesioniAperte(config.stato_adesioni)) {
    return {
      ok: false,
      errore: "La raccolta delle adesioni degli istituti è chiusa. Scrivi a info@bioergotech.org.",
    };
  }
  return { ok: true };
}

/**
 * Cancello sulle iscrizioni degli studenti. Come sopra, lo staff passa
 * comunque per poter provare il flusso a iscrizioni chiuse.
 */
export async function verificaIscrizioniAperte(
  staff: boolean,
): Promise<{ ok: true } | { ok: false; errore: string }> {
  if (staff) return { ok: true };
  // Come per le adesioni: un codice iscrive solo all'edizione in corso.
  const config = await leggiConfigLicei();
  if (!iscrizioniAperte(config.stato_iscrizioni)) {
    return {
      ok: false,
      errore:
        "Le iscrizioni al percorso non sono ancora aperte. Il tuo docente referente saprà dirti quando lo saranno.",
    };
  }
  return { ok: true };
}

/* ── Tabelle e colonne che possono mancare ───────────────────────────── */

/** La forma minima di un errore di PostgREST, quanto basta per leggerlo. */
export type ErroreDb = { code?: string | null; message?: string | null } | null | undefined;

/**
 * L'errore dice che in questo database manca una tabella o una colonna?
 *
 * Le migrazioni in produzione si applicano a mano, e di solito dopo il
 * rilascio del codice: per un po' il codice nuovo gira su uno schema
 * vecchio. In quella finestra una funzione nuova deve risultare "non ancora
 * disponibile", non rompere quelle che c'erano gia. Questo e l'unico punto
 * che decide se un errore e di quel tipo: un controllo ripetuto a mano in
 * ogni rotta finirebbe per divergere.
 *
 * `cosa` restringe il controllo. Chi aspetta una tabella non deve scambiare
 * per tabella assente una colonna scritta male, che e un errore vero e deve
 * fermare tutto; per questo la colonna si riconosce per prima, anche dal
 * messaggio, che per Postgres contiene a sua volta la parola "relation".
 */
export function erroreSchemaMancante(
  error: ErroreDb,
  cosa: "tabella" | "colonna" | "qualsiasi" = "qualsiasi",
): boolean {
  if (!error) return false;
  const codice = error.code ?? "";
  const testo = error.message ?? "";
  const colonna =
    codice === "42703" ||
    codice === "PGRST204" ||
    /column .* does not exist|could not find the .* column/i.test(testo);
  const tabella =
    !colonna &&
    (codice === "42P01" ||
      codice === "PGRST205" ||
      /relation .* does not exist|could not find the table/i.test(testo));
  if (cosa === "tabella") return tabella;
  if (cosa === "colonna") return colonna;
  return tabella || colonna;
}

/* ── Istruzioni per i docenti: versione e testo da accettare ──────────── */

/**
 * La versione delle istruzioni in vigore: la data di aggiornamento del
 * documento. Quando cambia, ogni docente le accetta di nuovo prima di
 * rivedere i dati degli studenti.
 */
export const VERSIONE_ISTRUZIONI_DOCENTE = ISTRUZIONI_DOCENTE.aggiornato;

/**
 * Il testo che il docente accetta, nella forma in cui si mostra e si
 * congela in `licei_accettazioni.testo`. Viene dal documento pubblico e non
 * da una copia: quello che il docente spunta e quello che chiunque puo
 * leggere nella pagina delle istruzioni.
 */
export type TestoIstruzioniDocente = {
  titolo: string;
  intro: string;
  sezioni: SezioneDoc[];
  /** Gli impegni, in elenco unico. */
  voci: string[];
  /** La frase della casella. */
  dichiarazione: string;
};

export function testoIstruzioniDocente(): TestoIstruzioniDocente {
  return {
    titolo: ISTRUZIONI_DOCENTE.titolo,
    intro: ISTRUZIONI_DOCENTE.intro,
    sezioni: ISTRUZIONI_DOCENTE.sezioni.map((s) => ({ ...s })),
    voci: ISTRUZIONI_DOCENTE.sezioni.flatMap((s) => s.ul ?? []),
    dichiarazione: ACCETTAZIONE_ISTRUZIONI_DOCENTE_TESTO,
  };
}

/* ── Guardia dei docenti: referente principale e docenti del progetto ── */

export const MESSAGGIO_NESSUNA_ADESIONE = "Nessuna adesione risulta associata a questo account.";
export const MESSAGGIO_PIU_ISTITUTI =
  "Questo account risulta collegato a più istituti nella stessa edizione. Scrivi a info@bioergotech.org e sistemiamo noi.";
export const MESSAGGIO_ADESIONE_RITIRATA =
  "L'adesione del vostro istituto è stata ritirata: l'accesso è disattivato. Per chiarimenti scrivi a info@bioergotech.org.";
export const MESSAGGIO_ISTRUZIONI_DA_ACCETTARE =
  "Prima di vedere i dati degli studenti accetta le istruzioni per i docenti.";
export const MESSAGGIO_SOLO_REFERENTE = "Questa funzione è riservata al docente referente.";
export const MESSAGGIO_ACCOUNT_STUDENTE =
  "Questo account risulta iscritto al percorso come studente, quindi non può avere anche l'accesso da docente. Scrivi a info@bioergotech.org e sistemiamo noi.";

const COLONNE_ADESIONE_DOCENTE =
  "id, codice, stato, edizione, istituto_denominazione, istituto_comune, istituto_provincia, referente_nome, referente_cognome";

/** L'edizione che il docente ha scelto nella console, o null. Fuori da una richiesta non c'e. */
async function edizioneScelta(): Promise<string | null> {
  try {
    const v = (await cookies()).get(COOKIE_EDIZIONE)?.value;
    return edizioneValida(v) ? v : null;
  } catch {
    return null;
  }
}

/** L'adesione vista da un docente: niente email, telefono o note dello staff. */
export type AdesioneDocente = {
  id: string;
  codice: string;
  stato: string;
  edizione: string;
  istituto_denominazione: string;
  istituto_comune: string;
  istituto_provincia: string;
  referente_nome: string;
  referente_cognome: string;
};

export type DocenteContext = {
  /** L'adesione dell'istituto del chiamante, e nessun'altra. */
  adesione: AdesioneDocente;
  /** Le edizioni in cui il chiamante ha un accesso, dalla piu recente. */
  edizioni: string[];
  userId: string;
  /**
   * `referente`: il docente referente principale, `licei_adesioni.user_id`.
   * `docente`: un docente del progetto indicato dal referente.
   */
  ruolo: "referente" | "docente";
  /** La riga in `licei_docenti`, solo per i docenti del progetto. */
  docenteId: string | null;
  /** Le classi che segue: un filtro preselezionato, mai un confine. */
  classi: string[];
  /** Ha accettato la versione in vigore delle istruzioni per i docenti? */
  istruzioniAccettate: boolean;
};

/** Il nome di prima, tenuto per chi lo importa ancora. */
export type ReferenteContext = DocenteContext;

/**
 * Autorizza un docente sul proprio istituto, e su nessun altro.
 *
 * I docenti sono di due tipi. Il referente principale e l'account di
 * `licei_adesioni.user_id`, come da sempre. I docenti del progetto sono
 * quelli che il referente indica, in `licei_docenti`, e vedono lo stesso
 * istituto con qualche funzione in meno.
 *
 * Non e la guardia dello staff e non deve diventarlo: un admin che apre
 * queste rotte non passa da qui, passa dal pannello staff.
 *
 * Un docente puo essere in piu edizioni: la sua scuola ha aderito nel 2026 e
 * ha aderito di nuovo. Le edizioni non si mescolano mai: la guardia ne sceglie
 * una, quella che il docente ha scelto nella console (`COOKIE_EDIZIONE`) o la
 * piu recente, e `ctx.adesione.id` e di quella. A edizione conclusa chiusa
 * dallo staff, quella non si apre piu.
 *
 * Opzioni:
 * - `operativo` (default true): respinge chi non ha ancora accettato la
 *   versione in vigore delle istruzioni. Tutte le rotte che mostrano o
 *   toccano dati di studenti lo lasciano attivo; lo spengono solo quelle
 *   che servono ad accettarle.
 * - `principale`: riserva la rotta al referente principale (gestione dei
 *   docenti, export).
 *
 * Legge il database a ogni richiesta, quindi una revoca o un ritiro hanno
 * effetto subito. Torna sempre un client con service role: l'ambito lo
 * impone questa funzione, e ogni query che la usa filtra per
 * `ctx.adesione.id`, perche RLS non lo farebbe.
 *
 * Prima che la migrazione 20261215000000 sia applicata, `licei_docenti` e
 * `licei_accettazioni` non esistono: allora nessuno risulta docente del
 * progetto e le istruzioni risultano accettate, cioe il comportamento di
 * prima.
 */
export async function requireDocente(
  opts: { principale?: boolean; operativo?: boolean } = {},
): Promise<
  | { error: null; status: 200; client: NonNullable<ReturnType<typeof liceiAdminClient>>; ctx: DocenteContext }
  | { error: string; status: number }
> {
  const principale = opts.principale === true;
  const operativo = opts.operativo !== false;

  const client = liceiAdminClient();
  if (!client) return { error: "Configurazione server mancante.", status: 500 };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Non autenticato.", status: 401 };

  // Cinque letture in parallelo, nessuna dipende dalle altre. I collegamenti
  // sono pochi per costruzione, uno per edizione. La quarta dice se l'account
  // e anche quello di uno studente iscritto, la quinta se lo staff ha chiuso
  // l'edizione conclusa.
  const [comeReferente, comeDocente, accettazioni, comeStudente, chiuso] = await Promise.all([
    client.from("licei_adesioni").select(COLONNE_ADESIONE_DOCENTE).eq("user_id", user.id).limit(20),
    client
      .from("licei_docenti")
      .select(`id, classi, stato, licei_adesioni!inner(${COLONNE_ADESIONE_DOCENTE})`)
      .eq("user_id", user.id)
      .in("stato", ["invitato", "attivo"])
      .limit(20),
    client
      .from("licei_accettazioni")
      .select("id")
      .eq("user_id", user.id)
      .eq("documento", DOCUMENTO_ISTRUZIONI_DOCENTE)
      .eq("versione", VERSIONE_ISTRUZIONI_DOCENTE)
      .limit(1),
    client.from("licei_iscrizioni").select("id").eq("user_id", user.id).limit(1),
    percorsoChiuso(client),
  ]);

  // Un errore vero non diventa "nessun accesso": risponderebbe a un docente
  // che non e referente di niente, e lo manderebbe a scriverci per nulla.
  const erroreVero = [
    comeReferente.error,
    comeStudente.error,
    erroreSchemaMancante(comeDocente.error, "tabella") ? null : comeDocente.error,
    erroreSchemaMancante(accettazioni.error, "tabella") ? null : accettazioni.error,
  ].find((e) => e);
  if (erroreVero) {
    console.error("Licei requireDocente: lettura fallita:", erroreVero.message);
    return { error: "Non è stato possibile verificare l'accesso. Riprova fra poco.", status: 500 };
  }

  // Un istituto, un ruolo. Se lo stesso account compare due volte per la
  // stessa scuola (referente e anche docente del progetto, dopo un cambio
  // di referente), vale il ruolo di referente.
  type Collegamento = Omit<DocenteContext, "userId" | "istruzioniAccettate" | "edizioni"> & {
    statoDocente: string | null;
  };
  const collegamenti = new Map<string, Collegamento>();
  for (const a of (comeReferente.data ?? []) as unknown as AdesioneDocente[]) {
    collegamenti.set(a.id, { adesione: a, ruolo: "referente", docenteId: null, classi: [], statoDocente: null });
  }
  const righeDocente = (comeDocente.error ? [] : (comeDocente.data ?? [])) as unknown as {
    id: string;
    classi: string[] | null;
    stato: string;
    licei_adesioni: AdesioneDocente | AdesioneDocente[] | null;
  }[];
  for (const d of righeDocente) {
    const a = Array.isArray(d.licei_adesioni) ? d.licei_adesioni[0] : d.licei_adesioni;
    if (!a || collegamenti.has(a.id)) continue;
    collegamenti.set(a.id, {
      adesione: a,
      ruolo: "docente",
      docenteId: d.id,
      classi: d.classi ?? [],
      statoDocente: d.stato,
    });
  }

  // Chiusura dell'edizione conclusa: l'informativa promette che l'accesso
  // termina a fine corso, e questo e il punto in cui la promessa si mantiene.
  // Chi ha solo quella, o a dati cancellati non ha piu niente, legge che il
  // percorso e concluso; chi e anche nella nuova entra li.
  const aperti = [...collegamenti.values()].filter((c) => !(chiuso && c.adesione.edizione === EDIZIONE_CONCLUSA));
  if (aperti.length === 0) {
    return { error: chiuso ? MESSAGGIO_PERCORSO_CHIUSO : MESSAGGIO_NESSUNA_ADESIONE, status: 403 };
  }

  // Un'adesione ritirata non toglie l'altra edizione: conta solo se non ce ne
  // sono di vive, e allora il messaggio piu sotto dice perche non si entra.
  const vivi = aperti.filter((c) => c.adesione.stato !== "ritirata");
  const candidati = vivi.length > 0 ? vivi : aperti;
  const edizioni = [...new Set(candidati.map((c) => c.adesione.edizione))].sort(edizionePiuRecente);
  const scelta = edizioni.length > 1 ? await edizioneScelta() : null;
  const edizione = scelta && edizioni.includes(scelta) ? scelta : edizioni[0];
  const nellEdizione = candidati.filter((c) => c.adesione.edizione === edizione);

  // Prima, con `maybeSingle`, un secondo istituto faceva fallire la query in
  // silenzio e il docente leggeva "nessuna adesione". Scegliere uno dei due
  // a caso sarebbe peggio: gli mostrerebbe gli studenti di una scuola che
  // magari non e piu la sua. Si ferma, e lo sistema lo staff. Due edizioni
  // della stessa scuola non sono due istituti, e sopra si e gia scelto.
  if (nellEdizione.length > 1) return { error: MESSAGGIO_PIU_ISTITUTI, status: 409 };

  const { statoDocente, ...collegamento } = nellEdizione[0];

  // Uno studente non deve mai avere la vista sui compagni. L'invito lo
  // controlla, ma non basta: uno studente puo iscriversi dopo, con l'email
  // che il referente aveva indicato per sbaglio, e l'iscrizione lega
  // l'account trovato per email. Qui si ferma comunque, a ogni richiesta.
  if (collegamento.ruolo === "docente" && (comeStudente.data ?? []).length > 0) {
    return { error: MESSAGGIO_ACCOUNT_STUDENTE, status: 403 };
  }

  // Adesione ritirata: i docenti perdono l'accesso subito. Gli studenti no,
  // perche hanno aderito da se e la loro guardia non guarda qui.
  if (collegamento.adesione.stato === "ritirata") {
    return { error: MESSAGGIO_ADESIONE_RITIRATA, status: 403 };
  }

  if (principale && collegamento.ruolo !== "referente") {
    return { error: MESSAGGIO_SOLO_REFERENTE, status: 403 };
  }

  // Tabella non ancora creata: le istruzioni contano come accettate, ed e il
  // comportamento di prima della migrazione. Un docente del progetto deve
  // anche essere 'attivo': chi era stato revocato e viene invitato di nuovo
  // torna 'invitato', e accetta di nuovo anche se la versione e la stessa.
  const istruzioniAccettate = accettazioni.error
    ? true
    : (accettazioni.data ?? []).length > 0 &&
      (collegamento.ruolo === "referente" || statoDocente === "attivo");

  if (operativo && !istruzioniAccettate) {
    return { error: MESSAGGIO_ISTRUZIONI_DA_ACCETTARE, status: 403 };
  }

  return {
    error: null,
    status: 200,
    client,
    ctx: { ...collegamento, edizioni, userId: user.id, istruzioniAccettate },
  };
}

/**
 * Il nome di prima, tenuto perche chi lo chiama continui a funzionare. Vale
 * come `requireDocente()`: referente e docenti del progetto, istruzioni
 * accettate. Le rotte nuove chiamano `requireDocente` e dicono che cosa
 * vogliono.
 */
export async function requireReferente() {
  return requireDocente();
}

/**
 * La consegna tardiva per la scuola di questo studente o docente.
 * `elencata`: l'adesione e fra quelle in licei_config (CHIAVE_CONSEGNA_TARDIVA),
 * senza guardare l'ora. Serve ai testi, che anche dopo il 10 dicembre devono
 * dire il suo termine e non il 25 novembre. `aperta`: elencata e la finestra
 * non e ancora chiusa. Serve ai cancelli. Un errore di lettura vale "no".
 *
 * Il client e sempre quello di servizio (requireStudente, requireDocente):
 * la chiave non e leggibile dal pubblico (migrazione 20261231800000).
 */
export async function consegnaTardivaDi(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  client: SupabaseClient<any, "public", any> | null,
  adesioneId: string | null | undefined,
): Promise<{ elencata: boolean; aperta: boolean }> {
  const no = { elencata: false, aperta: false };
  if (!client || !adesioneId) return no;
  try {
    const { data, error } = await client
      .from("licei_config")
      .select("valore")
      .eq("chiave", CHIAVE_CONSEGNA_TARDIVA)
      .maybeSingle();
    if (error || !data) return no;
    const elencata = adesioniConsegnaTardiva(data.valore as string | null).has(String(adesioneId).toLowerCase());
    return { elencata, aperta: elencata && finestraTardivaAperta() };
  } catch {
    return no;
  }
}

/** La finestra tardiva e aperta, adesso, per questa scuola? Per i cancelli. */
export async function consegnaTardivaPer(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  client: SupabaseClient<any, "public", any> | null,
  adesioneId: string | null | undefined,
): Promise<boolean> {
  if (!finestraTardivaAperta()) return false;
  return (await consegnaTardivaDi(client, adesioneId)).aperta;
}

/**
 * Cancello sulla formazione delle squadre. Come gli altri, lo staff passa
 * comunque per poter provare il flusso a fase chiusa; passa anche la scuola
 * con la consegna tardiva (`tardiva`). `licei`: dopo il termine del concorso
 * il messaggio dice "chiusa", non "non ancora aperta".
 */
export async function verificaSquadreAperte(
  staff: boolean,
  opzioni: { tardiva?: boolean; licei?: boolean } = {},
): Promise<{ ok: true } | { ok: false; errore: string }> {
  if (staff || opzioni.tardiva) return { ok: true };
  const config = await leggiConfigLicei();
  if (!squadreAperte(config.stato_squadre)) {
    return {
      ok: false,
      errore:
        opzioni.licei && consegnaScaduta()
          ? "La formazione delle squadre è chiusa."
          : "La formazione delle squadre non è ancora aperta. Te lo diciamo dentro il corso quando lo sarà.",
    };
  }
  return { ok: true };
}

/**
 * Cancello sulla consegna dei progetti. Passa anche la scuola con la consegna
 * tardiva finche la finestra e aperta (`tardiva`). Dopo, a quella scuola
 * (`elencata`) il messaggio dice il suo termine, senza la Commissione.
 */
export async function verificaConsegneAperte(
  staff: boolean,
  tardiva = false,
  elencata = false,
): Promise<{ ok: true } | { ok: false; errore: string }> {
  if (staff || tardiva) return { ok: true };
  const config = await leggiConfigLicei();
  if (!consegneAperte(config.stato_consegne)) {
    return {
      ok: false,
      errore: elencata
        ? `Le consegne sono chiuse: il termine era ${SCADENZA_CONSEGNA_TARDIVA_LABEL}.`
        : consegnaScaduta()
          ? `Le consegne sono chiuse: il termine era ${SCADENZA_CONSEGNA_LABEL}. I progetti ora passano alla valutazione.`
          : `Le consegne non sono ancora aperte. Il termine per consegnare sarà ${SCADENZA_CONSEGNA_LABEL}.`,
    };
  }
  return { ok: true };
}

/** Cancello sulle schede della Commissione. */
export async function verificaValutazioneAperta(
  staff: boolean,
): Promise<{ ok: true } | { ok: false; errore: string }> {
  if (staff) return { ok: true };
  const config = await leggiConfigLicei();
  if (!valutazioneAperta(config.stato_valutazione)) {
    return {
      ok: false,
      errore: "Le schede di valutazione non sono aperte in questo momento.",
    };
  }
  return { ok: true };
}

/* ── Guardia dello studente ───────────────────────────────────────────── */

export type StudenteContext = {
  iscrizione: {
    id: string;
    adesione_id: string;
    nome: string;
    cognome: string;
    classe: string;
    anno_corso: number;
    stato: string;
    squadra_id: string | null;
    squadra_ruolo: string | null;
  };
  istituto: string;
  /** L'edizione dell'adesione a cui e iscritto. */
  edizione: string;
  userId: string;
};

/**
 * Le iscrizioni di un account che contano, dall'edizione piu recente: quelle
 * dell'edizione conclusa escono quando lo staff la chiude. Le righe portano
 * l'embed `licei_adesioni(edizione)`; dentro un'edizione resta il loro ordine.
 */
export function iscrizioniAperteDalleEdizioni<T extends { licei_adesioni: unknown }>(righe: T[], chiuso: boolean): T[] {
  return righe
    .filter((r) => !(chiuso && edizioneDi(r.licei_adesioni) === EDIZIONE_CONCLUSA))
    .sort((a, b) => edizionePiuRecente(edizioneDi(a.licei_adesioni), edizioneDi(b.licei_adesioni)));
}

/**
 * Autorizza lo studente sulla propria iscrizione.
 *
 * Passa solo chi e stato CONFERMATO dal referente. Non e una formalita: il
 * codice dell'istituto gira in tutta la scuola, quindi senza questo filtro
 * chiunque lo conosca potrebbe creare squadre e consegnare progetti a nome
 * di un istituto che non lo ha mai visto. La conferma del referente e il
 * punto in cui una scuola dice "questo ragazzo e mio", e da li in poi tutto
 * il resto ci si appoggia.
 *
 * Torna un client con service role: l'ambito lo impone questa funzione, e
 * ogni query che la usa filtra per l'id dell'iscrizione o della sua squadra.
 *
 * `ancheInAttesa` fa passare anche chi e ancora in attesa di conferma, con
 * la stessa regola di `iscrizioneLiceiPerAvviso`: contano solo le iscrizioni
 * in attesa o confermate, e fra due vale quella confermata. Serve alle sole
 * scelte che riguardano i dati dello studente stesso (chi legge le sue
 * riflessioni), mai a squadre e progetti, che restano dei confermati.
 */
export async function requireStudente(opts: { ancheInAttesa?: boolean } = {}): Promise<
  | { error: null; status: 200; client: NonNullable<ReturnType<typeof liceiAdminClient>>; ctx: StudenteContext }
  | { error: string; status: number }
> {
  const ancheInAttesa = opts.ancheInAttesa === true;
  const client = liceiAdminClient();
  if (!client) return { error: "Configurazione server mancante.", status: 500 };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Non autenticato.", status: 401 };

  const [chiuso, { data }] = await Promise.all([
    percorsoChiuso(client),
    client
      .from("licei_iscrizioni")
      .select(
        "id, adesione_id, nome, cognome, classe, anno_corso, stato, squadra_id, squadra_ruolo, licei_adesioni(istituto_denominazione, edizione)",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: true }),
  ]);
  const righe = iscrizioniAperteDalleEdizioni(data ?? [], chiuso);

  // Chiusura dell'edizione conclusa: l'informativa promette che l'accesso
  // termina a fine corso, e questo e il punto in cui la promessa si mantiene.
  // Uno studente iscritto anche alla nuova edizione entra li.
  if (chiuso && righe.length === 0) return { error: MESSAGGIO_PERCORSO_CHIUSO, status: 403 };

  // Con `ancheInAttesa` un'iscrizione rifiutata o ritirata non conta: e
  // come non averla.
  const valide = ancheInAttesa
    ? righe.filter((r) => r.stato === "in_attesa" || r.stato === "confermata")
    : righe;

  if (valide.length === 0) {
    return {
      error: "Nessuna iscrizione al percorso risulta associata a questo account.",
      status: 403,
    };
  }

  // Chi e iscritto a due edizioni, o a due istituti: vale quella confermata,
  // l'unica di cui una scuola risponde, e fra due confermate la piu recente.
  const riga = valide.find((r) => r.stato === "confermata") ?? valide[0];

  if (riga.stato !== "confermata" && !ancheInAttesa) {
    return {
      error:
        "La tua iscrizione non è ancora stata confermata dal docente referente del tuo istituto. Appena lo fa, questa area si apre.",
      status: 403,
    };
  }

  const ades = riga.licei_adesioni as unknown as { istituto_denominazione?: string } | null;

  return {
    error: null,
    status: 200,
    client,
    ctx: {
      iscrizione: {
        id: riga.id,
        adesione_id: riga.adesione_id,
        nome: riga.nome,
        cognome: riga.cognome,
        classe: riga.classe,
        anno_corso: riga.anno_corso,
        stato: riga.stato,
        squadra_id: riga.squadra_id,
        squadra_ruolo: riga.squadra_ruolo,
      },
      istituto: ades?.istituto_denominazione ?? "",
      edizione: edizioneDi(riga.licei_adesioni),
      userId: user.id,
    },
  };
}

/* ── Guardia del commissario (art. 8) ─────────────────────────────────── */

export type CommissarioContext = {
  commissario: {
    id: string;
    nome: string;
    cognome: string;
    ruolo: string | null;
    diritto_voto: boolean;
  };
  userId: string;
};

/**
 * Autorizza un membro della Commissione, e non lo staff.
 *
 * Sono due elenchi di persone diversi e restano diversi: un admin che non e
 * in Commissione non vota, un commissario che non e admin non tocca la
 * configurazione del percorso. Confonderli significherebbe che chi apre e
 * chiude le fasi puo anche assegnare i punteggi.
 */
export async function requireCommissario(): Promise<
  | { error: null; status: 200; client: NonNullable<ReturnType<typeof liceiAdminClient>>; ctx: CommissarioContext }
  | { error: string; status: number }
> {
  const client = liceiAdminClient();
  if (!client) return { error: "Configurazione server mancante.", status: 500 };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Non autenticato.", status: 401 };

  // Chiusura del percorso: l'informativa promette che l'accesso termina a
  // fine corso, e questo e il punto in cui la promessa si mantiene.
  if (await percorsoChiuso(client)) return { error: MESSAGGIO_PERCORSO_CHIUSO, status: 403 };

  const { data: commissario } = await client
    .from("licei_commissari")
    .select("id, nome, cognome, ruolo, diritto_voto, attivo")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!commissario || !commissario.attivo) {
    return { error: "Questa area è riservata ai membri della Commissione.", status: 403 };
  }

  return {
    error: null,
    status: 200,
    client,
    ctx: {
      commissario: {
        id: commissario.id,
        nome: commissario.nome,
        cognome: commissario.cognome,
        ruolo: commissario.ruolo,
        diritto_voto: commissario.diritto_voto,
      },
      userId: user.id,
    },
  };
}

/**
 * Lo studente che legge questa pagina e un iscritto confermato al percorso
 * licei?
 *
 * Serve alle lezioni del corso, che a due punti attaccano un riquadro del
 * bando. La domanda si fa lato server e non nel browser per una ragione
 * precisa: il corso lo seguono anche persone che con il bando non c'entrano,
 * e una chiamata che a loro risponde 403 farebbe comparire e sparire un
 * riquadro d'errore su un bando che non li riguarda.
 *
 * Torna false, e non solleva, se qualcosa non e a posto: un problema del
 * modulo licei non deve impedire a nessuno di leggere una lezione.
 */
export async function studenteLiceiConfermato(): Promise<boolean> {
  try {
    const guard = await requireStudente();
    return guard.error === null;
  } catch {
    return false;
  }
}

/* ── Riflessioni condivise con i docenti dell'istituto ────────────────── */

/**
 * La colonna di `lesson_submissions` che segna una consegna salvata DOPO
 * che lo studente ha visto l'avviso "la leggono anche i docenti del tuo
 * istituto". Nulla vuol dire "solo staff". La scrive solo il server.
 */
export const COLONNA_RIFLESSIONI_CONDIVISE = "condivisa_referente_at";

/**
 * L'avviso una tantum agli studenti, via email, che da ora i docenti
 * leggono riflessioni e domande. Come le chiavi della chiusura, vive in
 * `licei_config` fuori da `CONFIG_CHIAVI`: la rotta generica della
 * configurazione non lo puo scrivere ne cancellare, quindi non si rimanda
 * per errore. L'esito sono soli numeri, perche la tabella e leggibile da
 * chiunque.
 */
export const CHIAVE_AVVISO_RIFLESSIONI = "avviso_riflessioni_inviato_at";
export const CHIAVE_ESITO_AVVISO_RIFLESSIONI = "avviso_riflessioni_esito";

export type EsitoAvvisoRiflessioni = EsitoAvviso;

/** Lo stato dell'avviso, come lo manda al pannello la rotta dello staff. */
export type StatoAvvisoRiflessioni = StatoAvviso & {
  /** `assente` prima della migrazione 20261215000000: il bottone resta spento. */
  colonna: "presente" | "assente" | "errore";
  /** Iscrizioni confermate e in attesa, prima di togliere le email doppie. */
  iscritti: number;
};

/**
 * L'avviso una tantum ai docenti, via email: le squadre vanno da 1 a 6
 * componenti, i problemi segnalati sono stati risolti, e se qualcosa non va
 * ce lo scrivono. Stesse regole dell'avviso sulle riflessioni
 * (`lib/eventi/licei-avvisi.ts`).
 */
export const CHIAVE_AVVISO_SQUADRE = "avviso_squadre_docenti_inviato_at";
export const CHIAVE_ESITO_AVVISO_SQUADRE = "avviso_squadre_docenti_esito";

/** Lo stato dell'avviso ai docenti, come lo manda al pannello la rotta dello staff. */
export type StatoAvvisoSquadre = StatoAvviso & {
  /** Docenti a cui partirebbe, un indirizzo per persona. Null: non letti. */
  docenti: number | null;
};

/**
 * Lo stato di un avviso sul talk (le chiavi stanno in `licei-avvisi.ts`,
 * `chiaveAvvisoTalk`), come lo manda al pannello la rotta dello staff. */
export type StatoAvvisoTalk = StatoAvviso & {
  /** A quanti partirebbe (docenti: un indirizzo per persona; studenti: le iscrizioni). Null: non letti. */
  destinatari: number | null;
  /** Il testo dell'email per il prossimo talk; null se non ce n'e uno in programma. */
  talk: { slug: string; oggetto: string; paragrafi: string[]; url: string } | null;
};

/**
 * Le notizie dal percorso agli studenti, una volta per edizione
 * (`EDIZIONE_NOTIZIE`): cambiando edizione cambiano le chiavi, e il bottone
 * torna disponibile.
 */
export const chiaveAvvisoNotizie = (edizione: string) => `avviso_notizie_${edizione}_inviato_at`;
export const chiaveEsitoAvvisoNotizie = (edizione: string) => `avviso_notizie_${edizione}_esito`;

/** Lo stato delle notizie agli studenti, come lo manda al pannello la rotta dello staff. */
export type StatoAvvisoNotizie = StatoAvviso & {
  /** Iscrizioni confermate e in attesa, prima di togliere le email doppie. */
  iscritti: number;
  /** Il prossimo talk che l'email annuncia, senza il link della riunione. Null: nessuno. */
  talk: { titolo: string; relatore: string; giorno: string; quando: string; luogo: string } | null;
};

/**
 * Il ringraziamento dopo l'evento agli studenti (chiavi e testo in
 * `lib/eventi/licei-ringraziamento.ts`), come lo manda al pannello la rotta
 * dello staff.
 */
export type StatoAvvisoRingraziamento = StatoAvviso & {
  /** Studenti con l'iscrizione confermata, un indirizzo per persona. Null: non letti. */
  destinatari: number | null;
  /** Quanti di loro ricevono la parte sui volontari. Null: non letti. */
  conVolontari: number | null;
};

/**
 * Le foto dell'evento a studenti e docenti (chiavi, testo e regole in
 * `lib/eventi/licei-foto.ts`), come lo manda al pannello la rotta dello
 * staff. Solo numeri: i link non si salvano. Null: non letti.
 */
export type StatoAvvisoFoto = StatoAvviso & {
  /** Studenti con l'iscrizione confermata, un indirizzo per persona. */
  studenti: number | null;
  /** Referenti e docenti del progetto, senza chi è già fra gli studenti. */
  docenti: number | null;
  /** Le email che partono: un indirizzo per persona, fra i due gruppi. */
  totale: number | null;
};

/** L'email con l'attestato di partecipazione ai docenti: a quanti parte. Null: non letti. */
export type StatoAvvisoAttestatoDocenti = StatoAvviso & {
  /** Un indirizzo per persona. */
  destinatari: number | null;
  /** Le persone con l'attestato, per ruolo. */
  referenti: number | null;
  docenti: number | null;
};

/**
 * La colonna `condivisa_referente_at` c'e in questo database?
 *
 * `assente` prima della migrazione 20261215000000, e anche quando manca
 * l'intera `lesson_submissions` (un ambiente nuovo): in tutti e due i casi
 * la funzione non e attiva. `errore` per qualsiasi altro problema, che chi
 * chiama non deve scambiare per "manca la migrazione".
 */
export async function statoColonnaRiflessioni(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  client: SupabaseClient<any, "public", any>,
): Promise<"presente" | "assente" | "errore"> {
  try {
    const { error } = await client
      .from("lesson_submissions")
      .select(COLONNA_RIFLESSIONI_CONDIVISE)
      .limit(1);
    if (!error) return "presente";
    if (erroreSchemaMancante(error)) return "assente";
    console.error("Licei riflessioni: controllo della colonna non riuscito:", error.message);
    return "errore";
  } catch (err) {
    console.error("Licei riflessioni: controllo della colonna non riuscito:", err);
    return "errore";
  }
}

/**
 * Lo studente che salva una consegna e iscritto al percorso licei, in
 * attesa o confermato, a percorso aperto? Allora quello che scrive nella
 * lezione lo leggono anche i docenti del suo istituto, e il box glielo
 * dice prima. Torna il nome dell'istituto, per l'avviso, e l'id della sua
 * adesione, per leggere la scelta sulle riflessioni di prima fatta per
 * quell'istituto. L'id resta al server: al browser va solo il nome.
 *
 * Anche chi e ancora in attesa: quando il referente lo conferma, i docenti
 * vedono quello che ha scritto dopo aver letto l'avviso, ne prima ne altro.
 *
 * Torna null, e non solleva, se qualcosa non e a posto, come
 * `studenteLiceiConfermato`: chi segue il corso senza il bando non deve
 * accorgersi di niente, e un errore qui vuol dire "solo staff", che e la
 * scelta prudente.
 */
export async function iscrizioneLiceiPerAvviso(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  client: SupabaseClient<any, "public", any>,
  userId: string,
): Promise<{ istituto: string; adesioneId: string } | null> {
  try {
    if (!userId) return null;
    // Prima l'iscrizione, poi la chiusura: chi segue il corso senza il
    // bando, cioe quasi tutti, si ferma alla prima lettura.
    const { data, error } = await client
      .from("licei_iscrizioni")
      .select("stato, adesione_id, licei_adesioni(istituto_denominazione, edizione)")
      .eq("user_id", userId)
      .in("stato", ["in_attesa", "confermata"])
      .order("created_at", { ascending: true })
      .limit(5);
    if (error || !data || data.length === 0) return null;
    // Come in `requireStudente`: a edizione conclusa chiusa le sue non
    // contano, e se le iscrizioni sono due vale quella confermata.
    const aperte = iscrizioniAperteDalleEdizioni(data, await percorsoChiuso(client));
    if (aperte.length === 0) return null;
    const riga = aperte.find((r) => r.stato === "confermata") ?? aperte[0];
    const a = riga.licei_adesioni as unknown as
      | { istituto_denominazione?: string | null }
      | { istituto_denominazione?: string | null }[]
      | null;
    const adesione = Array.isArray(a) ? a[0] : a;
    return { istituto: adesione?.istituto_denominazione ?? "", adesioneId: riga.adesione_id ?? "" };
  } catch {
    return null;
  }
}
