/**
 * Lo stile della pagina del sondaggio (prefisso vps-), accanto a
 * STILE_MODULO per i campi e a STILE_QUESTIONARIO per la testata e gli
 * avvisi. Le opzioni del sondaggio sono frasi lunghe: in colonna, a tutta
 * larghezza, invece delle pillole su una riga.
 */
export const STILE_SONDAGGIO = `
.vps-intro + .vps-intro { margin-top: 12px; }
.vps-sezione { display: flex; flex-direction: column; gap: 24px; padding-top: 22px; border-top: 1px solid var(--border-color); }
.vps-sezione:first-of-type { padding-top: 0; border-top: none; }
.vps-sezione > .vpl-sezione-titolo { margin: 0; }
.vpl-chips.vps-lista { flex-direction: column; align-items: stretch; }
.vps-lista .vpl-chip { width: 100%; border-radius: 12px; align-items: flex-start; line-height: 1.4; padding: 11px 14px; }
.vps-lista .vpl-chip i { margin-top: 2px; flex: none; }
.vpl-chip[data-spento="true"] { opacity: .55; cursor: not-allowed; }
.vpl-chip[data-spento="true"]:hover { border-color: var(--vpl-bordo); }
.vps-altro { display: flex; flex-direction: column; gap: 6px; margin-top: 10px; padding-left: 4px; }
.vps-altro .vpl-input { min-height: 44px; }
.vps-pulisci { margin-top: 6px; font-size: 14px; }
.vps-privacy { margin: 20px 0 0; padding: 16px 18px; border-radius: 14px; background: #fff; border: 1px solid var(--border-color); font-size: 13.5px; line-height: 1.6; color: var(--text-mid); }
.vps-privacy h2 { margin: 0 0 6px; font-size: 14px; font-weight: 700; color: var(--text-dark); }
.vps-privacy p { margin: 0; }
.vps-privacy a { color: #0F7F75; font-weight: 600; }
`;
