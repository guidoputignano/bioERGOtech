import { NextResponse } from "next/server";
import { leggiChiusuraPercorso, liceiAdminClient } from "@/lib/eventi/licei-server";
import { leggiFirmaSondaggio, leggiInvitoSondaggio, registraRispostaSondaggio } from "@/lib/eventi/licei-sondaggio";
import {
  SONDAGGIO_CHIUDE_LABEL,
  sondaggioAperto,
  validaSondaggio,
} from "@/app/eventi/vivere-piu-a-lungo/licei/sondaggio/regole";

/**
 * Le risposte al sondaggio "Che cosa vorresti da noi?". Nessun accesso:
 * vale il link firmato dell'email (`t`), che identifica un solo invito. Le
 * risposte si controllano qui con le stesse regole della pagina; la sezione
 * "Il tuo progetto" vale solo se la squadra ha un progetto consegnato, e lo
 * dice il database, non la richiesta. La chiusura (mercoledi 9 dicembre
 * alle 20, ora di Roma) la decide l'orologio del server.
 *
 * Una risposta per studente, una volta sola: la riga si aggiorna solo se
 * non ha ancora risposte.
 *
 * Nei log, solo l'esito: mai il token, l'invito o le risposte.
 *
 * 404 link non valido, 409 gia risposto, 410 chiuso, 400 risposte da
 * correggere (`campi`: un messaggio per domanda), 503 non ancora pronto.
 */

const NO_CACHE = { "Cache-Control": "private, no-store" };

const risposta = (status: number, corpo: Record<string, unknown>) => NextResponse.json(corpo, { status, headers: NO_CACHE });

const NON_VALIDO = "Il sondaggio si apre dal pulsante dell'email che hai ricevuto, con il link completo.";
const NON_PRONTO = "Il sondaggio non è ancora disponibile: riprova più tardi.";
const GIA_RISPOSTO = "Le tue risposte sono già arrivate: il sondaggio si compila una volta sola.";
const CHIUSO = `Il sondaggio si è chiuso ${SONDAGGIO_CHIUDE_LABEL}. Grazie a chi ha risposto.`;

export async function POST(request: Request) {
  // Prima di tutto l'orologio: dopo la chiusura non si legge nemmeno l'invito.
  if (!sondaggioAperto()) return risposta(410, { error: CHIUSO });

  const body = (await request.json().catch(() => null)) as unknown;
  if (!body || typeof body !== "object" || Array.isArray(body)) return risposta(400, { error: "Richiesta non valida." });
  const { t, risposte } = body as { t?: unknown; risposte?: unknown };

  const id = leggiFirmaSondaggio(typeof t === "string" ? t : null);
  if (!id) return risposta(404, { error: NON_VALIDO });

  const db = liceiAdminClient();
  if (!db) return risposta(500, { error: "Configurazione server mancante." });

  try {
    const letto = await leggiInvitoSondaggio(db, id);
    if (!letto.presente) return risposta(503, { error: NON_PRONTO });
    const invito = letto.invito;
    if (!invito) return risposta(404, { error: NON_VALIDO });
    if (invito.risposto) return risposta(409, { error: GIA_RISPOSTO });
    if ((await leggiChiusuraPercorso(db)).chiusoAt) return risposta(410, { error: CHIUSO });

    const v = validaSondaggio(risposte, { conProgetto: invito.conProgetto });
    if (!v.ok) return risposta(400, { error: "Alcune risposte vanno controllate.", campi: v.errori });

    // Di nuovo l'orologio, subito prima di scrivere: chi ha aperto la
    // pagina alle 19:59 e invia alle 20:01 trova il sondaggio chiuso.
    if (!sondaggioAperto()) return risposta(410, { error: CHIUSO });

    const esito = await registraRispostaSondaggio(db, invito, v.risposte);
    if (esito === "ok") return risposta(200, { ok: true });
    if (esito === "gia_risposto") return risposta(409, { error: GIA_RISPOSTO });
    if (esito === "assente") return risposta(503, { error: NON_PRONTO });
    return risposta(404, { error: NON_VALIDO });
  } catch (err) {
    console.error("Sondaggio licei: risposta non salvata:", err instanceof Error ? err.message : String(err));
    return risposta(500, { error: "Non è stato possibile salvare le risposte: riprova tra qualche minuto." });
  }
}
