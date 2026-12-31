"use client";

/**
 * Un progetto aperto dentro la classifica dello staff: i testi come li legge
 * la Commissione, il link ai materiali e le schede chiuse dei giudici, ognuna
 * con il punteggio corretto del metro del suo giudice.
 *
 * Si carica quando si apre la riga (rotta admin/progetti/contenuto), cosi la
 * classifica resta leggera. Il blocco dei testi e lo stesso della console
 * dei giudici (CommissioneConsole.tsx), con gli stessi campi CAMPI_PROGETTO.
 */

import { useEffect, useState } from "react";
import { CAMPI_PROGETTO, CRITERI_LICEI, LICEI } from "../content";
import { temaLabel } from "../smistamento";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Qualsiasi = any;

/** Numeri all'italiana: virgola, fino a due decimali. */
export const numero = (n: number | null | undefined, decimali = 2): string =>
  n === null || n === undefined || !Number.isFinite(Number(n))
    ? "."
    : Number(n).toLocaleString("it-IT", { maximumFractionDigits: decimali });

/** "+3,2" o "-4,5": lo scostamento di un giudice dagli altri. */
export const conSegno = (n: number): string => `${n > 0 ? "+" : ""}${numero(n, 1)}`;

const ETICHETTA = { fontSize: 12, fontWeight: 700, color: "var(--text-light)", marginBottom: 4 } as const;

export function ProgettoAperto({ id, versione }: { id: string; versione: number }) {
  const [dati, setDati] = useState<Qualsiasi>(null);
  const [errore, setErrore] = useState<string | null>(null);

  // Si rilegge a ogni aggiornamento del pannello (`versione`): i giudici
  // votano fino al 3 dicembre e le schede qui devono tornare con la riga.
  // Il contenuto vecchio resta a schermo finche arriva il nuovo.
  useEffect(() => {
    let attivo = true;
    (async () => {
      try {
        const res = await fetch(`/api/eventi/licei/admin/progetti/contenuto?id=${encodeURIComponent(id)}`, {
          cache: "no-store",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Il progetto non si è potuto aprire.");
        if (attivo) {
          setDati(data);
          setErrore(null);
        }
      } catch (err) {
        if (attivo) setErrore(err instanceof Error ? err.message : "Il progetto non si è potuto aprire.");
      }
    })();
    return () => {
      attivo = false;
    };
  }, [id, versione]);

  if (errore) return <p style={{ color: "#E74C6F", fontSize: 13.5, margin: 0 }}>{errore}</p>;
  if (!dati) return <p className="text-gray-600" style={{ fontSize: 13.5, margin: 0 }}>Apertura del progetto…</p>;

  const p = dati.progetto;
  const schede: Qualsiasi[] = dati.schede ?? [];

  return (
    <div style={{ display: "grid", gap: 18 }}>
      {Array.isArray(p.temi) && p.temi.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {p.temi.map((t: string) => (
            <span key={t} className="badge" style={{ background: "#F1F5F9", color: "var(--text-mid)", fontSize: 11.5 }}>
              {temaLabel(t)}
            </span>
          ))}
        </div>
      )}

      <div>
        {CAMPI_PROGETTO.map((c) => (
          <div key={c.campo} style={{ marginBottom: 14 }}>
            <div style={ETICHETTA}>{c.label}</div>
            <div style={{ fontSize: 13.5, color: "var(--text-dark)", whiteSpace: "pre-wrap", lineHeight: 1.65 }}>
              {p[c.campo] || "."}
            </div>
          </div>
        ))}
        <div>
          <div style={ETICHETTA}>Materiali</div>
          {p.link_materiali ? (
            <a
              href={p.link_materiali}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link" style={{ fontSize: 13.5, fontWeight: 600, wordBreak: "break-all" }}
            >
              {p.link_materiali}
              <span className="sr-only"> (si apre in una nuova scheda)</span>
            </a>
          ) : (
            <span style={{ fontSize: 13.5, color: "var(--text-light)" }}>Nessun link.</span>
          )}
        </div>
      </div>

      <div>
        <div style={ETICHETTA}>Schede della Commissione ({schede.length})</div>
        {schede.length === 0 ? (
          <p className="text-gray-600" style={{ fontSize: 13.5, margin: 0 }}>
            Nessuna scheda chiusa per questo progetto.
          </p>
        ) : (
          <div style={{ display: "grid", gap: 10 }}>
            {schede.map((s, k) => (
              <div
                key={k}
                style={{ border: "1px solid var(--border-color)", borderRadius: 10, padding: "12px 14px", background: "#fff" }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600, color: "var(--text-dark)" }}>{s.giudice}</div>
                    {s.ruolo && <div style={{ fontSize: 12, color: "var(--text-light)" }}>{s.ruolo}</div>}
                    {!s.conta && (
                      <span
                        className="badge"
                        style={{ background: "#F1F5F9", color: "var(--text-mid)", marginTop: 5, display: "inline-block" }}
                      >
                        Non entra in classifica: {s.motivo}
                      </span>
                    )}
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: "var(--text-dark)" }}>
                      {numero(s.totale)}/{LICEI.punteggioMassimo}
                    </div>
                    {s.corretto !== null && (
                      <div style={{ fontSize: 12, color: "var(--text-mid)" }}>
                        corretto {numero(s.corretto)}
                      </div>
                    )}
                    {s.scostamento !== null && (
                      <div style={{ fontSize: 11.5, color: "var(--text-light)" }}>
                        metro del giudice {conSegno(s.scostamento)} su {s.schede_del_giudice}{" "}
                        {s.schede_del_giudice === 1 ? "scheda" : "schede"}
                      </div>
                    )}
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "4px 14px",
                    marginTop: 8,
                    fontSize: 12,
                    color: "var(--text-mid)",
                  }}
                >
                  {CRITERI_LICEI.map((c) => (
                    <span key={c.campo}>
                      {c.criterio} <strong style={{ color: "var(--text-dark)" }}>{numero(s.criteri?.[c.campo])}</strong>/{c.punti}
                    </span>
                  ))}
                </div>
                {s.nota && (
                  <p style={{ margin: "8px 0 0", fontSize: 13, color: "var(--text-dark)", whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
                    «{s.nota}»
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
