/**
 * Le email del 10 dicembre alle squadre del percorso dei licei: chi le
 * riceve e quando possono partire. Solo regole, senza rete né database, così
 * si provano da sole (tests/licei-annunci.test.mjs). L'invio è in
 * lib/eventi/evento-comunicazioni.ts, i testi in lib/eventi/licei-annunci-email.ts.
 *
 * - CAPIGRUPPO: al capogruppo di ogni squadra con il progetto consegnato,
 *   con il docente referente in copia. Entra dalla zona VIP di Via Venezia e
 *   scende nell'area riservata entro le 8:00. Non dice niente dei finalisti.
 * - FINALISTI: alle 8:35, a ogni componente delle squadre finaliste.
 * - NON FINALISTI: subito dopo, a ogni componente delle altre squadre.
 *
 * Le due email delle 8:35 partono solo se i finalisti designati nel pannello
 * sono esattamente quanti salgono sul palco: con zero finalisti designati,
 * l'email ai "non finalisti" andrebbe a tutti, e non si potrebbe ritirare.
 * Quella ai non finalisti parte solo quando quella ai finalisti è partita
 * davvero (non basta la prenotazione), e salta gli indirizzi che hanno
 * ricevuto, o riceverebbero, quella ai finalisti.
 *
 * Solo i componenti confermati dal referente: chi è rimasto in attesa non è
 * nell'elenco della scuola, come per l'iscrizione d'ufficio dei finalisti.
 */

/** Un componente di una squadra, già confermato dal referente. */
export type MembroAnnuncio = {
  id: string;
  nome: string;
  cognome: string;
  email: string;
  /** "capo" o "membro". */
  ruolo: string | null;
};

/** Una squadra con il progetto consegnato. */
export type SquadraAnnuncio = {
  progettoId: string;
  squadra: string;
  titolo: string;
  istituto: string;
  finalista: boolean;
  /** Il docente referente della scuola, in copia all'email del capogruppo. Vuoto se manca. */
  referenteEmail: string;
  /** Solo i componenti confermati. */
  membri: MembroAnnuncio[];
};

/** Le date e le ore, nel fuso di Roma (in dicembre UTC+1). */
export const ANNUNCIO = {
  giorno: "2026-12-10",
  etichetta: "giovedì 10 dicembre",
  /** Alle 8:00 i capigruppo devono essere dentro: dopo, la loro email non serve più. */
  capigruppoFinoA: "2026-12-10T08:00:00+01:00",
  /** Alle 8:30 sono tutti dentro: prima i finalisti non si comunicano. */
  finalistiDalle: "2026-12-10T08:30:00+01:00",
  /** L'ora del cron (/api/cron/licei-annuncio): deve restare allineata a vercel.json. */
  ora: "8:35",
  /**
   * Da qui il giro automatico delle 8:35 si considera passato: se un'email
   * non risulta inviata, il pannello smette di dirla programmata e chiede di
   * mandarla a mano.
   */
  giroPassatoDalle: "2026-12-10T08:37:00+01:00",
} as const;

/**
 * Lo stato del giro automatico delle 8:35, per il pannello: "prima" fino
 * alle 8:37 del 10 dicembre, "in_corso" il resto di quel giorno (doveva
 * partire: se non è partita, va mandata a mano), "dopo" dall'11.
 */
export function faseGiroAutomatico(adesso: Date, oggiRoma: string): "prima" | "in_corso" | "dopo" {
  if (oggiRoma > ANNUNCIO.giorno) return "dopo";
  return adesso.getTime() < Date.parse(ANNUNCIO.giroPassatoDalle) ? "prima" : "in_corso";
}

/** L'email ai capigruppo si può ancora mandare: fino alle 8:00 del 10 dicembre. */
export const capigruppoInTempo = (adesso: Date): boolean =>
  adesso.getTime() < Date.parse(ANNUNCIO.capigruppoFinoA);

/** Le email delle 8:35: "prima" delle 8:30 del 10, "aperta" quel giorno, "dopo" dall'11. */
export function faseAnnuncio(adesso: Date, oggiRoma: string): "prima" | "aperta" | "dopo" {
  if (oggiRoma > ANNUNCIO.giorno) return "dopo";
  return adesso.getTime() < Date.parse(ANNUNCIO.finalistiDalle) ? "prima" : "aperta";
}

/** Il capogruppo confermato della squadra, o null. */
export const capogruppoDi = (s: SquadraAnnuncio): MembroAnnuncio | null =>
  s.membri.find((m) => m.ruolo === "capo") ?? null;

export const contaFinalisti = (squadre: readonly SquadraAnnuncio[]): number =>
  squadre.filter((s) => s.finalista).length;

/**
 * Chi riceve una delle due email delle 8:35: ogni componente confermato
 * delle squadre finaliste, oppure delle altre. Il capogruppo per primo.
 */
export function componentiPer(
  squadre: readonly SquadraAnnuncio[],
  quali: "finalisti" | "non_finalisti",
): { squadra: SquadraAnnuncio; membro: MembroAnnuncio; capogruppo: MembroAnnuncio | null }[] {
  const voluti = squadre.filter((s) => (quali === "finalisti" ? s.finalista : !s.finalista));
  return voluti.flatMap((squadra) => {
    const capogruppo = capogruppoDi(squadra);
    const ordinati = [
      ...squadra.membri.filter((m) => m.ruolo === "capo"),
      ...squadra.membri.filter((m) => m.ruolo !== "capo"),
    ];
    return ordinati.map((membro) => ({ squadra, membro, capogruppo }));
  });
}
