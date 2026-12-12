/**
 * L'attestato di partecipazione per i docenti del percorso licei: chi lo
 * riceve, il testo del PDF, dell'email e della console. Nessun segreto, rete
 * o alias di percorso: lo importano il browser e i test
 * (tests/licei-attestato-docenti.test.mjs). Il lato server (letture, codice,
 * link firmato) e in `lib/eventi/licei-attestato-docenti.ts`.
 *
 * Deciso dal Presidente il 12 dicembre 2026:
 * - e un attestato di partecipazione, rilasciato dalla Fondazione con
 *   SafesPro, che descrive ruolo, istituto, periodo e attivita;
 * - senza ore: il tempo dei docenti non e stato rilevato, e l'attestato non
 *   si presenta come formazione del personale riconosciuta ai sensi della
 *   Direttiva MIUR 170/2016; l'istituto valuta se e come riconoscerlo;
 * - lo ricevono il docente referente di ogni scuola del percorso con
 *   almeno uno studente confermato e i docenti del progetto attivi (hanno
 *   accettato le istruzioni) della stessa scuola; non i revocati, ne chi
 *   non ha accettato le istruzioni (stato `invitato`);
 * - si scarica dal link personale dell'email, che lo staff manda dal
 *   pannello dopo una prova, fino alla cancellazione dei dati del percorso;
 *   e dall'area docenti finche gli accessi sono attivi (a percorso chiuso
 *   l'email non la nomina).
 */

export type RuoloAttestatoDocente = "referente" | "docente";

/** Le due chiavi in `licei_config`: la data dell'invio dell'email (anche prenotazione) e l'esito in soli numeri. */
export const CHIAVE_AVVISO_ATTESTATO_DOCENTI = "avviso_attestato_docenti_inviato_at";
export const CHIAVE_ESITO_AVVISO_ATTESTATO_DOCENTI = "avviso_attestato_docenti_esito";

/** Il ruolo come si legge sotto il nome, sul PDF e nel pannello. */
export const RUOLO_ATTESTATO_DOCENTE: Record<RuoloAttestatoDocente, string> = {
  referente: "Docente referente",
  docente: "Docente del progetto",
};

/* ── Chi lo riceve ────────────────────────────────────────────────────── */

export type AdesioneAttestatoDocente = {
  id: string;
  stato: string;
  referente_nome: string | null;
  referente_cognome: string | null;
  referente_email: string | null;
};

export type DocenteAttestatoDocente = {
  id: string;
  adesione_id: string;
  nome: string | null;
  cognome: string | null;
  email: string | null;
  stato: string;
};

/** Una persona con l'attestato. `id`: l'adesione per il referente, la riga di `licei_docenti` per un docente del progetto. */
export type PersonaAttestatoDocente = {
  ruolo: RuoloAttestatoDocente;
  id: string;
  adesione_id: string;
  nome: string;
  cognome: string;
  email: string;
};

const minuscola = (s: string | null | undefined) => (s ?? "").trim().toLowerCase();

/**
 * Chi ha l'attestato, dalle righe gia lette. Una scuola conta se e fra
 * quelle che partecipano (`statiCheAccettano`) e ha almeno uno studente
 * con l'iscrizione confermata. Per ogni scuola che conta: il referente, poi
 * i docenti del progetto in stato `attivo`. Un docente del progetto con la
 * stessa email del referente, o gia elencato nella stessa scuola, non si
 * ripete: ha gia il suo attestato.
 */
export function aventiDirittoAttestatoDocenti(i: {
  adesioni: AdesioneAttestatoDocente[];
  docenti: DocenteAttestatoDocente[];
  confermatiPerAdesione: Map<string, number>;
  statiCheAccettano: ReadonlySet<string>;
}): PersonaAttestatoDocente[] {
  const persone: PersonaAttestatoDocente[] = [];
  const viste = new Map<string, Set<string>>();
  for (const a of i.adesioni) {
    if (!i.statiCheAccettano.has(a.stato)) continue;
    if ((i.confermatiPerAdesione.get(a.id) ?? 0) < 1) continue;
    persone.push({
      ruolo: "referente",
      id: a.id,
      adesione_id: a.id,
      nome: (a.referente_nome ?? "").trim(),
      cognome: (a.referente_cognome ?? "").trim(),
      email: (a.referente_email ?? "").trim(),
    });
    viste.set(a.id, new Set([minuscola(a.referente_email)].filter(Boolean)));
  }
  for (const d of i.docenti) {
    if (d.stato !== "attivo") continue;
    const gia = viste.get(d.adesione_id);
    if (!gia) continue;
    const email = minuscola(d.email);
    if (email && gia.has(email)) continue;
    if (email) gia.add(email);
    persone.push({
      ruolo: "docente",
      id: d.id,
      adesione_id: d.adesione_id,
      nome: (d.nome ?? "").trim(),
      cognome: (d.cognome ?? "").trim(),
      email: (d.email ?? "").trim(),
    });
  }
  return persone;
}

/** Il riferimento nei log e nei destinatari delle email: mai l'indirizzo. */
export const rifAttestatoDocente = (p: Pick<PersonaAttestatoDocente, "ruolo" | "id">) =>
  `${p.ruolo === "referente" ? "adesione" : "docente"} ${p.id}`;

/* ── Il PDF ───────────────────────────────────────────────────────────── */

/** Un pezzo di paragrafo del PDF, in grassetto o no. Gli apostrofi sono già tipografici. */
export type PezzoTesto = { t: string; grassetto?: boolean };

