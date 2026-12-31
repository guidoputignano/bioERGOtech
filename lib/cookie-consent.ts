/**
 * La scelta fatta nel banner dei cookie e le pagine escluse da Analytics.
 * Le usano il banner (components/cookie-banner.tsx), che decide se caricare i
 * tag, e gli eventi di conversione (lib/track-event.ts), che devono seguire le
 * stesse regole.
 */

export type CookiePreferences = {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
};

export const COOKIE_KEY = "bioergotech_cookie_consent";

/** Sent on window once a choice has been applied: the tags it allows are being loaded. */
export const EVENTO_CONSENSO_APPLICATO = "bioergotech:consenso-applicato";

export function getStoredPreferences(): CookiePreferences | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(COOKIE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

/**
 * Pagine in cui Google Analytics non registra nulla. L'indirizzo del
 * biglietto online, quello della pagina di una classe e il link del
 * questionario dei licei contengono un codice che fa da chiave (per gestire
 * l'iscrizione, la prenotazione o rispondere): non deve finire nei report. Due difese: su queste pagine
 * Analytics non si configura (loadGoogleTags nel banner), e se è già stato configurato
 * su un'altra pagina della stessa visita (per esempio il consenso dato sulla
 * pagina dell'evento, poi Indietro fino al biglietto) il flag
 * ga-disable-<ID>, che gtag.js legge prima di ogni invio, lo ferma. Il flag
 * segue l'indirizzo: vedi aggiornaBloccoGA nel banner.
 */
export const PERCORSI_SENZA_ANALYTICS = [
  "/eventi/vivere-piu-a-lungo/biglietto",
  "/eventi/vivere-piu-a-lungo/classe",
  // Il link personale del questionario porta il token nell'indirizzo.
  "/eventi/vivere-piu-a-lungo/licei/questionario",
  // Anche quello del sondaggio "Che cosa vorresti da noi?".
  "/eventi/vivere-piu-a-lungo/licei/sondaggio",
];

export const inPercorso = (elenco: readonly string[]) => {
  if (typeof window === "undefined") return true;
  const path = window.location.pathname;
  return elenco.some((p) => path === p || path.startsWith(p + "/"));
};

export function analyticsConsentiti(): boolean {
  if (typeof window === "undefined") return false;
  return !inPercorso(PERCORSI_SENZA_ANALYTICS);
}
