"use client";

/**
 * La scheda «Attestati»: quanti studenti hanno i requisiti per l'attestato
 * di partecipazione, a quanti mancano lezioni o il progetto, lo stato degli
 * invii automatici (annuncio e rilascio), l'elenco in CSV e un'anteprima.
 */

import { useCallback, useEffect, useState } from "react";
import { ATTESTATO_DAL_LABEL, ORE_ATTESTATO, REQUISITI_ATTESTATO } from "../attestato/regole";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Qualsiasi = any;

const oraRoma = new Intl.DateTimeFormat("it-IT", { timeZone: "Europe/Rome", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
const quando = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : oraRoma.format(d);
};

const OK = { background: "#0A7A661A", color: "#0A7A66" };
const ATTESA = { background: "#F1F5F9", color: "var(--text-dark)" };

function Tessera({ n, etichetta, colore }: { n: number; etichetta: string; colore?: string }) {
  return (
    <div className="card-sm" style={{ padding: 16 }}>
      <div className="stat-number" style={{ fontSize: 26, ...(colore ? { color: colore } : {}) }}>{n}</div>
      <div className="stat-label">{etichetta}</div>
    </div>
  );
}

export function AttestatiPanel() {
  const [dati, setDati] = useState<Qualsiasi>(null);
  const [loading, setLoading] = useState(true);
  const [errore, setErrore] = useState<string | null>(null);

  const carica = useCallback(async () => {
    setLoading(true);
    setErrore(null);
    try {
      const res = await fetch("/api/eventi/licei/admin/attestati", { cache: "no-store" });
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

  if (loading && !dati) return <p className="text-gray-600">Caricamento…</p>;
  const n = dati?.numeri;
  const annuncio = quando(dati?.annuncio_at ?? null);
  const rilascio = quando(dati?.rilascio_at ?? null);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div style={{ maxWidth: 640 }}>
          <h1 className="text-2xl font-bold text-gray-800">Attestati di partecipazione</h1>
          <p className="text-sm text-gray-600">
            {ORE_ATTESTATO} ore a chi ha i due requisiti: {REQUISITI_ATTESTATO.lezioni.toLowerCase()}; {REQUISITI_ATTESTATO.progetto.toLowerCase()}.
            Si scaricano da {ATTESTATO_DAL_LABEL}. Il PDF si genera a ogni richiesta e non si conserva: con la cancellazione
            dei dati del percorso non si genera più, e l&apos;email del rilascio chiede di scaricarlo per tempo. L&apos;elenco
            serve alle verifiche durante il percorso e non va conservato dopo la cancellazione, come promette l&apos;informativa.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href="/api/eventi/licei/admin/attestati?csv=1" className="btn-primary" style={{ fontSize: 13 }}>
            <i className="fas fa-file-csv" style={{ marginRight: 8 }} />
            Elenco
          </a>
          <a href="/api/eventi/licei/admin/attestati?anteprima=1" className="btn-outline" style={{ fontSize: 13 }}>
            <i className="fas fa-file-pdf" style={{ marginRight: 8 }} />
            Anteprima
          </a>
          <button type="button" className="btn-outline" style={{ fontSize: 13 }} onClick={carica} disabled={loading}>
            <i className={`fas fa-rotate${loading ? " fa-spin" : ""}`} style={{ marginRight: 8 }} />
            Aggiorna
          </button>
        </div>
      </div>

      {errore && <p style={{ color: "#E74C6F", fontSize: 14, margin: 0 }}>{errore}</p>}
      {dati && !dati.lezioni_lette && (
        <p role="status" style={{ background: "#FFF8E6", border: "1px solid #F0D89B", color: "#75570F", borderRadius: 10, padding: "10px 14px", fontSize: 13.5, margin: 0 }}>
          Le lezioni non si sono potute leggere: i numeri qui sotto non sono affidabili. Riprova con «Aggiorna».
        </p>
      )}

      {n && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <Tessera n={n.idonei} etichetta="Hanno i requisiti" colore="#0A7A66" />
          <Tessera n={n.finalisti} etichetta="Di cui finalisti" />
          <Tessera n={n.progetto_si_lezioni_no} etichetta="Progetto sì, lezioni da completare" colore="#8A6100" />
          <Tessera n={n.lezioni_si_progetto_no} etichetta="Lezioni sì, progetto no" />
          <Tessera n={n.confermati} etichetta="Studenti confermati" />
        </div>
      )}

      <div className="card" style={{ padding: 18 }}>
        <h2 className="font-semibold text-gray-800 mb-1" style={{ fontSize: 15 }}>Invii automatici</h2>
        <p className="text-sm text-gray-600 mb-3">
          Con il calendario della Commissione. Le email si vedono in anteprima e si provano dalla scheda «Commissione», in
          fondo al calendario.
        </p>
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8, fontSize: 14 }}>
          <li className="flex flex-wrap items-center gap-2">
            <span className="badge" style={annuncio ? OK : ATTESA}>{annuncio ? "Inviato" : "In programma"}</span>
            <span>
              Annuncio agli studenti delle squadre che hanno consegnato e ai loro docenti: {annuncio ?? "martedì 1 dicembre, ore 8"}
            </span>
          </li>
          <li className="flex flex-wrap items-center gap-2">
            <span className="badge" style={rilascio ? OK : ATTESA}>{rilascio ? "Inviato" : "In programma"}</span>
            <span>Rilascio, con il link personale per scaricare il PDF: {rilascio ?? "venerdì 11 dicembre, ore 8"}</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
