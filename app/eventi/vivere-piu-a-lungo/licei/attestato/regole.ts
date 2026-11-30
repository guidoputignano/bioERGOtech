/**
 * L'attestato di partecipazione del percorso licei: le regole e i testi che
 * servono sia al server (PDF, email, elenchi) sia alle pagine (area dello
 * studente, console dei docenti, pannello dello staff).
 *
 * Nessun segreto: il modulo lo importa anche il browser.
 *
 * Chi lo riceve (deciso dalla Fondazione il 26 novembre 2026): lo studente
 * con l'iscrizione confermata, in una scuola che partecipa, che ha completato
 * le lezioni del percorso e la cui squadra ha consegnato il progetto. "Le
 * lezioni del percorso" e la regola del corso (lib/course/requirements.ts):
 * le 18 lezioni comuni e almeno una delle tre di indirizzo tecnico, perche il
 * corso chiede di seguirne una. Ore: 80, uguali per tutti.
 */

export const ORE_ATTESTATO = 80;

/** Quando si scarica: il giorno dopo l'evento finale, alle 8. */
export const ATTESTATO_DAL = "2026-12-11T08:00:00+01:00";
export const ATTESTATO_DAL_LABEL = "venerdì 11 dicembre 2026, ore 8";
export const ATTESTATO_DAL_BREVE = "venerdì 11 dicembre";

export const attestatoAperto = (adesso: number = Date.now()): boolean => adesso >= Date.parse(ATTESTATO_DAL);

/** Il luogo e la data stampati sull'attestato: la chiusura del percorso. */
export const LUOGO_DATA_ATTESTATO = "Taranto, 10 dicembre 2026";

/** Entro quando completare le lezioni, come lo diciamo nell'annuncio. */
export const LEZIONI_ENTRO_LABEL = "giovedì 10 dicembre";

/** I requisiti, con le parole che vedono studenti e docenti. */
export const REQUISITI_ATTESTATO = {
  lezioni: "Tutte le lezioni del percorso: le 18 comuni e almeno una delle tre di indirizzo tecnico (4.1, 4.2 o 4.3)",
  progetto: "Il progetto della squadra consegnato alla Commissione",
} as const;

/** Lo stato di un requisito: null se non si e potuto leggere (mai "non idoneo" per un errore). */
export type Requisito = boolean | null;

/** Quello che studenti e docenti vedono dell'attestato di una persona. */
export type StatoAttestato = {
  /** Lezioni con riflessione fra quelle del corso, e il totale (21). */
  lezioni_fatte: number | null;
  lezioni_totali: number;
  /** Le lezioni comuni che mancano, in ordine ("1.2a", "3.1"...). */
  lezioni_mancanti: string[];
  /** Fatta almeno una delle lezioni di indirizzo. */
  indirizzo: Requisito;
  lezioni_ok: Requisito;
  progetto_ok: boolean;
  /** Scuola che partecipa e iscrizione confermata. */
  iscrizione_ok: boolean;
  idoneo: Requisito;
  finalista: boolean;
};
