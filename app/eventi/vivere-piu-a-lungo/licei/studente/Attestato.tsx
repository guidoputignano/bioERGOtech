"use client";

/**
 * «Il tuo attestato» nell'area dello studente: a che punto sono i requisiti
 * e, dall'apertura, il pulsante per scaricare il PDF. I dati arrivano dalla
 * rotta della squadra (`attestato`), calcolati sul server con la stessa
 * regola delle email e della console dei docenti.
 *
 * Chi non puo piu averlo (scuola che non partecipa, progetto non
 * consegnato) legge una frase sola, senza un elenco di requisiti mancati.
 */

import Link from "next/link";
import {
  ATTESTATO_DAL_LABEL,
  LEZIONI_ENTRO_LABEL,
  ORE_ATTESTATO,
  type StatoAttestato,
} from "../attestato/regole";

export type AttestatoStudente = StatoAttestato & {
  aperto: boolean;
  url: string | null;
  /** Solo per la scuola con la consegna tardiva: entro quando consegnare il progetto. */
  consegna_entro?: string | null;
  /** Solo per la scuola con la consegna tardiva: il suo termine, a parole ("il 10 dicembre"). */
  termine_consegna?: string | null;
};

/** "★" e la lezione di chiusura del corso: a parole. */
const nomeLezione = (n: string) => (n === "★" ? "la lezione di chiusura" : n);

const BOX = { marginTop: 14, borderRadius: 10, padding: "12px 16px", fontSize: 14, lineHeight: 1.6 } as const;
const VERDE = { ...BOX, background: "#ECFAF6", border: "1px solid #B4E3D8", color: "#08594A" } as const;
const NEUTRO = { ...BOX, background: "var(--bg-light)", border: "1px solid var(--border-color)", color: "var(--text-mid)" } as const;

export function AttestatoCard({ attestato: a }: { attestato: AttestatoStudente }) {
  const mancanti = a.lezioni_mancanti.length + (a.indirizzo === false ? 1 : 0);

  let corpo: React.ReactNode;
  if (!a.iscrizione_ok) {
    corpo = (
      <p role="status" style={NEUTRO}>
        Il tuo istituto non risulta più fra le scuole che partecipano al percorso, quindi l&apos;attestato non si può
        rilasciare. Per chiarimenti parlane con il tuo docente referente o scrivi a info@bioergotech.org.
      </p>
    );
  } else if (!a.progetto_ok && a.consegna_entro) {
    corpo = (
      <p role="status" style={NEUTRO}>
        Per l&apos;attestato serve anche il progetto della tua squadra: potete consegnarlo da questa pagina entro{" "}
        <strong>{a.consegna_entro}</strong>. Se non hai ancora una squadra, puoi crearne una qui sotto, anche da solo.
      </p>
    );
  } else if (!a.progetto_ok) {
    corpo = (
      <p role="status" style={NEUTRO}>
        Per la tua squadra non risulta un progetto consegnato entro {a.termine_consegna ?? "il 25 novembre"}, quindi
        l&apos;attestato del percorso non è previsto. Se pensi che sia un errore, parlane con il tuo docente referente o scrivi a info@bioergotech.org.
      </p>
    );
  } else if (a.aperto && a.idoneo && a.url) {
    corpo = (
      <div style={{ marginTop: 14 }}>
        <a href={a.url} className="btn-primary" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14 }}>
          <i className="fas fa-file-arrow-down" aria-hidden="true" />
          Scarica l&apos;attestato (PDF)
        </a>
        <p className="text-sm text-gray-600" style={{ margin: "10px 0 0", lineHeight: 1.6 }}>
          Puoi consegnarlo alla tua scuola per il riconoscimento delle ore. Scaricalo e conservalo: dopo la chiusura del
          percorso non sarà più disponibile sul sito.
        </p>
      </div>
    );
  } else if (a.idoneo) {
    corpo = (
      <p role="status" style={VERDE}>
        Hai tutti i requisiti: l&apos;attestato si scarica da qui da <strong>{ATTESTATO_DAL_LABEL}</strong>, e potrai
        consegnarlo alla tua scuola per il riconoscimento delle ore.
      </p>
    );
  } else if (a.lezioni_ok === null) {
    corpo = (
      <p role="status" style={NEUTRO}>
        Non riusciamo a leggere le tue lezioni in questo momento: riprova più tardi. Se il problema resta, scrivi a
        info@bioergotech.org.
      </p>
    );
  } else {
    corpo = (
      <div style={{ marginTop: 14, fontSize: 14, lineHeight: 1.6, color: "var(--text-mid)" }}>
        <p style={{ margin: 0 }}>
          <i className="fas fa-circle-check" aria-hidden="true" style={{ color: "#0A7A66", marginRight: 8 }} />
          La tua squadra ha consegnato il progetto.
        </p>
        <p style={{ margin: "6px 0 0" }}>
          <i className="fas fa-circle-xmark" aria-hidden="true" style={{ color: "#8A6100", marginRight: 8 }} />
          <strong style={{ color: "var(--text-dark)" }}>
            {mancanti === 1 ? "Ti manca una lezione" : `Ti mancano ${mancanti} lezioni`}
          </strong>
          {!a.aperto && <>: {mancanti === 1 ? "completala" : "completale"} entro {LEZIONI_ENTRO_LABEL}</>}.{" "}
          {a.lezioni_mancanti.length > 0 && <>Da completare: {a.lezioni_mancanti.map(nomeLezione).join(", ")}. </>}
          {a.indirizzo === false && (
            <>{a.lezioni_mancanti.length > 0 ? "Serve anche" : "Serve"} una delle lezioni di indirizzo (4.1, 4.2 o 4.3). </>
          )}
          <Link href="/courses/agentic-ai" style={{ color: "var(--primary-dark)", fontWeight: 600 }}>
            Vai alle lezioni
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ padding: 22, borderLeft: "4px solid var(--primary)" }}>
      <h2 className="font-semibold text-gray-800 mb-1" style={{ fontSize: 16 }}>
        <i className="fas fa-award" aria-hidden="true" style={{ color: "var(--primary-dark)", marginRight: 8 }} />
        Il tuo attestato
      </h2>
      <p className="text-sm text-gray-600" style={{ lineHeight: 1.7, margin: 0 }}>
        La Fondazione bioERGOtech, con SafesPro, rilascia un attestato di partecipazione di {ORE_ATTESTATO} ore a chi ha
        completato le lezioni del percorso (le 18 comuni e almeno una di indirizzo) e fa parte di una squadra che ha
        consegnato il progetto.
      </p>
      {corpo}
    </div>
  );
}
