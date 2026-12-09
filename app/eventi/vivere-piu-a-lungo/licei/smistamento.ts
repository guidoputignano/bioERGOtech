/**
 * Smistamento dei progetti alla Commissione e calendario automatico, dal
 * 25 novembre all'annuncio dei finalisti.
 *
 * Con circa 80 progetti e 8 giudici non si puo chiedere a tutti di leggere
 * tutto: ogni progetto va a `GIUDICI_PER_PROGETTO` giudici, scelti per tema
 * e con carichi uguali, e ogni giudice vede solo i suoi. Le date e i testi
 * stanno qui perche li leggono il server (il cron e le email), l'area dei
 * giudici, il modulo degli studenti e il pannello dello staff: chi guarda
 * il pannello legge le stesse date che partono nelle email.
 *
 * Nessun segreto: il file si puo importare dai componenti client.
 */

import { LICEI, SCADENZA_CONSEGNA, SCADENZA_CONSEGNA_LABEL } from "./content";
import {
  QUESTIONARIO_CHIUDE_LABEL,
  QUESTIONARIO_INVIO,
  QUESTIONARIO_INVIO_FINO,
  QUESTIONARIO_PROMEMORIA,
  QUESTIONARIO_PROMEMORIA_FINO,
  QUESTIONARIO_RIAPERTURA,
  QUESTIONARIO_RIAPERTURA_FINO,
  MIGRAZIONE_SALVATAGGIO,
} from "./questionario/domande";
import { ATTESTATO_DAL, ORE_ATTESTATO } from "./attestato/regole";
import {
  MIGRAZIONE_SONDAGGIO,
  SONDAGGIO_CHIUDE_LABEL,
  SONDAGGIO_INVIO,
  SONDAGGIO_INVIO_FINO,
  SONDAGGIO_PROMEMORIA,
  SONDAGGIO_PROMEMORIA_FINO,
} from "./sondaggio/regole";

/* ── Temi ─────────────────────────────────────────────────────────────── */

/**
 * I temi fra cui le squadre scelgono alla consegna, e i giudici le loro
 * competenze. Un elenco chiuso e uguale per tutti: con il testo libero
 * "IA" e "intelligenza artificiale" non si abbinerebbero. I valori sono
 * anche il vincolo a database (migrazione 20261231100000): cambiarli vuol
 * dire cambiare anche quello.
 */
export const TEMI_PROGETTO = [
  { value: "diagnosi", label: "Diagnosi e prevenzione" },
  { value: "terapie", label: "Farmaci e terapie" },
  { value: "alimentazione", label: "Alimentazione e nutrizione" },
  { value: "ambiente", label: "Acqua, aria e suolo" },
  { value: "energia", label: "Energia e clima" },
  { value: "agricoltura", label: "Agricoltura e biomasse" },
  { value: "dati_ia", label: "Dati e intelligenza artificiale" },
  { value: "dispositivi", label: "App, sensori e dispositivi" },
] as const;

export type TemaProgetto = (typeof TEMI_PROGETTO)[number]["value"];

export const TEMI_VALIDI: ReadonlySet<string> = new Set(TEMI_PROGETTO.map((t) => t.value));

/** Quanti temi una squadra puo scegliere: uno o due. */
export const TEMI_MIN = 1;
export const TEMI_MAX = 2;

export const temaLabel = (v: string): string => TEMI_PROGETTO.find((t) => t.value === v)?.label ?? v;

/** Solo i temi validi, senza doppioni, nell'ordine dell'elenco. */
export const temiPuliti = (v: unknown): string[] =>
  Array.isArray(v) ? TEMI_PROGETTO.map((t) => t.value).filter((t) => v.includes(t)) : [];

/* ── Regole dello smistamento ─────────────────────────────────────────── */

/**
 * Giudici per progetto, e mai di piu: ogni progetto e letto al massimo due
 * volte. Il secondo parere evita che un progetto dipenda da un giudice
 * solo; i progetti vicini al 10° posto li rivede comunque la Commissione
 * prima dell'annuncio.
 */
export const GIUDICI_PER_PROGETTO = 2;

