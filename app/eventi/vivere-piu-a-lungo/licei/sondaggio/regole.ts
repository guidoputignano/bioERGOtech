/**
 * Il sondaggio "Che cosa vorresti da noi?": le domande, le date, l'ordine
 * delle opzioni, la validazione e i totali. Le stesse regole per la pagina
 * (che controlla prima di inviare), per la rotta (che controlla di nuovo, e
 * decide), per il calendario e per il pannello staff.
 *
 * Nessuna dipendenza e nessun segreto: il modulo lo importa anche il
 * browser, e i test lo provano con `node --test` (tests/licei-sondaggio.test.mjs).
 *
 * A differenza del questionario di fine percorso, le risposte NON sono
 * anonime: sono legate all'iscrizione (nome, istituto, classe, squadra).
 * Per questo il pannello staff mostra solo i totali finche lo staff, dopo il
 * verbale del podio, non accende CHIAVE_NOMI_VISIBILI in licei_config: la
 * regola la impone la rotta dello staff, non la pagina.
 *
 * Gli id delle domande e i valori delle opzioni finiscono nel database: non
 * si rinominano. Una domanda nuova o tolta vuol dire una versione nuova
 * (VERSIONE_SONDAGGIO).
 */

export const VERSIONE_SONDAGGIO = 1;

/** La pagina del link personale. Uguale a `${LICEI_PATH}/sondaggio` (content.ts). */
export const SONDAGGIO_PATH = "/eventi/vivere-piu-a-lungo/licei/sondaggio";

/** La migrazione che crea la tabella. */
export const MIGRAZIONE_SONDAGGIO = "20261231900000_licei_sondaggio";

/* ── Date (ora di Roma: a dicembre UTC+1) ─────────────────────────────── */

/**
 * L'invito: da sabato 5 dicembre sera, con «Esegui ora» dal pannello;
 * altrimenti parte al giro delle 8 di domenica 6.
 */
export const SONDAGGIO_INVIO = "2026-12-05T21:00:00+01:00";
/** Fin quando il calendario ci riprova (o lo staff usa «Esegui ora»). */
export const SONDAGGIO_INVIO_FINO = "2026-12-08T23:59:59+01:00";
export const SONDAGGIO_INVIO_FINO_LABEL = "martedì 8 dicembre";
/** Il promemoria, solo a chi non ha risposto: mercoledì mattina. */
export const SONDAGGIO_PROMEMORIA = "2026-12-09T08:00:00+01:00";
/** Non oltre le 19: a un'ora dalla chiusura non serve più. */
export const SONDAGGIO_PROMEMORIA_FINO = "2026-12-09T19:00:00+01:00";
/** La chiusura, imposta dalla pagina e dalla rotta. */
export const SONDAGGIO_CHIUDE = "2026-12-09T20:00:00+01:00";
export const SONDAGGIO_CHIUDE_LABEL = "mercoledì 9 dicembre alle 20";

/** Fino alle 20:00 esatte, poi chiuso. */
export const sondaggioAperto = (adesso: number = Date.now()): boolean => adesso < Date.parse(SONDAGGIO_CHIUDE);

/**
 * La chiave in licei_config che mostra allo staff i nomi accanto alle
 * risposte. Finche non vale esattamente "true", la rotta dello staff
 * restituisce solo i totali. licei_config e leggibile da chiunque: la
 * chiave dice solo se i nomi sono visibili allo staff, nient'altro.
 */
export const CHIAVE_NOMI_VISIBILI = "sondaggio_nomi_visibili";
export const nomiVisibili = (valore: unknown): boolean => typeof valore === "string" && valore.trim() === "true";

/** I minuti che diciamo nelle email e sulla pagina. */
export const MINUTI_SONDAGGIO = 3;

/* ── Opzioni ──────────────────────────────────────────────────────────── */

export type Opzione = { valore: string; etichetta: string };

