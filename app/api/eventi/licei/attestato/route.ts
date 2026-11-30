import { NextResponse } from "next/server";
import { liceiAdminClient } from "@/lib/eventi/licei-server";
import { attestatoDi, datiPdf, leggiLinkAttestato, nomeFileAttestato, rispostaPdf } from "@/lib/eventi/licei-attestato";
import { generaAttestatoPdf } from "@/lib/eventi/attestato/pdf";
import { ATTESTATO_DAL_LABEL, attestatoAperto } from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/regole";

/**
 * L'attestato dal link personale dell'email del rilascio (`?t=`): niente
 * accesso, vale la firma del link, che identifica una sola iscrizione.
 *
 * Non guarda la chiusura del percorso: dopo che lo staff spegne gli accessi
 * il link funziona ancora, finche i dati del percorso non vengono
 * cancellati. Il PDF si genera ogni volta e non si conserva.
 */

export const runtime = "nodejs";

const NO_CACHE = { "Cache-Control": "private, no-store" };
const errore = (status: number, error: string) => NextResponse.json({ error }, { status, headers: NO_CACHE });

export async function GET(request: Request) {
  const id = leggiLinkAttestato(new URL(request.url).searchParams.get("t"));
  if (!id) return errore(404, "Il link non è valido. L'attestato si scarica dal pulsante dell'email.");
  if (!attestatoAperto()) return errore(403, `L'attestato si può scaricare da ${ATTESTATO_DAL_LABEL}.`);
  const db = liceiAdminClient();
  if (!db) return errore(500, "Configurazione server mancante.");
  try {
    const r = await attestatoDi(db, id);
    if (!r) return errore(404, "Questo attestato non è più disponibile.");
    if (r.stato.idoneo === null) return errore(503, "Non riusciamo a generare l'attestato in questo momento: riprova tra qualche minuto.");
    const dati = datiPdf(r);
    if (!dati) return errore(403, "Per questa iscrizione non risulta un attestato.");
    return rispostaPdf(generaAttestatoPdf(dati), nomeFileAttestato(r));
  } catch (err) {
    console.error("Attestato licei (link):", err instanceof Error ? err.message : String(err));
    return errore(500, "Non riusciamo a generare l'attestato in questo momento: riprova tra qualche minuto.");
  }
}
