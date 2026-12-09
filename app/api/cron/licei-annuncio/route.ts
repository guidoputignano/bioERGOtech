import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import type { SupabaseClient } from "@supabase/supabase-js";
import { eventoAdminClient } from "@/lib/eventi/evento-server";
import {
  ANNUNCIO_AUTOMATICO,
  descriviEsito,
  inviaCampagna,
  oggiRoma,
  type CampagnaId,
} from "@/lib/eventi/evento-comunicazioni";

/**
 * Il cron delle 8:35 di giovedì 10 dicembre (7:35 UTC, vedi vercel.json):
 * manda la sorpresa alle squadre del percorso dei licei, una dopo l'altra:
 *
 * - ai finalisti: a ogni componente confermato delle squadre finaliste;
 * - alle altre squadre: a ogni componente confermato, il grazie.
 *
 * Le regole sono in lib/eventi/licei-annunci.ts e valgono anche qui: niente
 * prima delle 8:30, niente se i finalisti designati nel pannello non sono
 * esattamente quelli del palco, e l'email alle altre squadre solo dopo quella
 * ai finalisti. Ognuna ha la sua chiave in licei_config, la stessa del
 * bottone del pannello: se lo staff l'ha già mandata a mano il cron non la
 * rimanda, e un nuovo tentativo di Vercel non manda email doppie.
 *
 * Gli altri giorni non fa niente e dice perché. Se un invio è bloccato o
 * fallisce risponde 500, così il giro risulta fallito anche nel pannello dei
 * cron di Vercel; lo staff lo vede anche nel pannello e può premere il
 * bottone. Senza CRON_SECRET la rotta resta chiusa.
 */
export const dynamic = "force-dynamic";
export const maxDuration = 300;

type EsitoGiro = { fallito: boolean; corpo: Record<string, unknown> };

/** Una delle due email: non lancia mai, l'esito dice com'è andata. */
async function giro(db: SupabaseClient, resend: Resend, campagna: CampagnaId, nome: string): Promise<EsitoGiro> {
  try {
    const r = await inviaCampagna(db, resend, campagna, { autore: null, origine: "cron" });
    switch (r.stato) {
      case "gia_inviata":
        return { fallito: false, corpo: { stato: "saltato", motivo: "Già inviata.", inviato_at: r.inviato_at } };
      case "inviata":
        console.log(`Licei ${nome} (cron): inviata, ${descriviEsito(r.esito)}.`);
        return { fallito: false, corpo: { stato: "inviato", inviato_at: r.inviato_at, esito: r.esito } };
      case "bloccata":
        console.error(`Licei ${nome} (cron): bloccata (${r.tipo}). Va mandata a mano dal pannello, se è il caso.`);
        return { fallito: true, corpo: { stato: "bloccato", tipo: r.tipo, motivo: r.messaggio } };
      case "prenotazione_fallita":
        return {
          fallito: true,
          corpo: { stato: "non_inviato", motivo: "Prenotazione dell'invio non riuscita: non è partito niente." },
        };
      case "nessuna_partita":
        return {
          fallito: true,
          corpo: { stato: "non_inviato", motivo: "Nessuna email è partita: si può riprovare dal pannello.", esito: r.esito },
        };
    }
  } catch (err) {
    console.error(`Licei ${nome} (cron): giro non riuscito:`, err instanceof Error ? err.message : err);
    return { fallito: true, corpo: { stato: "non_inviato", motivo: "Giro non riuscito: nessuna email è partita." } };
  }
}

export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret) {
    console.error("CRON_SECRET non configurato: cron rifiutato.");
    return NextResponse.json({ error: "Cron not configured" }, { status: 503 });
  }
  if (req.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const oggi = oggiRoma();
  if (oggi !== ANNUNCIO_AUTOMATICO.dal) {
    return NextResponse.json({
      annuncio: "saltato",
      motivo: oggi < ANNUNCIO_AUTOMATICO.dal ? "Troppo presto: l'annuncio è il 10 dicembre." : "La giornata del 10 dicembre è passata.",
      oggi,
    });
  }

  if (!process.env.RESEND_API_KEY) {
    console.error("Licei annuncio (cron): RESEND_API_KEY mancante, email non inviate.");
    return NextResponse.json({ error: "RESEND_API_KEY mancante" }, { status: 500 });
  }
  const db = eventoAdminClient();
  if (!db) {
    console.error("Licei annuncio (cron): configurazione Supabase mancante, email non inviate.");
    return NextResponse.json({ error: "Configurazione server mancante." }, { status: 500 });
  }
  const resend = new Resend(process.env.RESEND_API_KEY);

  // Prima i finalisti, poi gli altri: la seconda controlla da sola che la
  // prima sia partita, e altrimenti resta ferma.
  const finalisti = await giro(db, resend, "annuncio_finalisti", "annuncio finalisti");
  const altri = await giro(db, resend, "annuncio_non_finalisti", "annuncio non finalisti");

  return NextResponse.json(
    { oggi, annuncio_finalisti: finalisti.corpo, annuncio_non_finalisti: altri.corpo },
    { status: finalisti.fallito || altri.fallito ? 500 : 200 },
  );
}
