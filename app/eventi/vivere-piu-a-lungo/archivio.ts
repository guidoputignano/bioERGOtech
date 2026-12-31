/**
 * La modalità archivio dell'evento, in un modulo a sé.
 *
 * Sta qui, e non solo in content.ts, perché chi deve sapere solo se l'evento è
 * archiviato (per primi i componenti client) importi questo valore senza
 * portarsi dietro programma, relatori e FAQ. content.ts la riesporta, quindi gli
 * import già esistenti continuano a funzionare.
 *
 * Per archiviare l'evento dopo la sua conclusione, imposta ARCHIVE_MODE a
 * true. I moduli di iscrizione spariscono, resta il programma, e nessun dato
 * viene cancellato.
 */

/** Quando true, nasconde i moduli di iscrizione e gli inviti a iscriversi. */
export const ARCHIVE_MODE = false;

/**
 * Quello che le pagine pubbliche dei bandi scrivono al posto delle date
 * dell'edizione passata. Sta qui e non in EVENT o LICEI, che le date le danno
 * anche ad attestati, email e documenti: li devono restare quelle vere.
 */
export const EDIZIONE_CONCLUSA_LABEL = "Edizione 2026 conclusa · prossima edizione in arrivo";