/**
 * Il tetto per giudice: 12 progetti, circa due ore, il tempo che ai giudici
 * chiediamo. Con 80 progetti servono 14 giudici per le due letture (giudici
 * e mentor dell'art. 8): con meno, lo smistamento da prima una lettura a
 * tutti i progetti e poi la seconda fin dove arriva il tetto, e il pannello
 * dice quanti progetti restano con una lettura sola. Chi preme "me ne dia
 * altri" lo supera per sua scelta; la riserva interna non ha tetto.
 */
export const PROGETTI_MAX_PER_GIUDICE = 12;

/** Lo stesso numero in lettere, per i testi: "letto da due giudici". */
export const GIUDICI_PER_PROGETTO_LETTERE = ({ 1: "un", 2: "due", 3: "tre", 4: "quattro" } as Record<number, string>)[GIUDICI_PER_PROGETTO] ?? String(GIUDICI_PER_PROGETTO);

/** Le schede chiuse che servono a un progetto per una media affidabile. */
export const SCHEDE_MINIME = 2;

/**
 * "Ho tempo, me ne dia altri": il giudice sceglie quanti progetti in piu al
 * massimo (il numero e un totale, non si somma a ogni clic). Li riceve fra
 * quelli che hanno ancora bisogno di una lettura: oggi, quelli dei giudici
 * che non hanno ancora iniziato, che il 2 dicembre passerebbero alla
 * riserva. Mai una terza lettura (GIUDICI_PER_PROGETTO).
 */
export const SCELTE_ALTRI = [5, 10, 15, 20] as const;
export type SceltaAltri = (typeof SCELTE_ALTRI)[number];
export const sceltaAltri = (v: unknown): SceltaAltri | null => {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return SCELTE_ALTRI.find((x) => x === n) ?? null;
};
/** Fin quando si chiedono altri progetti: resta mezza giornata per chiuderli. */
export const ALTRI_FINO = "2026-12-03T12:00:00+01:00";
export const ALTRI_FINO_LABEL = "giovedì 3 dicembre, ore 12";
/** Fin quando parte l'email con l'offerta a chi ha finito: dopo la ridistribuzione non serve. */
export const OFFERTA_ALTRI_FINO = "2026-12-02T23:59:59+01:00";
export const altriAperti = (adesso: number = Date.now()): boolean => adesso <= Date.parse(ALTRI_FINO);

/** Per chiederne altri, al giudice non devono restare piu di tanti progetti aperti. */
export const APERTI_PER_CHIEDERE_ALTRI = 2;

/**
 * Il tempo per progetto, nelle email e nell'area: le sei risposte stanno in
 * circa 900 parole, piu la scheda. Aiuta a bloccare l'agenda.
 */
export const MINUTI_PER_PROGETTO = 10;

/** "50 minuti", "un'ora e 40 minuti", "due ore". */
export function durata(minuti: number): string {
  const ore = Math.floor(minuti / 60);
  const resto = minuti % 60;
  const h = ore === 0 ? "" : ore === 1 ? "un'ora" : ore === 2 ? "due ore" : `${ore} ore`;
  if (!h) return `${resto} minuti`;
  return resto ? `${h} e ${resto} minuti` : h;
}

/* ── Date ─────────────────────────────────────────────────────────────── */

/** Il termine per i giudici: tutte le schede assegnate chiuse. */
export const SCADENZA_GIUDICI = "2026-12-03T23:59:59+01:00";
export const SCADENZA_GIUDICI_LABEL = "giovedì 3 dicembre 2026, ore 23:59";
export const SCADENZA_GIUDICI_BREVE = "giovedì 3 dicembre";

/** Il giorno in cui si annunciano i finalisti. L'annuncio resta allo staff. */
export const ANNUNCIO_FINALISTI_LABEL = "venerdì 4 dicembre 2026";

/**
 * Da quando studenti e docenti possono sapere chi e finalista. Prima, le
 * rotte delle loro aree tolgono finalista, posizione e iscrizione d'ufficio
 * all'evento dal progetto e dall'attestato: lo staff sceglie e spunta con
 * calma, e nessuno lo scopre da un badge o da una risposta del sito. I
 * ragazzi lo scoprono il 10 dicembre con l'email della sorpresa delle 8:35,
 * che si può mandare dalle 8:30 (lib/eventi/licei-annunci.ts): il sito lo
 * mostra dalla stessa ora, non prima. Deve restare uguale a
 * ANNUNCIO.finalistiDalle (lo controlla tests/licei-annunci.test.mjs).
 */
