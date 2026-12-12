import { liceiAdminClient } from "@/lib/eventi/licei-server";
import {
  attestatoDocenteDi,
  datiPdfDocente,
  leggiLinkAttestatoDocente,
  nomeFileAttestatoDocente,
} from "@/lib/eventi/licei-attestato-docenti";
import { rispostaPdf } from "@/lib/eventi/licei-attestato";
import { ErroreStampaAttestato, generaAttestatoDocentePdf } from "@/lib/eventi/attestato/pdf";

/**
 * L'attestato di un docente dal link personale dell'email (`?t=`): niente
 * accesso, vale la firma del link, che identifica una sola persona in un
 * solo ruolo (chiave diversa da quella degli studenti).
 *
 * Come il link degli studenti non guarda la chiusura del percorso: dopo che
 * lo staff spegne gli accessi il link funziona ancora, finche i dati del
 * percorso non vengono cancellati. Il PDF si genera ogni volta e non si
 * conserva.
 */

export const runtime = "nodejs";

// Il link si apre nel browser: un errore in testo semplice, non in JSON. Registro: "Lei".
const errore = (status: number, testo: string) =>
  new Response(testo, { status, headers: { "Cache-Control": "private, no-store", "Content-Type": "text/plain; charset=utf-8" } });

export async function GET(request: Request) {
  const chi = leggiLinkAttestatoDocente(new URL(request.url).searchParams.get("t"));
  if (!chi) return errore(404, "Il link non è valido o è incompleto. Può scaricare l'attestato anche dall'area docenti, finché l'accesso è attivo, oppure scrivere a info@bioergotech.org.");
  const db = liceiAdminClient();
  if (!db) return errore(500, "Configurazione server mancante.");
  try {
    const r = await attestatoDocenteDi(db, chi.ruolo, chi.id);
    if (!r) return errore(404, "Questo attestato non è più disponibile.");
    const dati = datiPdfDocente(r);
    if (!dati) return errore(503, "Non riusciamo a generare l'attestato in questo momento: riprovi tra qualche minuto.");
    return rispostaPdf(generaAttestatoDocentePdf(dati), nomeFileAttestatoDocente(r));
  } catch (err) {
    if (err instanceof ErroreStampaAttestato) {
      return errore(409, "Il suo nome contiene caratteri che l'attestato non riesce a stampare: scriva a info@bioergotech.org e lo prepariamo noi.");
    }
    console.error("Attestato licei docente (link):", err instanceof Error ? err.message : String(err));
    return errore(500, "Non riusciamo a generare l'attestato in questo momento: riprovi tra qualche minuto.");
  }
}
