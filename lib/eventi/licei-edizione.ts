/**
 * Le edizioni del percorso licei. Solo costanti e funzioni pure: lo usano il
 * server, il browser e i test.
 *
 * `edizione` e una colonna di `licei_adesioni` (migrazione
 * 20270101000000_licei_edizione.sql), con una riga per istituto e per edizione.
 * Tutto il resto (iscrizioni, squadre, progetti, docenti, inviti, accettazioni)
 * punta a un'adesione con `adesione_id`, quindi la sua edizione e quella
 * dell'adesione: una colonna sola, che non puo contraddirsi.
 *
 * Il valore e l'anno dell'evento finale ed e un'etichetta interna. Agli istituti
 * si dice "nuova edizione", senza anno: data e luogo non sono ancora decisi.
 */

/** L'edizione conclusa: attestati, foto, ringraziamenti e chiusura sono suoi. */
export const EDIZIONE_CONCLUSA = "2026";

/** L'edizione a cui gli istituti aderiscono adesso, e l'unica che riceve iscrizioni. */
export const EDIZIONE_IN_CORSO = "2027";

/** Tutte, dalla piu recente. */
export const EDIZIONI: readonly string[] = [EDIZIONE_IN_CORSO, EDIZIONE_CONCLUSA];

export const edizioneValida = (v: unknown): v is string => typeof v === "string" && EDIZIONI.includes(v);

/** Come si legge: "Edizione 2026" per quella conclusa, "Nuova edizione" per quella in corso. */
export function edizioneLabel(edizione: string | null | undefined): string {
  if (edizione === EDIZIONE_IN_CORSO) return "Nuova edizione";
  return `Edizione ${edizione || EDIZIONE_CONCLUSA}`;
}

/**
 * L'edizione che un docente presente in piu edizioni ha scelto di guardare
 * nella sua area. La scrive la console, la legge `requireDocente`. Non da
 * accesso a niente: sceglie solo fra le adesioni che sono gia sue.
 */
export const COOKIE_EDIZIONE = "licei_edizione";

/** Quello che i testi dell'adesione dicono dell'evento finale, finche non c'e altro. */
export const EVENTO_FINALE_DA_COMUNICARE = "Data e luogo dell'evento finale saranno comunicati.";

type ConEdizione = { edizione?: string | null };

/** L'edizione di una riga che porta con se l'adesione (`licei_adesioni(edizione)`). */
export function edizioneDi(embed: unknown): string {
  const a = (Array.isArray(embed) ? embed[0] : embed) as ConEdizione | null | undefined;
  return a?.edizione || EDIZIONE_CONCLUSA;
}

/** Ordina dalla piu recente. */
export const edizionePiuRecente = (a: string, b: string): number => b.localeCompare(a);