/** "Altro": sempre in fondo, con un campo di testo. */
export const ALTRO = "altro";
/** Solo nella domanda 6. */
export const NIENTE = "niente";
/** Nella domanda 7, da solo: esclude gli altri periodi. */
export const UGUALE = "uguale";

export const MAX_ALTRO = 200;
export const MAX_COMMENTI = 1000;
/** Domanda 4: al massimo due. */
export const MAX_ALTRE = 2;

export const CONTINUARE: readonly Opzione[] = [
  { valore: "si", etichetta: "Sì" },
  { valore: "forse", etichetta: "Forse" },
  { valore: "no", etichetta: "No" },
];

export const TEMPO: readonly Opzione[] = [
  { valore: "meno_1", etichetta: "Meno di un'ora a settimana" },
  { valore: "da_1_a_3", etichetta: "Da 1 a 3 ore a settimana" },
  { valore: "piu_3", etichetta: "Più di 3 ore a settimana" },
  { valore: "non_so", etichetta: "Non lo so ancora" },
];

export const OPPORTUNITA: readonly Opzione[] = [
  { valore: "visita", etichetta: "Visitare per un giorno un laboratorio di ricerca o un'azienda di biotecnologie" },
  { valore: "settimana_centro", etichetta: "Passare una settimana in un centro di ricerca" },
  { valore: "stage", etichetta: "Fare uno stage di qualche settimana in un laboratorio o in un'azienda, anche d'estate" },
  { valore: "mentor", etichetta: "Avere un mentor che segua il tuo progetto per qualche mese" },
  { valore: "investitori", etichetta: "Presentare il progetto a esperti o investitori" },
  { valore: "workshop", etichetta: "Seguire workshop avanzati su intelligenza artificiale o biotecnologie" },
  { valore: "orientamento", etichetta: "Ricevere orientamento per scegliere l'università" },
  { valore: "strumenti", etichetta: "Avere strumenti per continuare il progetto (materiali, hardware, servizi online)" },
  { valore: "visibilita", etichetta: "Far conoscere il progetto (sito, social, stampa)" },
  { valore: "tutor", etichetta: "Fare da tutor ai ragazzi della prossima edizione" },
  { valore: ALTRO, etichetta: "Altro" },
];

export const PREMI: readonly Opzione[] = [
  { valore: "new_york", etichetta: "Una settimana in un centro di ricerca a New York" },
  { valore: "europa", etichetta: "Una settimana in un centro di ricerca in Europa (per esempio a Zurigo)" },
  { valore: "golfo", etichetta: "Una settimana in un centro di ricerca in un Paese del Golfo (per esempio a Riyadh, in Arabia Saudita)" },
  { valore: "italia", etichetta: "Una settimana in un centro di ricerca in Italia" },
  { valore: "calcio", etichetta: "Tre giorni in un club di calcio di Serie A, tra stadio, laboratorio medico e analisi dei dati" },
  { valore: "stage_estivo", etichetta: "Uno stage estivo in un laboratorio o in un'azienda" },
  { valore: "mentor_investitori", etichetta: "Un mentor e l'occasione di presentare il progetto a esperti o investitori" },
  { valore: "strumenti", etichetta: "Strumenti e materiali per continuare il progetto" },
  { valore: ALTRO, etichetta: "Altro" },
];

export const OPZIONE_NIENTE: Opzione = { valore: NIENTE, etichetta: "Nient'altro mi interessa" };

export const PERIODI: readonly Opzione[] = [
  { valore: "gen_mar", etichetta: "Da gennaio a marzo" },
  { valore: "apr_mag", etichetta: "Aprile o maggio" },
  { valore: "giu", etichetta: "Giugno" },
  { valore: "lug_ago", etichetta: "Luglio o agosto" },
  { valore: UGUALE, etichetta: "Per me è uguale" },
];

/* ── Le domande ───────────────────────────────────────────────────────── */

export type IdSezione = "progetto" | "desideri" | "premio" | "ultima";

