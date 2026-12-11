/**
 * Il ringraziamento dopo l'evento del 10 e 11 dicembre, agli studenti del
 * percorso dei licei, con i risultati del questionario di fine percorso e il
 * riepilogo in PDF. Un avviso una tantum dal pannello dello staff, come le
 * notizie (invio in `lib/eventi/licei-avvisi.ts`, rotta in
 * `app/api/eventi/licei/admin/route.ts`, email in `lib/eventi/licei-email.ts`).
 *
 * Qui il testo, lo stesso nell'email e nell'anteprima del pannello, e le
 * regole su chi riceve che cosa. Niente rete, database o alias di percorso:
 * si prova da solo (tests/licei-ringraziamento.test.mjs).
 *
 * A chi: gli studenti con l'iscrizione confermata delle scuole del
 * percorso, gli stessi a cui è andato il questionario. Un'email per
 * indirizzo.
 *
 * La parte sui volontari per la prossima edizione arriva solo a chi ha
 * scelto di ricevere "la newsletter e informazioni su future iniziative"
 * (la casella facoltativa dell'iscrizione, salvata in
 * `newsletter_subscribers`): l'informativa per gli studenti la tiene
 * separata dalle comunicazioni sul percorso. Sotto, una riga dice perché
 * arriva e come revocare la scelta.
 *
 * Il PDF non è un allegato: l'API di invio a blocchi di Resend non li
 * accetta. È un file del sito, e l'email ha un pulsante per scaricarlo.
 * Contiene solo numeri complessivi e citazioni anonime.
 */

/** Il riepilogo del questionario, in `public/`. */
export const RINGRAZIAMENTO_PDF_PATH = "/assets/docs/licei-questionario-fine-percorso-2026.pdf";

/** Le due chiavi in `licei_config`: la data dell'invio (anche prenotazione) e l'esito in soli numeri. */
export const CHIAVE_AVVISO_RINGRAZIAMENTO = "avviso_ringraziamento_studenti_inviato_at";
export const CHIAVE_ESITO_AVVISO_RINGRAZIAMENTO = "avviso_ringraziamento_studenti_esito";

export const RINGRAZIAMENTO_OGGETTO = "«Vivere più a lungo»: grazie e i risultati del questionario";

/**
 * Il testo approvato dal Presidente. I numeri del questionario vengono
 * dall'esportazione del pannello (84 studenti e 14 docenti) e sono gli
 * stessi del PDF.
 */
