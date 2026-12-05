import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { codiceFascicolo, oscuraContatti } from "@/lib/eventi/licei-fascicolo";
import {
  AMBITI_PROGETTO,
  CAMPI_PROGETTO,
  CRITERI_LICEI,
  LICEI,
  LICEI_PATH,
  SQUADRA_MAX,
  SQUADRA_MIN,
} from "../../content";
import { StampaDocumento } from "../../StampaDocumento";

/**
 * L'impaginazione del fascicolo anonimo (vedi page.tsx): i progetti arrivano
 * gia scelti, letti e messi nell'ordine del fascicolo.
 */

export const ADMIN_PATH = `${LICEI_PATH}/admin`;

export type ProgettoFascicolo = { id: string; titolo: string | null; ambito: string | null } & Record<
  string,
  string | null
>;

const cella: React.CSSProperties = { border: "1px solid #B8C2CF", padding: "6px 10px", verticalAlign: "top" };

function Righe({ voci }: { voci: string[] }) {
  return (
    <dl className="doc-campi" style={{ margin: "14px 0 0" }}>
      {voci.map((v, i) => (
        <div key={i} className="doc-campo">
          <dt>{v}</dt>
          <dd aria-hidden="true" />
        </div>
      ))}
    </dl>
  );
}

export function FascicoloDocumento({
  progetti,
  mancanti,
  oggi,
}: {
  progetti: ProgettoFascicolo[];
  mancanti: number;
  oggi: string;
}) {
  const totale = CRITERI_LICEI.reduce((s, c) => s + c.punti, 0);

  return (
    <>
      <div className="no-print">
        <Navbar />
      </div>
      <div className="doc-pagina" style={{ paddingTop: "70px" }}>
        <section className="section">
          <div className="container mx-auto px-6 max-w-3xl">
            {/* Solo per lo staff: sul foglio non compare. */}
            <div className="card no-print" style={{ padding: 18, marginBottom: 28, borderLeft: "4px solid var(--primary)" }}>
              <p className="text-sm text-gray-700" style={{ lineHeight: 1.7, margin: 0 }}>
                <strong>Solo per te, non si stampa.</strong> Il fascicolo contiene {progetti.length}{" "}
                {progetti.length === 1 ? "progetto" : "progetti"}, in ordine casuale e senza nomi di studenti, squadre e
                scuole. Dai testi si tolgono in automatico link, email, numeri di telefono e profili social, ma i testi li
                hanno scritti i ragazzi e non tutto si riconosce in automatico: prima di mandarlo scorrilo, e se trovi un
                nome di persona o della scuola, un profilo social o l&apos;indirizzo di un sito, togli quel progetto dal
                fascicolo. Per sapere quale progetto è quale, confronta i titoli con la classifica del pannello.
                {mancanti > 0 && (
                  <>
                    {" "}
                    {mancanti === 1
                      ? "Un progetto scelto non è fra i consegnati e non compare."
                      : `${mancanti} progetti scelti non sono fra i consegnati e non compaiono.`}
                  </>
                )}
              </p>
              <div className="flex flex-wrap items-center gap-3" style={{ marginTop: 12 }}>
                <StampaDocumento etichetta="Stampa o salva in PDF" />
                <Link href={ADMIN_PATH} className="text-sm" style={{ color: "var(--primary-dark)", fontWeight: 600 }}>
                  Torna al pannello
                </Link>
              </div>
            </div>

            {/* ── Presentazione ── */}
            <span className="badge mb-3" style={{ background: "var(--primary-light)", color: "var(--primary-dark)" }}>
              Documento riservato
            </span>
            <h1 className="text-4xl font-bold mb-3 text-gray-800">Seconda lettura dei progetti</h1>
            <p className="text-gray-600 mb-8">
              Fondazione bioERGOtech, percorso «{LICEI.titolo}». Fascicolo del {oggi}.
            </p>

            <div className="prose max-w-none text-gray-700 space-y-8">
              <div className="space-y-3">
                <p>
                  Questo fascicolo raccoglie {progetti.length}{" "}
                  {progetti.length === 1 ? "progetto scritto" : "progetti scritti"} da squadre di studenti del triennio
                  delle scuole superiori di Taranto e provincia. Ogni squadra ha da {SQUADRA_MIN} a {SQUADRA_MAX}{" "}
                  componenti, e ogni progetto risponde alle stesse domande, nello stesso ordine.
                </p>
                <p>
                  Per una lettura imparziale, dai progetti sono stati tolti i nomi degli studenti, delle squadre e delle
                  scuole, oltre a link e contatti. L&apos;ordine è casuale e non corrisponde ad alcuna classifica. I
                  punteggi già assegnati non sono riportati.
                </p>
              </div>

              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-3">Come leggerli</h2>
                <div className="space-y-3">
                  <p>
                    Per ogni progetto trova i sei criteri del bando (art. 7), ciascuno con il suo punteggio massimo,
                    per un totale di {`${totale} punti`}. Il criterio «Qualità della presentazione» riguarda
                    l&apos;esposizione dal palco: sul testo si può solo stimare.
                  </p>
                  <p>In fondo Le chiediamo la Sua top 3, con una o due righe di motivazione per ciascun progetto.</p>
                </div>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14, marginTop: 14 }}>
                  <thead>
                    <tr>
                      <th style={{ ...cella, textAlign: "left" }}>Criterio</th>
                      <th style={{ ...cella, textAlign: "left" }}>Che cosa si valuta</th>
                      <th style={{ ...cella, textAlign: "right", whiteSpace: "nowrap" }}>Punti</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CRITERI_LICEI.map((c) => (
                      <tr key={c.campo}>
                        <td style={{ ...cella, fontWeight: 600 }}>{c.criterio}</td>
                        <td style={cella}>{c.desc}</td>
                        <td style={{ ...cella, textAlign: "right" }}>{c.punti}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-3">Riservatezza</h2>
                <div className="space-y-3">
                  <p>
                    Il fascicolo è riservato alla persona a cui è stato consegnato: La preghiamo di non inoltrarlo, non
                    copiarlo e non condividerlo. I progetti sono stati scritti da studenti, in gran parte minorenni, e
                    le idee che contengono appartengono a loro: non possono essere utilizzate per altri scopi.
                  </p>
                </div>
              </div>
            </div>

            {/* ── I progetti, uno per pagina ── */}
            {progetti.map((p, i) => {
              const codice = codiceFascicolo(i);
              const ambito = AMBITI_PROGETTO.find((a) => a.value === p.ambito)?.label ?? null;
              return (
                <article key={p.id} style={{ breakBefore: "page", marginTop: 56 }}>
                  <hr className="no-print" style={{ border: "none", borderTop: "1px solid var(--border-color)", marginBottom: 32 }} />
                  <span className="badge mb-3" style={{ background: "var(--primary-light)", color: "var(--primary-dark)" }}>
                    Progetto {codice}
                  </span>
                  <h2 className="text-2xl font-bold text-gray-800 mb-2">{oscuraContatti(p.titolo) || "Senza titolo"}</h2>
                  {ambito && <p className="text-gray-600 mb-6">Ambito: {ambito}</p>}

                  <div className="text-gray-700 space-y-8" style={{ marginTop: 18 }}>
                    {CAMPI_PROGETTO.map((c) => (
                      <div key={c.campo}>
                        <h3 className="font-semibold text-gray-800" style={{ fontSize: 15, marginBottom: 6 }}>
                          {c.label}
                        </h3>
                        <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.7, margin: 0 }}>
                          {oscuraContatti(p[c.campo]) || "Non compilato."}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div style={{ breakInside: "avoid", marginTop: 28 }}>
                    <h3 className="font-semibold text-gray-800" style={{ fontSize: 15, marginBottom: 8 }}>
                      Valutazione di {codice}
                    </h3>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                      <tbody>
                        {CRITERI_LICEI.map((k) => (
                          <tr key={k.campo}>
                            <td style={cella}>{k.criterio}</td>
                            <td style={{ ...cella, width: 150, textAlign: "right", whiteSpace: "nowrap" }}>
                              ______ su {k.punti}
                            </td>
                          </tr>
                        ))}
                        <tr>
                          <td style={{ ...cella, fontWeight: 700 }}>Totale</td>
                          <td style={{ ...cella, textAlign: "right", fontWeight: 700, whiteSpace: "nowrap" }}>
                            ______ su {totale}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    <Righe voci={["Note", " "]} />
                  </div>
                </article>
              );
            })}

            {/* ── La top 3 e l'impegno di riservatezza ── */}
            <article style={{ breakBefore: "page", marginTop: 56 }}>
              <hr className="no-print" style={{ border: "none", borderTop: "1px solid var(--border-color)", marginBottom: 32 }} />
              <h2 className="text-2xl font-bold text-gray-800 mb-3">La Sua top 3</h2>
              <p className="text-gray-700" style={{ lineHeight: 1.7 }}>
                Indichi il codice del progetto (da P1 a {codiceFascicolo(Math.max(progetti.length - 1, 0))}) e, in una o
                due righe, perché.
              </p>
              <Righe voci={["1° posto: codice", "Perché", "2° posto: codice", "Perché", "3° posto: codice", "Perché"]} />

              <h2 className="text-xl font-semibold text-gray-800" style={{ marginTop: 40, marginBottom: 10 }}>
                Dichiarazione
              </h2>
              <p className="text-gray-700" style={{ lineHeight: 1.7 }}>
                Dichiaro di non avere legami con le scuole, le squadre e gli studenti del percorso, di mantenere riservati
                i contenuti di questo fascicolo e di non utilizzare le idee dei progetti per altri scopi.
              </p>
              <Righe voci={["Nome e cognome", "Data", "Firma"]} />
            </article>
          </div>
        </section>
      </div>
    </>
  );
}
