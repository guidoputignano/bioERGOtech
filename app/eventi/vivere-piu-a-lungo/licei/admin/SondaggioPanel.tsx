"use client";

/**
 * La scheda «Sondaggio»: il sondaggio "Che cosa vorresti da noi?" agli
 * studenti. Le risposte sono con il nome, ma fino al verbale del podio
 * questa scheda riceve dalla rotta solo i totali per domanda: niente
 * righe per studente o per squadra, niente testi liberi. Lo decide la
 * rotta dal flag in licei_config; qui c'e solo il pulsante per accenderlo,
 * con la conferma.
 */

import { useCallback, useEffect, useState } from "react";
import {
  DOMANDE,
  SONDAGGIO_CHIUDE_LABEL,
  SONDAGGIO_INVIO_FINO,
  SONDAGGIO_INVIO_FINO_LABEL,
  SONDAGGIO_PATH,
  SONDAGGIO_PROMEMORIA_FINO,
} from "../sondaggio/regole";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Qualsiasi = any;

type Conteggio = { valore: string; etichetta: string; n: number };
type Totale = {
  id: string;
  testo: string;
  tipo: "una" | "piu" | "testo";
  n: number;
  potevano: number;
  conteggi?: Conteggio[];
  altro_scritti?: number;
};
type Squadra = {
  chiave: string;
  squadra: string;
  istituto: string;
  risposte: number;
  continuare: Record<string, number>;
  opportunita: Conteggio[];
  premi: Conteggio[];
};
type Studente = {
  nome: string;
  cognome: string;
  email: string;
  istituto: string;
  classe: string;
  squadra: string;
  con_progetto: boolean;
  risposte: string[];
};

const oraRoma = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome",
  weekday: "long",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
});
const quando = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : oraRoma.format(d);
};
const pct = (n: number, tot: number) => (tot > 0 ? Math.round((n / tot) * 100) : 0);

const OK = { background: "#0A7A661A", color: "#0A7A66" };
const ATTESA = { background: "#F1F5F9", color: "var(--text-dark)" };
const MANCATO = { background: "#8A61001A", color: "#8A6100" };

const statoInvio = (fattoAt: string | null, fino: string) =>
  fattoAt
    ? { testo: "Inviato", stile: OK }
    : Date.now() > Date.parse(fino)
      ? { testo: "Non partito", stile: MANCATO }
      : { testo: "In programma", stile: ATTESA };

const NOTA = {
  background: "#FFF8E6",
  border: "1px solid #F0D89B",
  color: "#75570F",
  borderRadius: 10,
  padding: "10px 14px",
  fontSize: 13.5,
  lineHeight: 1.6,
} as const;

const cellaTh = { textAlign: "left" as const, padding: "8px 10px", fontWeight: 600, color: "var(--text-dark)", borderBottom: "1px solid var(--border-color)", whiteSpace: "nowrap" as const };
const cellaTd = { padding: "8px 10px", borderTop: "1px solid var(--border-color)", verticalAlign: "top" as const, color: "var(--text-dark)" };