export const FINALISTI_VISIBILI_DAL = "2026-12-10T08:30:00+01:00";
export const finalistiVisibili = (adesso: number = Date.now()): boolean => adesso >= Date.parse(FINALISTI_VISIBILI_DAL);

/** La riserva interna, il 4 dicembre, chiude le schede entro quest'ora. */
export const SCADENZA_RISERVA_LABEL = "venerdì 4 dicembre, ore 18:00";

/**
 * Fino a quando un mentor puo entrare in Commissione dal pulsante
 * dell'email. Dopo lo smistamento del 26 riceve subito le seconde letture
 * che mancano; dopo il 30 non avrebbe piu il tempo per farle.
 */
export const ADESIONI_MENTOR_FINO = "2026-11-30T23:59:59+01:00";

/** La pagina in cui il mentor conferma la disponibilita. */
export const DIVENTA_GIUDICE_SLUG = "diventa-giudice";

/** La guida per la Commissione, nell'area dei giudici: la linkano l'area e le email. */
export const GUIDA_COMMISSIONE_SLUG = "guida";

/**
 * Il video tutorial per i giudici (2 minuti e 17 secondi, senza audio, con
 * le didascalie): la candidatura dal link di invito, come si entra, i temi,
 * come si compila e si chiude una scheda. Sta nella guida, all'ancora `#video`. Registrato sul sito con
 * dati di esempio; se l'area cambia molto, va rifatto.
 */
export const VIDEO_GIUDICI = "/assets/video/commissione/tutorial-giudici.mp4";
export const VIDEO_GIUDICI_POSTER = "/assets/video/commissione/tutorial-giudici.jpg";
/** La guida, aperta sul video. */
export const VIDEO_GIUDICI_ANCORA = `${GUIDA_COMMISSIONE_SLUG}#video`;

/** Il termine e passato? */
export const scadenzaGiudiciPassata = (adesso: number = Date.now()): boolean =>
  adesso > Date.parse(SCADENZA_GIUDICI);

/* ── Il calendario automatico ─────────────────────────────────────────── */

/**
 * I passi che il cron giornaliero (`/api/cron/licei-commissione`, ogni
 * mattina alle 8 ora italiana) esegue da solo, una volta ciascuno.
 *
 * `da`: dal momento in cui il passo e dovuto. `fino`: oltre, non ha piu
 * senso (un promemoria di consegna dopo la scadenza) e si salta. Il cron
 * gira una volta al giorno: un passo dovuto alle 8 parte alle 8, uno
 * mancato (cron fermo) parte il giorno dopo, se e ancora nella finestra.
 */
export type IdPasso =
  | "aggiornamento"
  | "invito_mentor"
  | "avviso_talk"
  | "talk_oggi"
  | "invito_mentor_promemoria"
  | "consegna_tre_giorni"
  | "giudici_temi"
  | "consegna_ultimo_giorno"
  | "smistamento"
  | "giudici_meta"
  | "questionario"
  | "attestato_annuncio"
  | "ridistribuzione"
  | "questionario_promemoria"
  | "questionario_riapertura"
  | "giudici_ultimo_giorno"
  | "copertura"
  | "sondaggio"
  | "sondaggio_promemoria"
  | "attestati";

export type Passo = {
  id: IdPasso;
  da: string;
  fino: string;
  quando: string;
  titolo: string;
  descrizione: string;
};