export const RINGRAZIAMENTO_TESTO = {
  /** Il testo che i client di posta mostrano accanto all'oggetto, prima di aprire. */
  anteprima: "Grazie per le due giornate dell'evento, le foto in arrivo e i risultati del questionario di fine percorso.",
  saluto: "Buongiorno a tutte e a tutti,",
  grazie:
    "grazie per le due giornate di «Vivere più a lungo: sport e intelligenza artificiale», il 10 dicembre al PalaMazzola e l'11 dicembre al Teatro Fusco.",
  contributo:
    "Ognuno di voi ha contribuito a renderle possibili: le studentesse e gli studenti del percorso «Biotecnologie e Intelligenza Artificiale» con le loro squadre, i docenti referenti e le scuole, i mentor, la Commissione, i relatori, la moderatrice e gli ospiti, le startup, gli spin-off e i centri di ricerca dello Showcase, SafesPro e i partner, lo staff e i volontari dell'evento, e tutte le persone che sono venute ad ascoltare.",
  fotoTitolo: "Le foto dell'evento",
  foto: "Nei prossimi giorni vi manderemo le foto delle due giornate con un'email a parte.",
  parereTitolo: "Un parere sul vostro progetto",
  /** Prima dell'indirizzo email. */
  parere:
    "Se avete presentato un progetto, con una squadra del percorso o allo Showcase, e volete un parere su qualsiasi aspetto, possiamo guardarlo insieme in una call con Guido Putignano, Presidente della Fondazione. Scriveteci a",
  /** Dopo l'indirizzo email. */
  parereDopo:
    "con oggetto «Call sul progetto» e il nome della squadra o del progetto: vi proponiamo noi giorno e orario.",
  parereOggetto: "Call sul progetto",
  volontariTitolo: "La prossima edizione, insieme",
  volontari:
    "Se volete aiutarci a realizzare la prossima edizione del percorso come volontari della Fondazione, scriveteci a",
  volontariDopo:
    "con oggetto «Volontari». Presentatevi in poche righe: chi siete, che cosa vi piacerebbe fare e quanto tempo potreste dedicarci.",
  volontariOggetto: "Volontari",
  /**
   * Sotto la parte sui volontari, che arriva per la scelta della newsletter
   * e delle future iniziative: ogni invio basato su quella scelta deve dire
   * come revocarla (README del percorso, "Instagram"), e il sito non ha un
   * link di cancellazione. Prima dell'indirizzo email.
   */
  revoca:
    "Questa parte arriva a chi ha scelto di ricevere la newsletter e informazioni su future iniziative della Fondazione. Per revocare la scelta in qualsiasi momento, basta scrivere a",
  revocaOggetto: "Revoca newsletter",
  questionarioTitolo: "Che cosa ci hanno detto studenti e docenti",
  questionario:
    "Al questionario anonimo di fine percorso, chiuso prima dell'evento, hanno risposto 84 studenti, circa uno su quattro tra quelli delle squadre, e 14 docenti. Trovate il riepilogo completo nel PDF, che potete scaricare con il pulsante più in basso. In sintesi:",
  punti: [
    "gli studenti che hanno risposto hanno dato al percorso un voto medio di 4,2 su 5, e 74 su 84 gli hanno dato 4 o 5;",
    "alla domanda se lo consiglierebbero a un amico o a un'amica, la media è 8,4 su 10;",
    "i docenti lo hanno giudicato utile per i loro studenti con una media di 4,6 su 5, e 10 su 14 lo riproporrebbero nella loro scuola il prossimo anno (gli altri 4 rispondono «forse»).",
  ],
  sintesi:
    "Agli studenti è piaciuto soprattutto il lavoro di squadra. Tra i suggerimenti più frequenti, gli studenti indicano i tempi del percorso, la durata delle lezioni e più supporto, anche in presenza; i docenti tempi più adatti al calendario scolastico e più supporto agli studenti. Ne terremo conto per la prossima edizione.",
  pdfBottone: "Scarica il riepilogo del questionario (PDF)",
  saluti: "Grazie ancora, e a presto.",
  firma: "Fondazione bioERGOtech",
} as const;

/** Un destinatario, come in `licei-avvisi.ts`. */
export type DestinatarioRingraziamento = { rif: string; nome: string; email: string };

const chiaveEmail = (email: string): string => email.trim().toLowerCase();

/**
 * Gli indirizzi che hanno scelto la newsletter e le future iniziative, pronti
 * per il confronto: senza spazi, in minuscolo, senza vuoti.
 */
export function insiemeConsensi(email: Iterable<string | null | undefined>): Set<string> {
  const out = new Set<string>();
  for (const e of email) {
    const k = chiaveEmail(e ?? "");
    if (k) out.add(k);
  }
  return out;
}

/** Riceve la parte sui volontari? Solo se il suo indirizzo ha scelto le future iniziative. */
export const conVolontari = (d: Pick<DestinatarioRingraziamento, "email">, consensi: ReadonlySet<string>): boolean =>
  consensi.has(chiaveEmail(d.email));

/** Quanti dei destinatari ricevono la parte sui volontari. */
export const contaConVolontari = (
  destinatari: readonly Pick<DestinatarioRingraziamento, "email">[],
  consensi: ReadonlySet<string>,
): number => destinatari.filter((d) => conVolontari(d, consensi)).length;

/** `mailto:` con l'oggetto già scritto. */
export const mailtoConOggetto = (email: string, oggetto: string): string =>
  `mailto:${email}?subject=${encodeURIComponent(oggetto)}`;
