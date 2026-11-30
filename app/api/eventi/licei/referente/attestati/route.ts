import { NextResponse } from "next/server";
import { requireDocente } from "@/lib/eventi/licei-server";
import { attestatoDi, datiPdf, nomeFileAttestato, rispostaPdf } from "@/lib/eventi/licei-attestato";
import { ErroreStampaAttestato, generaAttestatoPdf } from "@/lib/eventi/attestato/pdf";
import { ATTESTATO_DAL_LABEL, attestatoAperto } from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/regole";

/**
 * L'attestato di uno studente del proprio istituto, per il referente e i
 * docenti del progetto (`?iscrizione=<id>`). Il filtro sull'istituto del
 * docente e la vera guardia: un id di un'altra scuola non si trova.
 */

export const runtime = "nodejs";

const NO_CACHE = { "Cache-Control": "private, no-store" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NON_TROVATO = "Studente non trovato fra i confermati del suo istituto.";
const errore = (status: number, error: string) => NextResponse.json({ error }, { status, headers: NO_CACHE });

export async function GET(request: Request) {
  const guard = await requireDocente();
  if (guard.error !== null) return errore(guard.status, guard.error);
  const { client, ctx } = guard;
  const id = new URL(request.url).searchParams.get("iscrizione") ?? "";
  if (!UUID.test(id)) return errore(404, NON_TROVATO);
  if (!attestatoAperto()) return errore(403, `Gli attestati si possono scaricare da ${ATTESTATO_DAL_LABEL}.`);
  try {
    const r = await attestatoDi(client, id, { adesioneId: ctx.adesione.id });
    if (!r || r.stato.iscrizione_ok === false) return errore(404, NON_TROVATO);
    if (r.stato.idoneo === null) return errore(503, "Non riusciamo a generare l'attestato in questo momento: riprovi tra qualche minuto.");
    const dati = datiPdf(r);
    if (!dati) return errore(409, "Per questo studente non risultano tutti i requisiti dell'attestato.");
    return rispostaPdf(generaAttestatoPdf(dati), nomeFileAttestato(r));
  } catch (err) {
    if (err instanceof ErroreStampaAttestato) {
      return errore(409, "Il nome di questo studente contiene caratteri che l'attestato non riesce a stampare: scriva a info@bioergotech.org e lo prepariamo noi.");
    }
    console.error("Attestato licei (docente):", err instanceof Error ? err.message : String(err));
    return errore(500, "Non riusciamo a generare l'attestato in questo momento: riprovi tra qualche minuto.");
  }
}