export const SEZIONI: readonly { id: IdSezione; titolo: string }[] = [
  { id: "progetto", titolo: "Il tuo progetto" },
  { id: "desideri", titolo: "Che cosa vorresti da noi" },
  { id: "premio", titolo: "Se vincessi un premio" },
  { id: "ultima", titolo: "Ultima cosa" },
];

export type IdDomanda =
  | "continuare"
  | "tempo"
  | "opportunita"
  | "altre"
  | "premio"
  | "premio_alternativa"
  | "periodi"
  | "commenti";

export type TipoDomanda = "una" | "piu" | "testo";

export type Domanda = {
  id: IdDomanda;
  sezione: IdSezione;
  tipo: TipoDomanda;
  testo: string;
  /** Sotto la domanda. */
  nota?: string;
  /** Domande "una" e "piu": la chiave del testo di "Altro", se l'elenco lo prevede. */
  altro?: string;
  /** Domande "piu": quante al massimo. */
  max?: number;
  /** Domande "testo": quanti caratteri al massimo. */
  maxCaratteri?: number;
};

export const DOMANDE: readonly Domanda[] = [
  {
    id: "continuare",
    sezione: "progetto",
    tipo: "una",
    testo: "Vorresti continuare a lavorare al tuo progetto dopo l'evento?",
  },
  {
    id: "tempo",
    sezione: "progetto",
    tipo: "una",
    testo: "Quanto tempo potresti dedicarci nei prossimi mesi, tra scuola e altri impegni?",
  },
  {
    id: "opportunita",
    sezione: "desideri",
    tipo: "una",
    testo: "Quale di queste opportunità ti interessa di più? Scegline una.",
    altro: "opportunita_altro",
  },
  {
    id: "altre",
    sezione: "desideri",
    tipo: "piu",
    testo: "Ce ne sono altre che ti interessano? Scegline al massimo 2.",
    altro: "altre_altro",
    max: MAX_ALTRE,
  },
  {
    id: "premio",
    sezione: "premio",
    tipo: "una",
    testo: "Se vincessi un premio, che cosa ti piacerebbe ricevere? Scegline uno.",
    nota:
      "Ci aiuta a capire quali premi proporre e se offrire alla squadra vincitrice anche altre possibilità oltre a New York. Il primo premio previsto dal bando resta valido e le risposte non hanno alcun effetto sulla valutazione dei progetti.",
    altro: "premio_altro",
  },
  {
    id: "premio_alternativa",
    sezione: "premio",
    tipo: "una",
    testo: "E se quello non fosse possibile, che cosa sceglieresti al suo posto?",
    altro: "premio_alternativa_altro",
  },
  {
    id: "periodi",
    sezione: "premio",
    tipo: "piu",
    testo: "Se il premio fosse un viaggio, in quale periodo ti sarebbe più facile partire? Puoi sceglierne più di uno.",
  },
  {
    id: "commenti",
    sezione: "ultima",
    tipo: "testo",
    testo: "C'è altro che vuoi dirci?",
    nota: "Non scrivere informazioni sulla salute, tue o di altre persone.",
    maxCaratteri: MAX_COMMENTI,
  },
];

export const domanda = (id: IdDomanda): Domanda => DOMANDE.find((d) => d.id === id)!;

/** Le domande della sezione "Il tuo progetto": solo per chi ha un progetto consegnato. */
export const DOMANDE_PROGETTO: readonly IdDomanda[] = ["continuare", "tempo"];

/** Le domande che vede uno studente: senza progetto consegnato, niente sezione "Il tuo progetto". */
export const domandeVisibili = (conProgetto: boolean): Domanda[] =>
  DOMANDE.filter((d) => conProgetto || !DOMANDE_PROGETTO.includes(d.id));

/** Le chiavi dei campi di testo di "Altro", con la domanda a cui appartengono. */
export const CAMPI_ALTRO: readonly { chiave: string; domanda: IdDomanda }[] = DOMANDE.filter((d) => d.altro).map((d) => ({
  chiave: d.altro!,
  domanda: d.id,
}));