export const PASSI_AUTOMATICI: readonly Passo[] = [
  {
    id: "aggiornamento",
    da: "2026-11-16T08:00:00+01:00",
    fino: "2026-11-22T23:59:59+01:00",
    quando: "Lunedì 16 novembre, ore 8",
    titolo: "Aggiornamento a studenti e scuole",
    descrizione:
      "Le date fino al 10 dicembre, i temi nel modulo di consegna e che cosa chiediamo ai docenti. Parte prima se lo invii dal riquadro qui sotto.",
  },
  {
    id: "invito_mentor",
    da: "2026-11-16T08:00:00+01:00",
    fino: "2026-11-25T23:59:59+01:00",
    quando: "Lunedì 16 novembre, ore 8",
    titolo: "Invito ai mentor: fare anche da giudici",
    descrizione:
      "A ogni mentor approvato che non è già in Commissione, con il pulsante «Sì, partecipo come giudice»: un clic e il mentor entra in Commissione con il ruolo «Impresa e mentor» e riceve l'accesso.",
  },
  {
    id: "avviso_talk",
    // Deciso il 17 novembre, alle 21: parte al primo giro utile (il cron
    // delle 8 del 18, o "Esegui ora i passi dovuti" dal pannello).
    da: "2026-11-17T20:00:00+01:00",
    fino: "2026-11-19T12:00:00+01:00",
    quando: "Mercoledì 18 novembre, ore 8",
    titolo: "Talk del 19 novembre: avviso a docenti e studenti",
    descrizione:
      "Perché è importante partecipare (come presentare il progetto e come verrà valutato) e come iscriversi, a ogni docente e a ogni studente iscritto. Sono le stesse email dei due avvisi sul talk nella scheda dei licei: se le hai già mandate da lì, non partono di nuovo.",
  },
  {
    id: "talk_oggi",
    // Deciso il 19 novembre, alle 7: parte con "Esegui ora i passi dovuti"
    // dal pannello, dentro la finestra, o da solo alle 14 con il cron
    // /api/cron/licei-talk-oggi. Fino alle 14:55: dopo non serve più, e alle
    // 15 il passo stesso non manda niente.
    da: "2026-11-19T11:00:00+01:00",
    fino: "2026-11-19T14:55:00+01:00",
    quando: "Giovedì 19 novembre, entro le 14",
    titolo: "Talk di oggi: promemoria a studenti e iscritti",
    descrizione:
      "Agli studenti dei licei e agli universitari che non sono ancora iscritti al talk delle 15, l'invito a iscriversi; a chi è iscritto, il promemoria con il link alla pagina del talk. Una email per persona.",
  },
  {
    id: "invito_mentor_promemoria",
    da: "2026-11-20T08:00:00+01:00",
    fino: "2026-11-25T23:59:59+01:00",
    quando: "Venerdì 20 novembre, ore 8",
    titolo: "Promemoria ai mentor",
    descrizione: "Ai mentor che non hanno ancora risposto, prima dello smistamento del 26.",
  },
  {
    id: "consegna_tre_giorni",
    da: "2026-11-23T08:00:00+01:00",
    fino: SCADENZA_CONSEGNA,
    quando: "Lunedì 23 novembre, ore 8",
    titolo: "Promemoria: mancano tre giorni",
    descrizione:
      "Agli studenti delle squadre che non hanno consegnato e a chi non è in una squadra; a ogni docente, l'elenco delle squadre del suo istituto ancora in bozza.",
  },
  {
    id: "giudici_temi",
    da: "2026-11-24T08:00:00+01:00",
    fino: "2026-11-25T23:59:59+01:00",
    quando: "Martedì 24 novembre, ore 8",
    titolo: "Promemoria ai giudici senza temi",
    descrizione:
      "A chi vota e non ha ancora scelto i temi, perché lo smistamento del 26 gli affidi i progetti del suo campo. Non a chi è entrato in Commissione nelle ultime 24 ore o ha appena ricevuto il promemoria di accesso, che chiede già i temi.",
  },
  {
    id: "consegna_ultimo_giorno",
    da: "2026-11-25T08:00:00+01:00",
    fino: SCADENZA_CONSEGNA,
    quando: "Mercoledì 25 novembre, ore 8",
    titolo: "Promemoria: ultimo giorno per consegnare",
    descrizione: "Agli studenti delle squadre con il progetto ancora in bozza.",
  },
  {
    id: "smistamento",
    da: "2026-11-26T08:00:00+01:00",
    fino: SCADENZA_GIUDICI,
    quando: "Giovedì 26 novembre, ore 8",
    titolo: "Smistamento e apertura delle schede",
    descrizione: `Ogni progetto va a ${GIUDICI_PER_PROGETTO} giudici, per tema e con carichi uguali, mai oltre ${PROGETTI_MAX_PER_GIUDICE} progetti a giudice (circa due ore); si aprono le schede. Email a ogni giudice con i suoi progetti, a ogni scuola con i progetti consegnati, agli studenti con le date.`,
  },
  {
    id: "giudici_meta",
    da: "2026-11-30T08:00:00+01:00",
    fino: SCADENZA_GIUDICI,
    quando: "Lunedì 30 novembre, ore 8",
    titolo: "Promemoria a metà strada",
    descrizione:
      "Ai giudici che non hanno finito, con il punto della situazione. Chi non ha ancora iniziato è avvisato che mercoledì i suoi progetti passano alla riserva.",
  },
  {
    id: "questionario",
    da: QUESTIONARIO_INVIO,
    // Un giorno in piu: se il primo giro non riesce, il cron di domani riprova.
    fino: QUESTIONARIO_INVIO_FINO,
    quando: "Lunedì 30 novembre, ore 8",
    titolo: "Questionario di fine percorso",
    descrizione: `A studenti confermati e docenti, ognuno con il suo link: poche domande anonime sul percorso e, agli studenti, su che cosa si aspettano dall'evento. Si risponde fino a ${QUESTIONARIO_CHIUDE_LABEL}. I risultati sono nella scheda Questionari; allo staff un riepilogo con i numeri.`,
  },
  {
    id: "attestato_annuncio",
    da: "2026-12-01T08:00:00+01:00",
    fino: "2026-12-05T23:59:59+01:00",
    quando: "Martedì 1 dicembre, ore 8",
    titolo: "Annuncio dell'attestato",
    descrizione: `Agli studenti delle squadre che hanno consegnato il progetto: chi ha completato le lezioni sa che l'attestato di ${ORE_ATTESTATO} ore arriva l'11 dicembre, agli altri quante lezioni mancano. Ai docenti delle stesse scuole, come funziona. Allo staff i numeri.`,
  },
  {
    id: "ridistribuzione",
    da: "2026-12-02T08:00:00+01:00",
    fino: SCADENZA_GIUDICI,
    quando: "Mercoledì 2 dicembre, ore 8",
    titolo: "Ridistribuzione di chi non ha iniziato",
    descrizione:
      "I progetti dei giudici che non hanno salvato nemmeno una scheda passano alla riserva interna (o, senza riserva, ai giudici con meno carico).",
  },
  {
    id: "questionario_promemoria",
    da: QUESTIONARIO_PROMEMORIA,
    fino: QUESTIONARIO_PROMEMORIA_FINO,
    quando: "Mercoledì 2 dicembre, ore 8",
    titolo: "Promemoria del questionario",
    descrizione: "Solo a chi non ha ancora risposto, con lo stesso link, e almeno un giorno dopo l'invito.",
  },
  {
    id: "questionario_riapertura",
    da: QUESTIONARIO_RIAPERTURA,
    fino: QUESTIONARIO_RIAPERTURA_FINO,
    quando: "Mercoledì 2 dicembre, da «Esegui ora» (o giovedì 3, ore 8)",
    titolo: "Scuse per il questionario",
    descrizione: `Fino al 2 dicembre le risposte non si salvavano. Dopo la migrazione ${MIGRAZIONE_SALVATAGGIO}, solo a chi non ha ancora risposto: le scuse, la richiesta gentile di rispondere e lo stesso link, entro ${QUESTIONARIO_CHIUDE_LABEL}. Senza la migrazione non parte.`,
  },
  {
    id: "giudici_ultimo_giorno",
    da: "2026-12-03T08:00:00+01:00",
    fino: SCADENZA_GIUDICI,
    quando: "Giovedì 3 dicembre, ore 8",
    titolo: "Promemoria: ultimo giorno per i giudici",
    descrizione: "Ai giudici con schede ancora aperte.",
  },
  {
    id: "copertura",
    da: "2026-12-04T08:00:00+01:00",
    fino: "2026-12-09T23:59:59+01:00",
    quando: "Venerdì 4 dicembre, ore 8",
    titolo: "Copertura con la riserva",
    descrizione: `I progetti con meno di ${SCHEDE_MINIME} schede chiuse vanno alla riserva interna, da chiudere entro le 18. Poi l'annuncio dei finalisti, dal pannello Progetti.`,
  },
  {
    id: "sondaggio",
    da: SONDAGGIO_INVIO,
    // Da sabato sera con "Esegui ora" dal pannello; se nessuno lo preme,
    // parte al giro delle 8 di domenica. Il calendario riprova fino a martedi sera.
    fino: SONDAGGIO_INVIO_FINO,
    quando: "Sabato 5 dicembre, da «Esegui ora» (o domenica 6, ore 8)",
    titolo: "Sondaggio «Che cosa vorresti da noi?»",
    descrizione: `A ogni studente confermato, con il suo link personale: che cosa vorrebbe dalla Fondazione dopo il percorso e che cosa vorrebbe ricevere come premio. Le risposte sono con il nome, ma prima del podio lo staff vede solo i totali. Ai docenti referenti un avviso per conoscenza, allo staff i numeri. Si risponde fino a ${SONDAGGIO_CHIUDE_LABEL}. Senza la migrazione ${MIGRAZIONE_SONDAGGIO} non parte.`,
  },
  {
    id: "sondaggio_promemoria",
    da: SONDAGGIO_PROMEMORIA,
    fino: SONDAGGIO_PROMEMORIA_FINO,
    quando: "Mercoledì 9 dicembre, ore 8",
    titolo: "Promemoria del sondaggio",
    descrizione: "Solo agli studenti che non hanno ancora risposto, con lo stesso link: il sondaggio chiude alle 20. Allo staff i numeri.",
  },
  {
    id: "attestati",
    da: ATTESTATO_DAL,
    fino: "2026-12-14T23:59:59+01:00",
    quando: "Venerdì 11 dicembre, ore 8",
    titolo: "Rilascio degli attestati",
    descrizione: `A chi ha i requisiti, il link personale per scaricare l'attestato di ${ORE_ATTESTATO} ore in PDF; ai docenti delle loro scuole, l'avviso che l'elenco e i PDF sono nella loro area. Allo staff i numeri.`,
  },
];

