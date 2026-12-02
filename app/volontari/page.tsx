import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { VolontariForm } from "./VolontariForm";
import { VOLONTARI_MAX, VOLONTARI_PATH, origineValida } from "@/lib/volontari";

/**
 * «Costruisci con noi»: la Fondazione cerca fino a 8 volontari. La annuncia
 * il Presidente dal palco del 10 dicembre 2026 (slide con il QR, ?da=qr) e
 * la ricordano le email dell'attestato dell'11 (?da=attestato).
 *
 * In italiano come le pagine dell'evento, perche parla a chi c'era. Fuori
 * dal percorso evento di proposito: resta valida anche dopo, e non dipende
 * da ARCHIVE_MODE. Fuori dai motori di ricerca: ci si arriva dal QR e dalle
 * email, e una pagina italiana in un sito inglese confonderebbe l'indice.
 */

export const metadata: Metadata = {
  title: "Costruisci con noi . Volontari . Fondazione bioERGOtech",
  description: `La Fondazione bioERGOtech cerca fino a ${VOLONTARI_MAX} volontari maggiorenni per continuare a costruire percorsi, progetti ed eventi fra biotecnologie e intelligenza artificiale.`,
  alternates: { canonical: VOLONTARI_PATH },
  robots: { index: false, follow: true },
};

const COSA_CERCHIAMO = [
  { icona: "fa-user-check", testo: "Persone maggiorenni: studenti, docenti, ricercatori, professionisti" },
  { icona: "fa-clock", testo: "Qualche ora a settimana, anche online" },
  { icona: "fa-seedling", testo: "Voglia di costruire qualcosa che serve, insieme" },
] as const;

export default async function VolontariPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const origine = origineValida(Array.isArray(sp.da) ? sp.da[0] : sp.da);

  return (
    <>
      <Navbar />
      <div style={{ paddingTop: 100 }} className="bg-light-gray">
        <div className="container mx-auto px-6 py-12">
          <div style={{ maxWidth: 760, margin: "0 auto" }} lang="it">
            <div style={{ marginBottom: 24 }}>
              <span
                style={{
                  fontSize: 11.5,
                  fontWeight: 700,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "var(--primary-dark)",
                }}
              >
                Fondazione bioERGOtech . Volontari
              </span>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mt-3 mb-3">Costruisci con noi</h1>
              <p className="text-lg text-gray-700" style={{ lineHeight: 1.7 }}>
                La Fondazione cerca fino a {VOLONTARI_MAX} volontari che vogliano continuare a costruire con noi i
                prossimi percorsi, progetti ed eventi, fra biotecnologie e intelligenza artificiale.
              </p>
            </div>

            <div className="grid gap-3 md:grid-cols-3" style={{ marginBottom: 22 }}>
              {COSA_CERCHIAMO.map((c) => (
                <div key={c.testo} className="card-sm" style={{ padding: 14 }}>
                  <i className={`fas ${c.icona}`} style={{ color: "var(--primary-dark)", fontSize: 15 }} aria-hidden="true" />
                  <div className="font-semibold text-gray-800" style={{ fontSize: 13.5, marginTop: 7, lineHeight: 1.45 }}>
                    {c.testo}
                  </div>
                </div>
              ))}
            </div>

            <p style={{ fontSize: 14, color: "var(--text-mid)", lineHeight: 1.75, margin: "0 0 22px" }}>
              Compilare richiede pochi minuti. Leggiamo tutte le candidature dopo l&apos;evento e scegliamo al massimo{" "}
              {VOLONTARI_MAX}{" "}persone, in base agli ambiti e al tempo che ciascuno può dedicare; ricontattiamo tutti,
              anche chi non viene scelto. È un&apos;attività di volontariato, senza compenso: chi entra viene iscritto nel
              registro dei volontari della Fondazione, come prevede il Codice del Terzo settore.
            </p>

            <VolontariForm origine={origine} />

            <div
              style={{
                background: "#F7F9FC",
                border: "1px solid var(--border-color)",
                borderRadius: 10,
                padding: "12px 16px",
                fontSize: 13.5,
                color: "var(--text-mid)",
                lineHeight: 1.65,
                marginTop: 22,
              }}
            >
              <strong style={{ color: "var(--text-dark)" }}>Hai meno di 18 anni?</strong>{" "}Il modulo è per i
              maggiorenni, ma la tua curiosità ci interessa: parlane con il Presidente, Guido Putignano, durante
              l&apos;evento, oppure scrivici insieme a un genitore a info@bioergotech.org.
            </div>

            <p style={{ fontSize: 12.5, color: "var(--text-light)", lineHeight: 1.7, marginTop: 22, textAlign: "center" }}>
              Per qualsiasi domanda: info@bioergotech.org
            </p>
          </div>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
