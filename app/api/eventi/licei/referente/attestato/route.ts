import { NextResponse } from "next/server";
import { requireDocente } from "@/lib/eventi/licei-server";
import { datiPdfDocente, mioAttestatoDocente, nomeFileAttestatoDocente } from "@/lib/eventi/licei-attestato-docenti";
import { rispostaPdf } from "@/lib/eventi/licei-attestato";
import { ErroreStampaAttestato, generaAttestatoDocentePdf } from "@/lib/eventi/attestato/pdf";

/**
 * L'attestato di partecipazione di chi guarda l'area docenti: il referente
 * o un docente del progetto, per se stesso. Dopo l'email dello staff, e
 * finche l'accesso e attivo (`requireDocente` si chiude con il percorso);
 * dopo resta il link personale dell'email. Senza ore: vedi
 * app/eventi/vivere-piu-a-lungo/licei/attestato/docenti.ts.
 */

export const runtime = "nodejs";

const NO_CACHE = { "Cache-Control": "private, no-store" };
const errore = (status: number, error: string) => NextResponse.json({ error }, { status, headers: NO_CACHE });

export async function GET() {
  const guard = await requireDocente();
  if (guard.error !== null) return errore(guard.status, guard.error);
  const { client, ctx } = guard;
  try {
    const r = await mioAttestatoDocente(client, ctx);
    if (!r) return errore(404, "Per il suo account non risulta un attestato di partecipazione.");
    const dati = datiPdfDocente(r);
    if (!dati) return errore(503, "Non riusciamo a generare l'attestato in questo momento: riprovi tra qualche minuto.");
    return rispostaPdf(generaAttestatoDocentePdf(dati), nomeFileAttestatoDocente(r));
  } catch (err) {
    if (err instanceof ErroreStampaAttestato) {
      return errore(409, "Il suo nome contiene caratteri che l'attestato non riesce a stampare: scriva a info@bioergotech.org e lo prepariamo noi.");
    }
    console.error("Attestato licei (docente, per se):", err instanceof Error ? err.message : String(err));
    return errore(500, "Non riusciamo a generare l'attestato in questo momento: riprovi tra qualche minuto.");
  }
}