export const passo = (id: IdPasso): Passo => PASSI_AUTOMATICI.find((p) => p.id === id)!;

/** La chiave in `licei_config` che segna un passo come fatto. */
export const chiavePasso = (id: IdPasso): string => `auto_${id}`;

/* ── Livelli di punteggio ─────────────────────────────────────────────── */

/**
 * Che cosa vuol dire basso, medio e alto per ciascun criterio. Con
 * progetti divisi fra giudici diversi il rischio vero e che ognuno abbia il
 * suo metro: uno da 60 e un altro 85 allo stesso lavoro. Tre fasce scritte
 * avvicinano i metri piu di qualunque correzione statistica, e si spiegano
 * a scuole e famiglie.
 */
export const LIVELLI_CRITERI: Record<string, { da: number; a: number; testo: string }[]> = {
  p_innovativita: [
    { da: 0, a: 8, testo: "idea già diffusa, riproposta senza elementi nuovi" },
    { da: 9, a: 17, testo: "variante utile di soluzioni esistenti, o un'idea nota applicata in un contesto nuovo" },
    { da: 18, a: 25, testo: "approccio nuovo o combinazione originale, motivata rispetto a ciò che esiste" },
  ],
  p_fattibilita: [
    { da: 0, a: 6, testo: "approccio vago o tecnicamente poco plausibile" },
    { da: 7, a: 13, testo: "approccio plausibile, con passaggi poco chiari o da verificare" },
    { da: 14, a: 20, testo: "passaggi tecnici chiari e realistici per le risorse indicate" },
  ],
  p_impatto: [
    { da: 0, a: 6, testo: "beneficio generico o non spiegato" },
    { da: 7, a: 13, testo: "beneficio chiaro per un gruppo di persone ben definito" },
    { da: 14, a: 20, testo: "beneficio rilevante e misurabile, su un problema serio o per molte persone" },
  ],
  p_etica: [
    { da: 0, a: 4, testo: "implicazioni etiche non considerate" },
    { da: 5, a: 10, testo: "rischi individuati, trattati in modo generico" },
    { da: 11, a: 15, testo: "rischi concreti individuati, con misure precise per gestirli" },
  ],
  p_squadra: [
    { da: 0, a: 3, testo: "metodo non descritto" },
    { da: 4, a: 7, testo: "ruoli e passaggi descritti in modo essenziale" },
    { da: 8, a: 10, testo: "metodo chiaro, ruoli e scelte motivate, errori compresi" },
  ],
  p_presentazione: [
    { da: 0, a: 3, testo: "testo confuso, difficile da seguire" },
    { da: 4, a: 7, testo: "chiaro, ma poco sintetico o poco efficace" },
    { da: 8, a: 10, testo: "chiaro, sintetico, convincente" },
  ],
};

