/**
 * Il punteggio "normalizzato" della classifica licei: un aiuto allo staff
 * per scegliere i finalisti, non la classifica del bando.
 *
 * Il problema. Ogni progetto lo leggono due giudici (a volte uno, a volte
 * tre), e ogni giudice ha il suo metro: uno da 60 e uno da 85 allo stesso
 * lavoro. Con due schede a progetto, chi capita a un giudice generoso sale
 * e chi capita a uno severo scende, senza che c'entri il progetto.
 *
 * Il modello. Ogni scheda e il valore del progetto piu lo scostamento
 * abituale del giudice: punteggio = progetto + giudice + rumore. Si stimano
 * insieme, alternando: il valore di un progetto e la media delle sue schede
 * tolto lo scostamento dei suoi giudici; lo scostamento di un giudice e
 * quanto le sue schede stanno sopra o sotto il valore dei progetti che ha
 * letto. Cosi un giudice che ha avuto progetti deboli non passa per severo:
 * il confronto e sugli stessi progetti, con gli altri giudici che li hanno
 * letti.
 *
 * Prudenza. Un giudice con poche schede dice poco del suo metro: lo
 * scostamento si stima come se avesse anche PRUDENZA schede "nella media"
 * (regressione ridge), quindi con 12 schede conta per 12/15, con 2 per 2/5.
 * Si corregge solo il livello, non l'ampiezza: con una decina di schede a
 * giudice la dispersione e troppo instabile per stimarla.
 *
 * Il risultato resta sulla scala dei 100 punti e circa al livello delle
 * schede vere: gli scostamenti dei giudici sommano a zero (lo impone la
 * prudenza stessa). Puo superare di poco 100 o scendere sotto 0: e un
 * confronto, non un voto.
 *
 * Nessun import: si prova con `node --test` (tests/licei-normalizza.test.mjs).
 */

export type SchedaDaNormalizzare = {
  progetto: string;
  giudice: string;
  totale: number;
};

export type EsitoNormalizzazione = {
  /** Per progetto: il punteggio normalizzato e quante schede lo reggono. */
  progetti: Map<string, { normalizzato: number; schede: number }>;
  /** Per giudice: quante schede e lo scostamento stimato (positivo: generoso). */
  giudici: Map<string, { schede: number; scostamento: number }>;
};

/** Le schede "nella media" che si aggiungono a ogni giudice. */
export const PRUDENZA_NORMALIZZAZIONE = 3;

export function normalizzaPunteggi(
  schede: SchedaDaNormalizzare[],
  opzioni: { prudenza?: number; iterazioni?: number; tolleranza?: number } = {},
): EsitoNormalizzazione {
  const prudenza = opzioni.prudenza ?? PRUDENZA_NORMALIZZAZIONE;
  const iterazioni = opzioni.iterazioni ?? 2000;
  const tolleranza = opzioni.tolleranza ?? 1e-9;

  const valide = schede.filter(
    (s) => s.progetto && s.giudice && typeof s.totale === "number" && Number.isFinite(s.totale),
  );

  const perProgetto = new Map<string, SchedaDaNormalizzare[]>();
  const perGiudice = new Map<string, SchedaDaNormalizzare[]>();
  for (const s of valide) {
    (perProgetto.get(s.progetto) ?? perProgetto.set(s.progetto, []).get(s.progetto)!).push(s);
    (perGiudice.get(s.giudice) ?? perGiudice.set(s.giudice, []).get(s.giudice)!).push(s);
  }

  const scostamento = new Map<string, number>();
  for (const g of perGiudice.keys()) scostamento.set(g, 0);
  const valore = new Map<string, number>();

  const aggiornaValori = () => {
    for (const [p, righe] of perProgetto) {
      let somma = 0;
      for (const r of righe) somma += r.totale - scostamento.get(r.giudice)!;
      valore.set(p, somma / righe.length);
    }
  };

  aggiornaValori();
  for (let giro = 0; giro < iterazioni; giro++) {
    let cambio = 0;
    for (const [g, righe] of perGiudice) {
      let residui = 0;
      for (const r of righe) residui += r.totale - valore.get(r.progetto)!;
      const nuovo = residui / (righe.length + prudenza);
      cambio = Math.max(cambio, Math.abs(nuovo - scostamento.get(g)!));
      scostamento.set(g, nuovo);
    }
    aggiornaValori();
    if (cambio < tolleranza) break;
  }

  const progetti = new Map<string, { normalizzato: number; schede: number }>();
  for (const [p, righe] of perProgetto) {
    progetti.set(p, { normalizzato: valore.get(p)!, schede: righe.length });
  }
  const giudici = new Map<string, { schede: number; scostamento: number }>();
  for (const [g, righe] of perGiudice) {
    giudici.set(g, { schede: righe.length, scostamento: scostamento.get(g)! });
  }
  return { progetti, giudici };
}
