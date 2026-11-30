"use client";

/**
 * «Attestati» nella console dei docenti: gli studenti confermati
 * dell'istituto con lo stato del loro attestato di partecipazione e,
 * dall'apertura, il PDF di ciascuno da scaricare. Stessa regola dell'area
 * dello studente e delle email: la calcola il server (`iscrizioni[].attestato`).
 *
 * Registro: "Lei", come il resto della console.
 */

import type { ReactNode } from "react";
import {
  ATTESTATO_DAL_LABEL,
  LEZIONI_ENTRO_LABEL,
  ORE_ATTESTATO,
  type StatoAttestato,
} from "../attestato/regole";
import { corrispondeClasse, type FiltroClassi } from "./filtroPerClasse";

type Riga = {
  id: string;
  nome: string;
  cognome: string;
  classe: string;
  stato: string;
  attestato?: StatoAttestato | null;
};

export type AttestatiDocente = { aperto: boolean; lezioni_lette: boolean } | null;

/** I badge: colore pieno per chi ha o puo ancora avere l'attestato, grigio leggibile per gli altri. */
const COLORI = {
  pronto: { t: "Ha i requisiti", s: { background: "#0A7A661A", color: "#0A7A66" } },
  lezioni: { t: "Lezioni da completare", s: { background: "#8A61001A", color: "#8A6100" } },
  progetto: { t: "Progetto non consegnato", s: { background: "#F1F5F9", color: "var(--text-mid)" } },
  ignoto: { t: "Non disponibile", s: { background: "#F1F5F9", color: "var(--text-mid)" } },
} as const;

/** Quante lezioni mancano: le comuni e, se non ne ha fatta nessuna, una di indirizzo. */
const quanteMancano = (a: StatoAttestato) => a.lezioni_mancanti.length + (a.indirizzo === false ? 1 : 0);

function stato(a: StatoAttestato | null | undefined): keyof typeof COLORI {
  if (!a || a.idoneo === null) return "ignoto";
  if (a.idoneo) return "pronto";
  if (!a.progetto_ok) return "progetto";
  return "lezioni";
}

export function AttestatiReferente({
  iscrizioni,
  attestati,
  filtro,
  selettoreClasse,
}: {
  iscrizioni: Riga[];
  attestati: AttestatiDocente;
  filtro: FiltroClassi;
  selettoreClasse?: ReactNode;
}) {
  if (!attestati) return null;
  const righe = iscrizioni
    .filter((r) => r.stato === "confermata" && corrispondeClasse(filtro, r.classe))
    .sort((a, b) => a.classe.localeCompare(b.classe, "it") || a.cognome.localeCompare(b.cognome, "it"));
  const pronti = righe.filter((r) => stato(r.attestato) === "pronto").length;
  const daCompletare = righe.filter((r) => stato(r.attestato) === "lezioni").length;

  return (
    <div className="card" style={{ padding: 20 }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div style={{ maxWidth: 640 }}>
          <h2 className="font-semibold text-gray-800" style={{ fontSize: 15 }}>
            <i className="fas fa-award" aria-hidden="true" style={{ color: "var(--primary-dark)", marginRight: 8 }} />
            Attestati di partecipazione
          </h2>
          <p className="text-sm text-gray-600" style={{ lineHeight: 1.7, margin: "4px 0 0" }}>
            La Fondazione rilascia un attestato di {ORE_ATTESTATO} ore a chi ha completato le lezioni del percorso (le 18
            comuni e almeno una di indirizzo) e fa parte di una squadra che ha consegnato il progetto.{" "}
            {attestati.aperto
              ? "Gli studenti lo scaricano dalla loro area; qui trova il PDF di ciascuno."
              : `Si scarica da ${ATTESTATO_DAL_LABEL}; fino a ${LEZIONI_ENTRO_LABEL} gli studenti possono completare le lezioni che mancano.`}
          </p>
        </div>
        {selettoreClasse}
      </div>

      {!attestati.lezioni_lette && (
        <p role="status" style={{ background: "#FFF8E6", border: "1px solid #F0D89B", color: "#75570F", borderRadius: 10, padding: "10px 14px", fontSize: 13.5, margin: "12px 0 0" }}>
          Le lezioni non si sono potute leggere: lo stato degli attestati non è disponibile. Riprovi con «Aggiorna».
        </p>
      )}

      <p className="text-sm" style={{ margin: "12px 0 0", color: "var(--text-dark)" }}>
        <strong>{pronti}</strong> {pronti === 1 ? "studente ha" : "studenti hanno"} i requisiti
        {daCompletare > 0 && (
          <>
            . <strong>{daCompletare}</strong> con il progetto consegnato {daCompletare === 1 ? "deve" : "devono"} ancora
            completare delle lezioni
          </>
        )}
        .
      </p>

      {righe.length > 0 && (
        <ul style={{ listStyle: "none", margin: "10px 0 0", padding: 0, border: "1px solid var(--border-color)", borderRadius: 10, overflow: "hidden" }}>
          {righe.map((r, i) => {
            const s = stato(r.attestato);
            const a = r.attestato;
            return (
              <li
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-2"
                style={{ padding: "10px 14px", borderTop: i === 0 ? "none" : "1px solid var(--border-color)", fontSize: 14 }}
              >
                <span style={{ color: "var(--text-dark)" }}>
                  {r.cognome} {r.nome}
                  <span className="text-gray-600"> . {r.classe}</span>
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  {s === "lezioni" && a && quanteMancano(a) > 0 && (
                    <span className="text-sm text-gray-600">
                      {quanteMancano(a) === 1 ? "manca 1 lezione" : `mancano ${quanteMancano(a)} lezioni`}
                    </span>
                  )}
                  <span className="badge" style={COLORI[s].s}>
                    {COLORI[s].t}
                  </span>
                  {s === "pronto" && attestati.aperto && (
                    <a
                      href={`/api/eventi/licei/referente/attestati?iscrizione=${encodeURIComponent(r.id)}`}
                      className="btn-outline"
                      style={{ fontSize: 13, padding: "6px 12px" }}
                    >
                      <i className="fas fa-file-arrow-down" aria-hidden="true" style={{ marginRight: 6 }} />
                      PDF
                      <span className="sr-only"> di {r.nome} {r.cognome}</span>
                    </a>
                  )}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