export function SondaggioPanel() {
  const [dati, setDati] = useState<Qualsiasi>(null);
  const [loading, setLoading] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);
  const [conferma, setConferma] = useState(false);
  const [podioFirmato, setPodioFirmato] = useState(false);
  const [salvo, setSalvo] = useState(false);

  const carica = useCallback(async () => {
    setLoading(true);
    setErrore(null);
    try {
      const res = await fetch("/api/eventi/licei/admin/sondaggio", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Caricamento non riuscito.");
      setDati(data);
    } catch (err) {
      setErrore(err instanceof Error ? err.message : "Caricamento non riuscito.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    carica();
  }, [carica]);

  const cambiaNomi = async (mostra: boolean) => {
    setSalvo(true);
    setErrore(null);
    try {
      const res = await fetch("/api/eventi/licei/admin/sondaggio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mostra ? { azione: "mostra_nomi", conferma: true } : { azione: "nascondi_nomi" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Modifica non riuscita.");
      setConferma(false);
      setPodioFirmato(false);
      await carica();
    } catch (err) {
      setErrore(err instanceof Error ? err.message : "Modifica non riuscita.");
    } finally {
      setSalvo(false);
    }
  };

  if (loading && !dati) return <p className="text-gray-600">Caricamento…</p>;

  const disponibile = !!dati?.disponibile;
  const visibili = disponibile && dati.nomi_visibili === true;
  const totali: Totale[] = disponibile ? dati.domande : [];
  const inviato = quando(dati?.inviato_at ?? null);
  const promemoria = quando(dati?.promemoria_at ?? null);
  const statoInvito = statoInvio(dati?.inviato_at ?? null, SONDAGGIO_INVIO_FINO);
  const statoPromemoria = statoInvio(dati?.promemoria_at ?? null, SONDAGGIO_PROMEMORIA_FINO);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div style={{ maxWidth: 640 }}>
          <h1 className="text-2xl font-bold text-gray-800">Sondaggio «Che cosa vorresti da noi?»</h1>
          <p className="text-sm text-gray-600">
            Agli studenti confermati: che cosa vorrebbero dalla Fondazione dopo il percorso e che cosa vorrebbero ricevere
            come premio. Le risposte sono con il nome, ma fino al verbale del podio qui si vedono solo i totali. Si risponde
            fino a {SONDAGGIO_CHIUDE_LABEL}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {visibili && (
            <a href="/api/eventi/licei/admin/sondaggio/export" className="btn-primary" style={{ fontSize: 13 }}>
              <i className="fas fa-file-csv" style={{ marginRight: 8 }} />
              CSV per studente
            </a>
          )}
          <button type="button" className="btn-outline" style={{ fontSize: 13 }} onClick={carica} disabled={loading}>
            <i className={`fas fa-rotate${loading ? " fa-spin" : ""}`} style={{ marginRight: 8 }} />
            Aggiorna
          </button>
        </div>
      </div>

      {errore && <p style={{ color: "#E74C6F", fontSize: 14, margin: 0 }}>{errore}</p>}

      {dati && !disponibile && (
        <div role="note" style={NOTA}>
          Manca la migrazione <code>{dati.migrazione}</code>: finché non viene applicata nell&apos;editor SQL di Supabase,
          il sondaggio non parte e qui non c&apos;è niente da mostrare. Il calendario riprova fino a{" "}
          {SONDAGGIO_INVIO_FINO_LABEL}; dentro quella finestra si può anche usare «Esegui ora» nella scheda «Commissione».
        </div>
      )}

      <div className="card" style={{ padding: 18 }}>
        <h2 className="font-semibold text-gray-800 mb-1" style={{ fontSize: 15 }}>
          Invii automatici
        </h2>
        <p className="text-sm text-gray-600 mb-3">
          Partono con il calendario della Commissione, a ogni studente il suo link personale; ai docenti referenti un avviso
          per conoscenza. Le email si vedono in anteprima e si provano dalla scheda «Commissione», in fondo al calendario.
        </p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8, fontSize: 14 }}>
          <li className="flex flex-wrap items-center gap-2">
            <span className="badge" style={statoInvito.stile}>{statoInvito.testo}</span>
            <span>Invito agli studenti e avviso ai referenti: {inviato ?? "da «Esegui ora» nella scheda «Commissione», o domenica 6 dicembre alle 8"}</span>
          </li>
          <li className="flex flex-wrap items-center gap-2">
            <span className="badge" style={statoPromemoria.stile}>{statoPromemoria.testo}</span>
            <span>Promemoria a chi non ha risposto: {promemoria ?? "mercoledì 9 dicembre, ore 8"}</span>
          </li>
          <li className="flex flex-wrap items-center gap-2">
            <span className="badge" style={ATTESA}>Chiusura</span>
            <span>{SONDAGGIO_CHIUDE_LABEL}</span>
          </li>
        </ul>
        <p className="text-sm" style={{ margin: "14px 0 0" }}>
          Le domande come le vede chi risponde:{" "}
          <a href={`${SONDAGGIO_PATH}?anteprima=progetto`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--primary-dark)", fontWeight: 600 }}>
            con progetto consegnato
          </a>{" "}
          e{" "}
          <a href={`${SONDAGGIO_PATH}?anteprima=1`} target="_blank" rel="noopener noreferrer" style={{ color: "var(--primary-dark)", fontWeight: 600 }}>
            senza
          </a>{" "}
          (anteprima: niente viene salvato).
        </p>
      </div>

      {disponibile && (
        <div className="card" style={{ padding: 18 }}>
          <h2 className="font-semibold text-gray-800 mb-1" style={{ fontSize: 15 }}>
            Nomi e risposte per squadra
          </h2>
          {visibili ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="badge" style={OK}>Visibili allo staff</span>
              <span className="text-sm text-gray-600">Sotto, la tabella per squadra, quella per studente e il CSV.</span>
              <button type="button" className="btn-outline" style={{ fontSize: 13 }} onClick={() => cambiaNomi(false)} disabled={salvo}>
                Nascondi di nuovo
              </button>
            </div>
          ) : (
            <>
              <p className="text-sm text-gray-600 mb-3">
                Nascosti: la rotta restituisce solo i totali per domanda. Le risposte non hanno effetto sulla valutazione, e
                fino al podio nessuno deve poterle leggere accanto ai nomi.
              </p>
              {!conferma ? (
                <button type="button" className="btn-outline" style={{ fontSize: 13 }} onClick={() => setConferma(true)}>
                  <i className="fas fa-eye" style={{ marginRight: 8 }} />
                  Mostra nomi e risposte
                </button>
              ) : (
                <div role="alertdialog" aria-labelledby="sondaggio-conferma" style={{ ...NOTA, display: "flex", flexDirection: "column", gap: 10 }}>
                  <strong id="sondaggio-conferma">Solo dopo il verbale del podio.</strong>
                  <label className="flex items-center gap-2" style={{ cursor: "pointer" }}>
                    <input type="checkbox" checked={podioFirmato} onChange={(e) => setPodioFirmato(e.target.checked)} />
                    La Commissione ha deciso il podio e il verbale è chiuso.
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className="btn-primary" style={{ fontSize: 13 }} disabled={!podioFirmato || salvo} onClick={() => cambiaNomi(true)}>
                      Mostra nomi e risposte
                    </button>
                    <button type="button" className="btn-outline" style={{ fontSize: 13 }} onClick={() => { setConferma(false); setPodioFirmato(false); }}>
                      Annulla
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {disponibile && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Tessera n={dati.invitati} etichetta="Invitati" />
            <Tessera n={dati.hanno_risposto} etichetta="Hanno risposto" colore="#0A7A66" />
            <Tessera n={`${pct(dati.hanno_risposto, dati.invitati)}%`} etichetta="Tasso di risposta" />
            <Tessera n={dati.con_progetto} etichetta="Con progetto consegnato" />
          </div>

          {dati.hanno_risposto === 0 ? (
            <div className="card text-center" style={{ padding: 40 }}>
              <p className="text-gray-600 m-0">{inviato ? "Ancora nessuna risposta." : "Il sondaggio non è ancora partito."}</p>
            </div>
          ) : (
            totali.map((d, i) => <SchedaTotale key={d.id} d={d} numero={i + 1} />)
          )}

          {visibili && <TabellaSquadre squadre={dati.squadre ?? []} />}
          {visibili && <TabellaStudenti studenti={dati.studenti ?? []} />}
        </>
      )}
    </div>
  );
}

function Tessera({ n, etichetta, colore }: { n: number | string; etichetta: string; colore?: string }) {
  return (
    <div className="card-sm" style={{ padding: 16 }}>
      <div className="stat-number" style={{ fontSize: 26, ...(colore ? { color: colore } : {}) }}>
        {n}
      </div>
      <div className="stat-label">{etichetta}</div>
    </div>
  );
}

function Barra({ etichetta, n, tot }: { etichetta: string; n: number; tot: number }) {
  const p = pct(n, tot);
  return (
    <div>
      <div className="flex justify-between gap-3" style={{ fontSize: 13.5, color: "var(--text-dark)" }}>
        <span>{etichetta}</span>
        <span style={{ color: "var(--text-mid)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>
          {n} ({p}%)
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={etichetta}
        aria-valuemin={0}
        aria-valuemax={tot}
        aria-valuenow={n}
        aria-valuetext={`${n} su ${tot}, ${p}%`}
        style={{ height: 10, borderRadius: 999, background: "#EEF2F6", overflow: "hidden", marginTop: 4 }}
      >
        <span style={{ display: "block", height: "100%", borderRadius: 999, background: "var(--primary)", width: `${p}%` }} />
      </div>
    </div>
  );
}

/** Solo numeri: nessun testo libero arriva al pannello prima del podio. */
function SchedaTotale({ d, numero }: { d: Totale; numero: number }) {
  const multipla = d.tipo === "piu";
  return (
    <div className="card" style={{ padding: 18 }}>
      <h2 className="font-semibold text-gray-800 mb-1" style={{ fontSize: 15 }}>
        {numero}. {d.testo}
      </h2>
      <p className="text-sm text-gray-600 mb-4">
        {d.n} {d.n === 1 ? "risposta" : "risposte"} su {d.potevano}
        {multipla && " . Più scelte a testa: le percentuali sono su chi ha risposto e non sommano a 100"}
        {d.altro_scritti ? ` . ${d.altro_scritti} con un testo in «Altro»` : ""}
        {d.tipo === "testo" && " . I testi si leggono solo dopo il verbale del podio"}
      </p>
      {d.conteggi && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {d.conteggi.map((c) => (
            <Barra key={c.valore} etichetta={c.etichetta} n={c.n} tot={d.n} />
          ))}
        </div>
      )}
    </div>
  );
}

const breve = (c: Conteggio[], quanti = 3) =>
  c.length === 0 ? "" : c.slice(0, quanti).map((x) => `${x.etichetta} (${x.n})`).join("; ");

function TabellaSquadre({ squadre }: { squadre: Squadra[] }) {
  return (
    <div className="card" style={{ padding: 18 }}>
      <h2 className="font-semibold text-gray-800 mb-1" style={{ fontSize: 15 }}>
        Per squadra
      </h2>
      <p className="text-sm text-gray-600 mb-3">
        Le opportunità contano la domanda 3 e la 4 insieme; i premi, la prima scelta (domanda 5). Le prime tre, con quante
        volte sono state scelte.
      </p>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
          <thead>
            <tr>
              <th style={cellaTh}>Squadra</th>
              <th style={cellaTh}>Istituto</th>
              <th style={cellaTh}>Risposte</th>
              <th style={cellaTh}>Continuare (sì / forse / no)</th>
              <th style={cellaTh}>Opportunità più scelte</th>
              <th style={cellaTh}>Premi più scelti</th>
            </tr>
          </thead>
          <tbody>
            {squadre.map((s) => (
              <tr key={s.chiave}>
                <td style={cellaTd}>{s.squadra}</td>
                <td style={cellaTd}>{s.istituto}</td>
                <td style={{ ...cellaTd, fontVariantNumeric: "tabular-nums" }}>{s.risposte}</td>
                <td style={{ ...cellaTd, fontVariantNumeric: "tabular-nums" }}>
                  {s.continuare.si ?? 0} / {s.continuare.forse ?? 0} / {s.continuare.no ?? 0}
                </td>
                <td style={cellaTd}>{breve(s.opportunita)}</td>
                <td style={cellaTd}>{breve(s.premi)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function TabellaStudenti({ studenti }: { studenti: Studente[] }) {
  return (
    <div className="card" style={{ padding: 18 }}>
      <h2 className="font-semibold text-gray-800 mb-1" style={{ fontSize: 15 }}>
        Per studente
      </h2>
      <p className="text-sm text-gray-600 mb-3">
        Nome, istituto, classe e squadra sono quelli del momento della risposta. Lo stesso elenco, con l&apos;email, è nel
        CSV.
      </p>
      <div style={{ overflowX: "auto", maxHeight: 640, overflowY: "auto", border: "1px solid var(--border-color)", borderRadius: 10 }}>
        <table style={{ borderCollapse: "collapse", fontSize: 13, minWidth: 1100 }}>
          <thead style={{ position: "sticky", top: 0, background: "#fff" }}>
            <tr>
              <th style={cellaTh}>Studente</th>
              <th style={cellaTh}>Istituto e classe</th>
              <th style={cellaTh}>Squadra</th>
              {DOMANDE.map((d, i) => (
                <th key={d.id} style={{ ...cellaTh, whiteSpace: "normal", minWidth: 180 }} title={d.testo}>
                  {i + 1}. {d.testo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {studenti.map((s, k) => (
              <tr key={k}>
                <td style={cellaTd}>
                  {s.nome} {s.cognome}
                </td>
                <td style={cellaTd}>
                  {s.istituto}
                  {s.classe ? `, ${s.classe}` : ""}
                </td>
                <td style={cellaTd}>{s.squadra || "Senza squadra"}</td>
                {s.risposte.map((r, i) => (
                  <td key={i} style={{ ...cellaTd, whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                    {r}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
