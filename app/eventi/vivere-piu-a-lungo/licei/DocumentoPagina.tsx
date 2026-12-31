import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { dataDocumento, type Documento } from "./documenti";
import type { ReactNode } from "react";
import { ARCHIVIO_DOCUMENTI_PATH, DOCUMENTI_PATH } from "./content";
import { StampaDocumento } from "./StampaDocumento";

/**
 * Impaginazione comune ai documenti pubblici del percorso (informative,
 * regolamento, moduli da firmare): stessi stili dell'informativa privacy del
 * sito, così chi passa dall'una all'altra non cambia lettura.
 *
 * Ogni pagina si stampa pulita: navbar, footer e banner hanno `no-print`. I
 * documenti da firmare mostrano le righe da compilare, che sullo schermo
 * dicono che cosa serve e sul foglio diventano gli spazi per la firma.
 */
export function DocumentoPagina({
  doc,
  indice = true,
  avviso,
}: {
  doc: Documento;
  indice?: boolean;
  /** Sotto il titolo, anche in stampa: dice che un testo non è più in vigore. */
  avviso?: ReactNode;
}) {
  return (
    <>
      <div className="no-print">
        <Navbar />
      </div>
      <div className="doc-pagina" style={{ paddingTop: "70px" }}>
        <section className="section">
          <div className="container mx-auto px-6 max-w-3xl">
            <span className="badge mb-3" style={{ background: "var(--primary-light)", color: "var(--text-dark)" }}>
              {doc.occhiello}
            </span>
            <h1 className="text-4xl font-bold mb-3 text-gray-800">{doc.titolo}</h1>
            <p className="text-gray-600 mb-4">{doc.intro}</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mb-10">
              <span className="text-sm text-gray-500">Ultimo aggiornamento: {dataDocumento(doc.aggiornato)}</span>
              <StampaDocumento />
            </div>

            {avviso && (
              <div className="mb-10 p-4 rounded-xl text-gray-700" style={{ background: "var(--primary-light)" }}>
                {avviso}
              </div>
            )}

            {doc.video && (
              <figure id="video" className="no-print mb-10" style={{ scrollMarginTop: 96, margin: "0 0 40px" }}>
                <h2 className="text-xl font-semibold text-gray-800 mb-3">{doc.video.titolo}</h2>
                <video
                  controls
                  playsInline
                  preload="none"
                  poster={doc.video.poster}
                  style={{ width: "100%", borderRadius: 12, border: "1px solid var(--border-color)", background: "#1A2332" }}
                >
                  <source src={doc.video.src} type="video/mp4" />
                </video>
                <figcaption className="text-sm text-gray-500 mt-2">{doc.video.nota}</figcaption>
              </figure>
            )}

            {doc.modulo?.campiInizio && <Campi campi={doc.modulo.campiInizio} />}

            <div className="prose max-w-none text-gray-700 space-y-8">
              {doc.sezioni.map((s) => (
                <div key={s.h}>
                  <h2 className="text-xl font-semibold text-gray-800 mb-3">{s.h}</h2>
                  <div className="space-y-3">
                    {s.p?.map((x) => <p key={x}>{x}</p>)}
                    {s.ul && (
                      <ul className="list-disc pl-5 space-y-1">
                        {s.ul.map((x) => <li key={x}>{x}</li>)}
                      </ul>
                    )}
                    {s.dopo?.map((x) => <p key={x}>{x}</p>)}
                  </div>
                </div>
              ))}
            </div>

            {doc.modulo && (
              <div className="mt-10">
                <Campi campi={doc.modulo.campiFine} />
                {doc.modulo.nota && <p className="text-sm text-gray-600">{doc.modulo.nota}</p>}
              </div>
            )}

            {indice && (
              <p className="no-print text-sm text-gray-500 mt-12">
                Tutti i documenti del percorso, con chi li firma e come, sono nella pagina{" "}
                <Link href={DOCUMENTI_PATH} className="text-link" style={{ fontWeight: 600 }}>
                  Documenti del percorso
                </Link>
                .
                {doc.versione && (
                  <>
                    {" "}
                    I testi accettati nel 2026 sono nell&apos;
                    <Link href={ARCHIVIO_DOCUMENTI_PATH} className="text-link" style={{ fontWeight: 600 }}>
                      archivio dell&apos;edizione 2026
                    </Link>
                    .
                  </>
                )}
              </p>
            )}
          </div>
        </section>
      </div>
      <div className="no-print">
        <SiteFooter />
      </div>
    </>
  );
}

/** Le righe da compilare a mano: etichetta e linea, una per riga. */
function Campi({ campi }: { campi: string[] }) {
  return (
    <dl className="doc-campi mb-10">
      {campi.map((c) => (
        <div key={c} className="doc-campo">
          <dt>{c}</dt>
          <dd aria-hidden="true" />
        </div>
      ))}
    </dl>
  );
}
