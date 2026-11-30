"use client";

/**
 * «Il tuo attestato» nell'area dello studente: i due requisiti con lo stato
 * di ognuno e, dall'apertura, il pulsante per scaricare il PDF. I dati
 * arrivano dalla rotta della squadra (`attestato`), calcolati sul server con
 * la stessa regola delle email e della console dei docenti.
 */

import Link from "next/link";
import {
  ATTESTATO_DAL_LABEL,
  LEZIONI_ENTRO_LABEL,
  ORE_ATTESTATO,
  REQUISITI_ATTESTATO,
  type StatoAttestato,
} from "../attestato/regole";

export type AttestatoStudente = StatoAttestato & { aperto: boolean; url: string | null };

const OK = "#0A7A66";
const NO = "#8A6100";

function Requisito({ ok, titolo, children }: { ok: boolean | null; titolo: string; children?: React.ReactNode }) {
  const colore = ok ? OK : NO;
  return (
    <li style={{ display: "flex", gap: 10, padding: "10px 0", borderTop: "1px solid var(--border-color)", fontSize: 14, lineHeight: 1.55 }}>
      <i
        className={`fas ${ok === null ? "fa-circle-question" : ok ? "fa-circle-check" : "fa-circle-xmark"}`}
        aria-hidden="true"
        style={{ color: ok === null ? "var(--text-light)" : colore, marginTop: 3 }}
      />
      <div>
        <span style={{ color: "var(--text-dark)", fontWeight: 600 }}>{titolo}</span>
        <span className="sr-only">{ok === null ? ": non disponibile" : ok ? ": fatto" : ": da completare"}</span>
        {children && <div style={{ color: "var(--text-mid)", fontSize: 13.5 }}>{children}</div>}
      </div>
    </li>
  );
}

export function AttestatoCard({ attestato: a }: { attestato: AttestatoStudente }) {
  const mancanti = a.lezioni_mancanti.length + (a.indirizzo === false ? 1 : 0);

  return (
    <div className="card" style={{ padding: 22, borderLeft: "4px solid var(--primary)" }}>
      <h2 className="font-semibold text-gray-800 mb-1" style={{ fontSize: 16 }}>
        <i className="fas fa-award" aria-hidden="true" style={{ color: "var(--primary-dark)", marginRight: 8 }} />
        Il tuo attestato
      </h2>
      <p className="text-sm text-gray-600" style={{ lineHeight: 1.7, margin: 0 }}>
        La Fondazione bioERGOtech, con SafesPro, rilascia un attestato di partecipazione di {ORE_ATTESTATO} ore a chi ha
        completato le lezioni del percorso e fa parte di una squadra che ha consegnato il progetto. Puoi consegnarlo alla
        tua scuola per il riconoscimento delle ore.
      </p>

      {a.aperto && a.idoneo && a.url ? (
        <div style={{ marginTop: 14 }}>
          <a href={a.url} className="btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14 }}>
            <i className="fas fa-file-arrow-down" aria-hidden="true" />
            Scarica l&apos;attestato (PDF)
          </a>
          <p className="text-sm text-gray-600" style={{ margin: "10px 0 0", lineHeight: 1.6 }}>
            Scaricalo e conservalo: dopo la chiusura del percorso, a gennaio, non sarà più disponibile sul sito.
          </p>
        </div>
      ) : a.idoneo ? (
        <div
          role="status"
          style={{ marginTop: 14, background: "#ECFAF6", border: "1px solid #B4E3D8", borderRadius: 10, padding: "12px 16px", fontSize: 14, color: "#08594A", lineHeight: 1.6 }}
        >
          Hai tutti i requisiti: l&apos;attestato si scarica da qui da <strong>{ATTESTATO_DAL_LABEL}</strong>.
        </div>
      ) : (
        <ul style={{ listStyle: "none", margin: "14px 0 0", padding: 0 }}>
          <Requisito
            ok={a.lezioni_ok}
            titolo={
              a.lezioni_fatte === null
                ? "Lezioni del percorso"
                : `Lezioni del percorso: ${a.lezioni_fatte} su ${a.lezioni_totali}`
            }
          >
            {a.lezioni_ok === null ? (
              "Non riusciamo a leggere le tue lezioni in questo momento: riprova più tardi."
            ) : a.lezioni_ok ? (
              "Fatto."
            ) : (
              <>
                {REQUISITI_ATTESTATO.lezioni}.{" "}
                {a.lezioni_mancanti.length > 0 && <>Mancano: {a.lezioni_mancanti.join(", ")}. </>}
                {a.indirizzo === false && <>Manca anche una delle lezioni di indirizzo. </>}
                {!a.aperto && a.progetto_ok && (
                  <>
                    {mancanti === 1 ? "Ti manca una lezione" : `Ti mancano ${mancanti} lezioni`}: completale entro{" "}
                    {LEZIONI_ENTRO_LABEL}.{" "}
                  </>
                )}
                <Link href="/courses/agentic-ai" style={{ color: "var(--primary-dark)", fontWeight: 600 }}>
                  Vai alle lezioni
                </Link>
              </>
            )}
          </Requisito>
          <Requisito ok={a.progetto_ok} titolo={REQUISITI_ATTESTATO.progetto}>
            {a.progetto_ok ? "Fatto." : "Il progetto si consegnava entro il 25 novembre: senza, l'attestato non si può rilasciare."}
          </Requisito>
        </ul>
      )}
    </div>
  );
}
