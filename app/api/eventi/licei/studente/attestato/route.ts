import { NextResponse } from "next/server";
import { requireStudente } from "@/lib/eventi/licei-server";
import { attestatoDi, datiPdf, nomeFileAttestato, rispostaPdf } from "@/lib/eventi/licei-attestato";
import { ErroreStampaAttestato, generaAttestatoPdf } from "@/lib/eventi/attestato/pdf";
import { ATTESTATO_DAL_LABEL, attestatoAperto } from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/regole";

/** L'attestato dello studente che ha fatto l'accesso, dalla sua area. */

export const runtime = "nodejs";

const NO_CACHE = { "Cache-Control": "private, no-store" };
const errore = (status: number, error: string) => NextResponse.json({ error }, { status, headers: NO_CACHE });

export async function GET() {
  const guard = await requireStudente();
  if (guard.error !== null) return errore(guard.status, guard.error);
  const { client, ctx } = guard;
  if (!attestatoAperto()) return errore(403, `Il tuo attestato si potrà scaricare da ${ATTESTATO_DAL_LABEL}.`);
  try {
    const r = await attestatoDi(client, ctx.iscrizione.id);
    if (!r) return errore(404, "Iscrizione non trovata.");
    if (r.stato.idoneo === null) return errore(503, "Non riusciamo a generare l'attestato in questo momento: riprova tra qualche minuto.");
    const dati = datiPdf(r);
    if (!dati) return errore(403, "Non risultano ancora tutti i requisiti per l'attestato.");
    return rispostaPdf(generaAttestatoPdf(dati), nomeFileAttestato(r));
  } catch (err) {
    if (err instanceof ErroreStampaAttestato) {
      return errore(409, "Il tuo nome contiene caratteri che l'attestato non riesce a stampare: scrivi a info@bioergotech.org e lo prepariamo noi.");
    }
    console.error("Attestato licei (studente):", err instanceof Error ? err.message : String(err));
    return errore(500, "Non riusciamo a generare l'attestato in questo momento: riprova tra qualche minuto.");
  }
}