const PERCORSO = "«Biotecnologie e Intelligenza Artificiale»";
const ENTI_E_PERIODO =
  ", promosso dalla Fondazione bioERGOtech ETS e organizzato da SafesPro nell’anno scolastico 2026/2027 e concluso con l’evento finale del 10 dicembre 2026 al PalaMazzola di Taranto.";

/**
 * Il testo sotto il nome. Il periodo come sull'attestato degli studenti
 * (l'anno scolastico), con l'evento finale; le attivita dagli impegni del
 * bando (il referente cura il coordinamento con gli organizzatori) e dalla
 * dichiarazione con cui il referente indica un collega (lo affianca nel
 * seguire gli studenti del percorso).
 */
export function testoAttestatoDocente(ruolo: RuoloAttestatoDocente): PezzoTesto[] {
  if (ruolo === "referente") {
    return [
      { t: "ha svolto il ruolo di " },
      { t: "docente referente", grassetto: true },
      { t: " dell’istituto nel percorso online " },
      { t: PERCORSO, grassetto: true },
      { t: ENTI_E_PERIODO },
      {
        t: " Ha curato il coordinamento con gli organizzatori e ha seguito gli studenti dell’istituto nelle lezioni online e nei progetti di squadra.",
      },
    ];
  }
  return [
    { t: "ha partecipato come " },
    { t: "docente del progetto", grassetto: true },
    { t: " al percorso online " },
    { t: PERCORSO, grassetto: true },
    { t: ENTI_E_PERIODO },
    {
      t: " Ha affiancato il docente referente nel seguire gli studenti dell’istituto nelle lezioni online e nei progetti di squadra.",
    },
  ];
}

/** I numeri dell'istituto sul PDF: grande il numero, sotto l'etichetta. Senza progetti consegnati, solo gli studenti. */
export function numeriAttestatoDocente(n: { studenti: number; progetti: number }): { grande: string; etichetta: string }[] {
  const colonne = [
    {
      grande: String(n.studenti),
      etichetta: n.studenti === 1 ? "studente dell’istituto iscritto al percorso" : "studenti dell’istituto iscritti al percorso",
    },
  ];
  if (n.progetti > 0) {
    colonne.push({
      grande: String(n.progetti),
      etichetta:
        n.progetti === 1
          ? "progetto di squadra consegnato dagli studenti dell’istituto"
          : "progetti di squadra consegnati dagli studenti dell’istituto",
    });
  }
  return colonne;
}

/** La nota sotto il luogo e la data: con le firme scansionate, o senza (formato elettronico). */
export const NOTA_ATTESTATO_DOCENTE = {
  conFirme: "Attestato rilasciato per l’eventuale valorizzazione da parte dell’istituto scolastico di appartenenza.",
  senzaFirme: "Rilasciato in formato elettronico, per l’eventuale valorizzazione da parte dell’istituto scolastico di appartenenza.",
};

/* ── L'email e la console ─────────────────────────────────────────────── */

export const ATTESTATO_DOCENTI_OGGETTO = "Il Suo attestato di partecipazione al percorso «Biotecnologie e Intelligenza Artificiale»";

/** Il ruolo dentro una frase: "come docente referente dell'istituto". */
export const ruoloInFrase = (ruolo: RuoloAttestatoDocente) =>
  ruolo === "referente" ? "docente referente dell'istituto" : "docente del progetto";

/** Il testo dell'email, lo stesso dell'anteprima nel pannello. Registro: "Lei". */
export const ATTESTATO_DOCENTI_TESTO = {
  anteprima: "L'attestato di partecipazione al percorso, da scaricare in PDF.",
  grazie: "grazie per aver seguito con i Suoi studenti il percorso «Biotecnologie e Intelligenza Artificiale».",
  rilascio: (ruolo: RuoloAttestatoDocente) =>
    `La Fondazione bioERGOtech e SafesPro Le rilasciano un attestato di partecipazione come ${ruoloInFrase(ruolo)}: indica il ruolo, l'istituto, il periodo e le attività svolte.`,
  bottone: "Scarica l'attestato (PDF)",
  ore: "L'attestato non indica ore, perché il percorso non ha rilevato il tempo dedicato dai docenti. Può presentarlo al Suo istituto, che valuterà se e come riconoscerlo.",
  /** Solo se gli accessi sono ancora attivi quando l'email parte: a percorso chiuso l'area docenti non si apre. */
  area: "Lo trova anche nell'area docenti, finché l'accesso resta attivo.",
  link: "Il link di questa email è personale e funziona fino alla cancellazione dei dati del percorso, entro un mese dalla sua conclusione. Le consigliamo quindi di scaricare l'attestato subito e di conservarlo, e La preghiamo di non inoltrare questa email.",
  saluti: "Un saluto,",
  firma: ["Guido Putignano", "Fondazione bioERGOtech"],
};

/** La scheda «Il Suo attestato» nell'area docenti. */
export const ATTESTATO_DOCENTI_CONSOLE = {
  titolo: "Il Suo attestato",
  testo: (ruolo: RuoloAttestatoDocente) =>
    `La Fondazione bioERGOtech, con SafesPro, Le rilascia un attestato di partecipazione al percorso come ${ruoloInFrase(ruolo)}. Non indica ore: può presentarlo al Suo istituto, che valuterà se e come riconoscerlo.`,
  bottone: "Scarica l'attestato (PDF)",
  nota: "Lo scarichi e lo conservi: con la chiusura del percorso l'area docenti non sarà più accessibile.",
};
