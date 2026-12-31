import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { ARCHIVIO_DOCUMENTI_PATH, DOCUMENTI_PATH, LICEI } from "../../content";
import { NOME_DOCUMENTO, archivioDi, percorsoVersione, type DocumentoStudente } from "../../versioni";

/** I testi che gli studenti dell'edizione 2026 hanno accettato, versione per versione. */
export const metadata: Metadata = {
  title: `Archivio dei documenti, edizione 2026 | ${LICEI.titolo}`,
  description: "Le versioni dell'informativa privacy e del regolamento accettate dagli studenti dell'edizione 2026.",
  alternates: { canonical: ARCHIVIO_DOCUMENTI_PATH },
  robots: { index: false, follow: true },
};

const quando = (iso: string) =>
  new Date(iso).toLocaleString("it-IT", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Rome" });

export default function Page() {
  return (
    <>
      <Navbar />
      <div style={{ paddingTop: "70px" }}>
        <section className="section">
          <div className="container mx-auto px-6 max-w-3xl">
            <span className="badge mb-3" style={{ background: "var(--primary-light)", color: "var(--text-dark)" }}>
              Edizione 2026 conclusa
            </span>
            <h1 className="text-4xl font-bold mb-3 text-gray-800">Archivio dei documenti</h1>
            <p className="text-gray-600 mb-10">
              Le versioni dell&apos;informativa privacy e del regolamento pubblicate durante l&apos;edizione 2026. Per chi
              si è iscritto allora resta agli atti il testo che ha accettato. I testi in vigore sono in{" "}
              <Link href={DOCUMENTI_PATH} className="text-link" style={{ fontWeight: 600 }}>
                Documenti del percorso
              </Link>
              .
            </p>
            {(Object.keys(NOME_DOCUMENTO) as DocumentoStudente[]).map((d) => (
              <div key={d} className="mb-10">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">{NOME_DOCUMENTO[d]}</h2>
                <ul className="list-disc pl-5 space-y-2 text-gray-700">
                  {archivioDi(d).map((v) => (
                    <li key={v.id}>
                      <Link href={percorsoVersione(v)} className="text-link" style={{ fontWeight: 600 }}>
                        Pubblicata il {quando(v.dal)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>
      <SiteFooter />
    </>
  );
}