/* ── Testi ────────────────────────────────────────────────────────────── */

export const TESTI_SMISTAMENTO = {
  temiStudenti:
    "Scegliete uno o due temi: servono ad affidare il progetto ai giudici che conoscono meglio quel campo.",
  temiGiudice:
    "Scelga i temi in cui si sente più competente: lo smistamento del 26 novembre le affida soprattutto progetti su quei temi.",
  primaDelloSmistamento: `Il 26 novembre, chiuse le consegne, riceve i suoi progetti: al massimo ${PROGETTI_MAX_PER_GIUDICE}, circa due ore in tutto, scelti soprattutto fra i suoi temi. Ognuno è letto da ${GIUDICI_PER_PROGETTO_LETTERE} giudici, in modo indipendente. Fino ad allora può leggere i progetti che arrivano.`,
  riserva:
    "Lei fa parte della riserva interna: riceve progetti solo se servono, cioè se un collega non riesce a chiudere le sue schede in tempo.",
  conflitto: "Conosco questa squadra",
  conflittoConferma:
    "Il progetto passa a un altro giudice e lei non lo vede più. Lo conferma?",
  altri: "Ho tempo, me ne dia altri",
  altriNota: "Può ricevere altri progetti fra quelli che hanno ancora bisogno di una lettura. Scelga quanti al massimo: le affidiamo, se ci sono, quelli che ne hanno più bisogno. Non si scelgono a mano, così nessuno sceglie le squadre.",
  altriNessuno: "In questo momento nessun progetto ha bisogno di un'altra lettura. Grazie per la disponibilità.",
  altriChiuso: `Le richieste di altri progetti si sono chiuse ${ALTRI_FINO_LABEL}: resta il tempo per chiudere le schede che ha.`,
  altriGia: (n: number) =>
    n >= SCELTE_ALTRI[SCELTE_ALTRI.length - 1]
      ? `Ne ha già ricevuti ${n} in più, il massimo: grazie.`
      : `${n === 1 ? "Ne ha già ricevuto uno in più" : `Ne ha già ricevuti ${n} in più`}. Il numero che sceglie è il totale: per riceverne altri, scelga un numero più alto.`,
  altriNonAncora: `Potrà chiederne altri quando gliene resteranno al massimo ${APERTI_PER_CHIEDERE_ALTRI} da chiudere.`,
} as const;

/** Le date del percorso, in ordine, come le leggono studenti e scuole. */
export const DATE_PERCORSO = [
  { quando: SCADENZA_CONSEGNA_LABEL.replace(/^m/, "M"), cosa: "termine per consegnare il progetto. Lo consegna il capitano dall'area studenti; dopo, il modulo si chiude da solo." },
  { quando: "Dal 26 novembre", cosa: `la Commissione legge i progetti. Ognuno è letto da ${GIUDICI_PER_PROGETTO_LETTERE} giudici esperti dei temi scelti dalla squadra, in modo indipendente.` },
  { quando: ANNUNCIO_FINALISTI_LABEL.replace(/^v/, "V"), cosa: `l'elenco dei ${LICEI.progettiSulPalco} progetti finalisti.` },
  { quando: LICEI.dataLabel, cosa: `l'evento finale al ${LICEI.luogo}, con le presentazioni dei finalisti dal palco.` },
] as const;
