"use client";

/**
 * «Il Suo attestato» in cima all'area docenti: l'attestato di
 * partecipazione del referente o del docente del progetto, senza ore. Compare
 * solo dopo l'email dello staff con il link personale, e per chi ne ha
 * diritto: lo decide il server (`mio_attestato` della rotta della console).
 *
 * Registro: "Lei", come il resto della console.
 */

import { ATTESTATO_DOCENTI_CONSOLE, type RuoloAttestatoDocente } from "../attestato/docenti";

export type MioAttestatoDocente = { ruolo: RuoloAttestatoDocente; url: string } | null;

export function MioAttestato({ attestato }: { attestato: MioAttestatoDocente }) {
  if (!attestato) return null;
  const T = ATTESTATO_DOCENTI_CONSOLE;
  return (
    <div className="card" style={{ padding: 22, borderLeft: "4px solid var(--primary)" }}>
      <h2 className="font-semibold text-gray-800 mb-1" style={{ fontSize: 16 }}>
        <i className="fas fa-award" aria-hidden="true" style={{ color: "var(--primary-dark)", marginRight: 8 }} />
        {T.titolo}
      </h2>
      <p className="text-sm text-gray-600" style={{ lineHeight: 1.7, margin: 0 }}>
        {T.testo(attestato.ruolo)}
      </p>
      <div style={{ marginTop: 14 }}>
        <a
          href={attestato.url}
          className="btn-primary"
          style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14 }}
        >
          <i className="fas fa-file-arrow-down" aria-hidden="true" />
          {T.bottone}
        </a>
        <p className="text-sm text-gray-600" style={{ margin: "10px 0 0", lineHeight: 1.6 }}>
          {T.nota}
        </p>
      </div>
    </div>
  );
}