/* ── Ordine casuale, stabile per studente ─────────────────────────────── */

/** FNV-1a a 32 bit: un numero da una stringa, uguale in browser e server. */
function hash32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** mulberry32: numeri pseudocasuali da un seme, sempre gli stessi per lo stesso seme. */
function generatore(seme: number): () => number {
  let a = seme >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Le opzioni in ordine casuale ma stabile: dipende dal seme (l'id
 * dell'invito) e dall'elenco, non dal momento. "Altro" resta in fondo.
 * Le domande 3 e 5 hanno ordini diversi fra loro; la 4 e la 6 seguono
 * l'ordine della 3 e della 5.
 */
export function ordineOpzioni(opzioni: readonly Opzione[], seme: string, elenco: string): Opzione[] {
  const mobili = opzioni.filter((o) => o.valore !== ALTRO);
  const fisse = opzioni.filter((o) => o.valore === ALTRO);
  const caso = generatore(hash32(`${elenco}:${seme}`));
  const out = [...mobili];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(caso() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return [...out, ...fisse];
}

/** Le risposte del modulo mentre si compila, e quelle salvate. */
export type Valori = Record<string, unknown>;

const testoDi = (v: unknown): string => (typeof v === "string" ? v : "");

/**
 * Le opzioni che una domanda mostra, nell'ordine dello studente.
 * La 4 e l'elenco della 3 senza l'opzione scelta nella 3; la 6 e l'elenco
 * della 5 senza l'opzione scelta nella 5, piu "Nient'altro mi interessa"
 * subito prima di "Altro", che resta in fondo.
 */
export function opzioniDomanda(id: IdDomanda, seme: string, valori: Valori = {}): Opzione[] {
  switch (id) {
    case "continuare":
      return [...CONTINUARE];
    case "tempo":
      return [...TEMPO];
    case "opportunita":
      return ordineOpzioni(OPPORTUNITA, seme, "opportunita");
    case "altre": {
      const prima = testoDi(valori.opportunita);
      return ordineOpzioni(OPPORTUNITA, seme, "opportunita").filter((o) => o.valore !== prima);
    }
    case "premio":
      return ordineOpzioni(PREMI, seme, "premio");
    case "premio_alternativa": {
      const prima = testoDi(valori.premio);
      const lista = ordineOpzioni(PREMI, seme, "premio").filter((o) => o.valore !== prima);
      return [...lista.filter((o) => o.valore !== ALTRO), OPZIONE_NIENTE, ...lista.filter((o) => o.valore === ALTRO)];
    }
    case "periodi":
      return [...PERIODI];
    default:
      return [];
  }
}

/** Tutti i valori possibili di una domanda, senza filtri: per la validazione e i totali. */
export function valoriPossibili(id: IdDomanda): Opzione[] {
  switch (id) {
    case "continuare":
      return [...CONTINUARE];
    case "tempo":
      return [...TEMPO];
    case "opportunita":
    case "altre":
      return [...OPPORTUNITA];
    case "premio":
      return [...PREMI];
    case "premio_alternativa":
      return [...PREMI.filter((o) => o.valore !== ALTRO), OPZIONE_NIENTE, ...PREMI.filter((o) => o.valore === ALTRO)];
    case "periodi":
      return [...PERIODI];
    default:
      return [];
  }
}

/** L'etichetta di un valore, per il pannello e il CSV. */
export const etichetta = (id: IdDomanda, valore: string): string =>
  valoriPossibili(id).find((o) => o.valore === valore)?.etichetta ?? valore;

/**
 * Domanda 4: le opzioni che si possono ancora spuntare. Con due gia
 * scelte, solo quelle scelte (per toglierle).
 */
export const altreSceglibili = (scelte: readonly string[], valore: string): boolean =>
  scelte.includes(valore) || scelte.length < MAX_ALTRE;

/**
 * Domanda 7: "Per me è uguale" sta da solo. Sceglierlo toglie gli altri
 * periodi; scegliere un periodo toglie "Per me è uguale".
 */
export function cambiaPeriodi(scelte: readonly string[], valore: string): string[] {
  if (scelte.includes(valore)) return scelte.filter((v) => v !== valore);
  if (valore === UGUALE) return [UGUALE];
  return [...scelte.filter((v) => v !== UGUALE), valore];
}

/**
 * Dopo un cambio nella 3 o nella 5: la 4 e la 6 perdono l'opzione appena
 * scelta sopra (non si sceglie due volte la stessa cosa), e con lei il testo
 * di "Altro" se era quella.
 */
export function riallinea(valori: Valori): Valori {
  const out: Valori = { ...valori };
  const prima = testoDi(out.opportunita);
  if (Array.isArray(out.altre) && prima) {
    const altre = (out.altre as unknown[]).filter((v) => v !== prima);
    out.altre = altre;
    if (!altre.includes(ALTRO)) delete out.altre_altro;
  }
  const premio = testoDi(out.premio);
  if (premio && out.premio_alternativa === premio) {
    delete out.premio_alternativa;
    delete out.premio_alternativa_altro;
  }
  return out;
}

/* ── Validazione ──────────────────────────────────────────────────────── */

/** Le risposte salvate: valori delle opzioni, elenchi di valori e testi. */
export type Risposte = Partial<Record<string, string | string[]>>;

export type EsitoValidazione = { ok: true; risposte: Risposte } | { ok: false; errori: Record<string, string> };

/** La chiave dell'errore che non riguarda una domanda sola. */
export const ERRORE_VUOTO = "_vuoto";

/** Toglie i caratteri di controllo (tranne a capo e tab) e gli spazi in più. */
export function pulisciTesto(v: string): string {
  return v
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const vuoto = (v: unknown) => v === undefined || v === null || (typeof v === "string" && v.trim() === "") || (Array.isArray(v) && v.length === 0);

/**
 * Le risposte, controllate domanda per domanda. Tutte facoltative, ma non
 * si invia un sondaggio vuoto. Le chiavi che non sono domande si ignorano;
 * la sezione "Il tuo progetto" senza progetto consegnato non si salva
 * anche se arriva, e il testo di "Altro" si salva solo con "Altro" scelto.
 */
export function validaSondaggio(input: unknown, opzioni: { conProgetto: boolean }): EsitoValidazione {
  const valori: Valori = input && typeof input === "object" && !Array.isArray(input) ? (input as Valori) : {};
  const risposte: Risposte = {};
  const errori: Record<string, string> = {};

  for (const d of domandeVisibili(opzioni.conProgetto)) {
    const grezzo = valori[d.id];
    if (vuoto(grezzo)) continue;

    if (d.tipo === "testo") {
      if (typeof grezzo !== "string") {
        errori[d.id] = "Risposta non valida.";
        continue;
      }
      const testo = pulisciTesto(grezzo);
      const max = d.maxCaratteri ?? MAX_COMMENTI;
      if (testo.length > max) errori[d.id] = `Al massimo ${max} caratteri.`;
      else if (testo) risposte[d.id] = testo;
      continue;
    }

    const ammessi = new Set(valoriPossibili(d.id).map((o) => o.valore));

    if (d.tipo === "una") {
      if (typeof grezzo !== "string" || !ammessi.has(grezzo)) {
        errori[d.id] = "Scegli una delle risposte.";
        continue;
      }
      if (d.id === "premio_alternativa" && grezzo === valori.premio) {
        errori[d.id] = "Scegli qualcosa di diverso dalla risposta precedente.";
        continue;
      }
      risposte[d.id] = grezzo;
    } else {
      if (!Array.isArray(grezzo) || grezzo.some((v) => typeof v !== "string" || !ammessi.has(v))) {
        errori[d.id] = "Scegli fra le risposte proposte.";
        continue;
      }
      const scelte = [...new Set(grezzo as string[])];
      if (d.max && scelte.length > d.max) {
        errori[d.id] = `Scegline al massimo ${d.max}.`;
        continue;
      }
      if (d.id === "altre" && typeof valori.opportunita === "string" && scelte.includes(valori.opportunita)) {
        errori[d.id] = "Hai già scelto questa opportunità nella domanda precedente.";
        continue;
      }
      if (d.id === "periodi" && scelte.includes(UGUALE) && scelte.length > 1) {
        errori[d.id] = "«Per me è uguale» non va insieme agli altri periodi.";
        continue;
      }
      // Nell'ordine dell'elenco, non in quello dei clic.
      risposte[d.id] = valoriPossibili(d.id).map((o) => o.valore).filter((v) => scelte.includes(v));
    }

    // Il testo di "Altro", solo se "Altro" e scelto.
    if (d.altro) {
      const scelto = risposte[d.id];
      const conAltro = Array.isArray(scelto) ? scelto.includes(ALTRO) : scelto === ALTRO;
      const t = valori[d.altro];
      if (conAltro && !vuoto(t)) {
        if (typeof t !== "string") {
          errori[d.id] = "Risposta non valida.";
          continue;
        }
        const testo = pulisciTesto(t);
        if (testo.length > MAX_ALTRO) errori[d.id] = `Al massimo ${MAX_ALTRO} caratteri nel campo «Altro».`;
        else if (testo) risposte[d.altro] = testo;
      }
    }
  }

  if (Object.keys(errori).length > 0) return { ok: false, errori };
  if (Object.keys(risposte).length === 0) {
    return { ok: false, errori: { [ERRORE_VUOTO]: "Rispondi ad almeno una domanda prima di inviare." } };
  }
  return { ok: true, risposte };
}

/* ── Totali ───────────────────────────────────────────────────────────── */

export type Conteggio = { valore: string; etichetta: string; n: number };

export type TotaleDomanda = {
  id: IdDomanda;
  testo: string;
  tipo: TipoDomanda;
  /** Quanti hanno risposto a questa domanda. */
  n: number;
  /** Su quanti potevano vederla (la sezione "Il tuo progetto" solo chi ha un progetto). */
  potevano: number;
  /** Domande a scelta: una voce per valore possibile, anche a zero. */
  conteggi?: Conteggio[];
  /** Quanti hanno scritto qualcosa in "Altro" (mai il testo). */
  altro_scritti?: number;
};

export type RigaTotali = { risposte: Risposte | Record<string, unknown> | null; con_progetto: boolean | null };

/**
 * I totali per domanda: solo conteggi, mai i testi. E tutto quello che il
 * pannello vede prima del podio.
 */
export function totaliSondaggio(righe: readonly RigaTotali[]): { risposte: number; con_progetto: number; domande: TotaleDomanda[] } {
  const valide = righe.filter((r) => r.risposte && typeof r.risposte === "object" && !Array.isArray(r.risposte));
  const conProgetto = valide.filter((r) => r.con_progetto === true).length;
  const domande = DOMANDE.map((d): TotaleDomanda => {
    const potevano = DOMANDE_PROGETTO.includes(d.id) ? conProgetto : valide.length;
    const valori = valide.map((r) => (r.risposte as Record<string, unknown>)[d.id]);
    const base = { id: d.id, testo: d.testo, tipo: d.tipo, potevano };
    if (d.tipo === "testo") {
      return { ...base, n: valori.filter((v) => typeof v === "string" && v.trim() !== "").length };
    }
    const possibili = valoriPossibili(d.id);
    const elenchi = valori.map((v) => (Array.isArray(v) ? v.filter((x) => typeof x === "string") : typeof v === "string" ? [v] : []));
    const conteggi = possibili.map((o) => ({ valore: o.valore, etichetta: o.etichetta, n: elenchi.filter((e) => e.includes(o.valore)).length }));
    const altro_scritti = d.altro
      ? valide.filter((r) => {
          const t = (r.risposte as Record<string, unknown>)[d.altro!];
          return typeof t === "string" && t.trim() !== "";
        }).length
      : undefined;
    return { ...base, n: elenchi.filter((e) => e.length > 0).length, conteggi, ...(d.altro ? { altro_scritti } : {}) };
  });
  return { risposte: valide.length, con_progetto: conProgetto, domande };
}

/* ── Dopo il podio: per squadra ───────────────────────────────────────── */

export type RigaSquadra = {
  squadra_id: string | null;
  squadra: string | null;
  istituto: string | null;
  risposte: Risposte | Record<string, unknown> | null;
};

export type TotaleSquadra = {
  chiave: string;
  squadra: string;
  istituto: string;
  risposte: number;
  /** Domanda 1: quanti sì, forse, no. */
  continuare: Record<string, number>;
  /** Domande 3 e 4 insieme: le opportunità più scelte, dalla più scelta. */
  opportunita: Conteggio[];
  /** Domanda 5: i premi più scelti. */
  premi: Conteggio[];
};

const SENZA_SQUADRA = "_senza_squadra";

const contaValori = (id: IdDomanda, elenchi: string[][]): Conteggio[] =>
  valoriPossibili(id)
    .map((o) => ({ valore: o.valore, etichetta: o.etichetta, n: elenchi.filter((e) => e.includes(o.valore)).length }))
    .filter((c) => c.n > 0)
    .sort((a, b) => b.n - a.n);

/**
 * Le risposte raggruppate per squadra, per il pannello dopo il podio. Chi
 * non e in una squadra finisce in un gruppo a parte. Solo valori chiusi:
 * i testi restano nella tabella per studente.
 */
export function perSquadra(righe: readonly RigaSquadra[]): TotaleSquadra[] {
  const gruppi = new Map<string, RigaSquadra[]>();
  for (const r of righe) {
    if (!r.risposte || typeof r.risposte !== "object") continue;
    const k = r.squadra_id || SENZA_SQUADRA;
    gruppi.set(k, [...(gruppi.get(k) ?? []), r]);
  }
  const out: TotaleSquadra[] = [];
  for (const [chiave, rr] of gruppi) {
    const ris = rr.map((r) => r.risposte as Record<string, unknown>);
    const continuare: Record<string, number> = {};
    for (const o of CONTINUARE) continuare[o.valore] = ris.filter((x) => x.continuare === o.valore).length;
    const opp = ris.map((x) => [
      ...(typeof x.opportunita === "string" ? [x.opportunita] : []),
      ...(Array.isArray(x.altre) ? x.altre.filter((v): v is string => typeof v === "string") : []),
    ]);
    const premi = ris.map((x) => (typeof x.premio === "string" ? [x.premio] : []));
    out.push({
      chiave,
      squadra: chiave === SENZA_SQUADRA ? "Senza squadra" : rr[0].squadra || "Squadra senza nome",
      istituto: chiave === SENZA_SQUADRA ? "" : rr[0].istituto || "",
      risposte: rr.length,
      continuare,
      opportunita: contaValori("opportunita", opp),
      premi: contaValori("premio", premi),
    });
  }
  return out.sort(
    (a, b) =>
      Number(a.chiave === SENZA_SQUADRA) - Number(b.chiave === SENZA_SQUADRA) ||
      a.istituto.localeCompare(b.istituto, "it") ||
      a.squadra.localeCompare(b.squadra, "it"),
  );
}

/** Una risposta in parole, per la tabella per studente e il CSV. */
export function rispostaInParole(d: Domanda, risposte: Record<string, unknown> | null): string {
  if (!risposte) return "";
  const v = risposte[d.id];
  const altro = d.altro && typeof risposte[d.altro] === "string" ? String(risposte[d.altro]) : "";
  const conAltro = (val: string) => (val === ALTRO && altro ? `Altro: ${altro}` : etichetta(d.id, val));
  if (d.tipo === "testo") return typeof v === "string" ? v : "";
  if (Array.isArray(v)) return v.filter((x): x is string => typeof x === "string").map(conAltro).join("; ");
  return typeof v === "string" ? conAltro(v) : "";
}
