import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { datiPannelloSondaggio, scriviNomiVisibili } from "@/lib/eventi/licei-sondaggio";
import { chiavePasso } from "@/app/eventi/vivere-piu-a-lungo/licei/smistamento";
import {
  MIGRAZIONE_SONDAGGIO,
  SONDAGGIO_CHIUDE,
  SONDAGGIO_INVIO,
  SONDAGGIO_PROMEMORIA,
} from "@/app/eventi/vivere-piu-a-lungo/licei/sondaggio/regole";

/**
 * Il sondaggio "Che cosa vorresti da noi?", per la scheda «Sondaggio».
 * Solo staff.
 *
 * - GET: prima del podio, solo i totali per domanda (conteggi), mai righe
 *   per studente o per squadra, mai i testi liberi. Dopo che lo staff ha
 *   acceso `sondaggio_nomi_visibili` in licei_config, anche la tabella per
 *   squadra e quella per studente. La regola sta in `datiPannelloSondaggio`
 *   e si decide qui, a ogni richiesta, dal database: il pannello non puo
 *   chiedere di piu.
 * - POST `{ azione: "mostra_nomi", conferma: true }`: accende il flag, dopo
 *   il verbale del podio. `{ azione: "nascondi_nomi" }`: lo spegne. Scrive
 *   solo licei_config.
 */

const NO_CACHE = { "Cache-Control": "private, no-store" };

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error !== null) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const { client } = guard;

  try {
    const dati = await datiPannelloSondaggio(client);
    const { data: config } = await client
      .from("licei_config")
      .select("chiave, valore")
      // Anche le chiavi degli studenti: se partono gli studenti ma l'avviso ai
      // referenti o il riepilogo allo staff no, il passo resta da rifare, ma
      // l'invito agli studenti e gia arrivato e il pannello lo deve dire.
      .in("chiave", [
        chiavePasso("sondaggio"),
        "auto_sondaggio_studenti",
        chiavePasso("sondaggio_promemoria"),
        "auto_sondaggio_promemoria_studenti",
      ]);
    const valore = (k: string) => (config ?? []).find((r) => r.chiave === k)?.valore || null;
    return NextResponse.json(
      {
        ...dati,
        migrazione: MIGRAZIONE_SONDAGGIO,
        date: { invio: SONDAGGIO_INVIO, promemoria: SONDAGGIO_PROMEMORIA, chiude: SONDAGGIO_CHIUDE },
        inviato_at: valore(chiavePasso("sondaggio")) ?? valore("auto_sondaggio_studenti"),
        promemoria_at: valore(chiavePasso("sondaggio_promemoria")) ?? valore("auto_sondaggio_promemoria_studenti"),
      },
      { headers: NO_CACHE },
    );
  } catch (err) {
    console.error("Sondaggio licei admin:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "Lettura del sondaggio non riuscita." }, { status: 500, headers: NO_CACHE });
  }
}

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard.error !== null) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const { client, chiamante } = guard;
  const body = (await request.json().catch(() => ({}))) as { azione?: unknown; conferma?: unknown };

  try {
    if (body.azione === "mostra_nomi") {
      if (body.conferma !== true) {
        return NextResponse.json({ error: "Serve la conferma: solo dopo il verbale del podio." }, { status: 400, headers: NO_CACHE });
      }
      await scriviNomiVisibili(client, true, chiamante.id);
      return NextResponse.json({ success: true, nomi_visibili: true }, { headers: NO_CACHE });
    }
    if (body.azione === "nascondi_nomi") {
      await scriviNomiVisibili(client, false, chiamante.id);
      return NextResponse.json({ success: true, nomi_visibili: false }, { headers: NO_CACHE });
    }
  } catch (err) {
    console.error("Sondaggio licei admin, flag:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "Modifica non riuscita." }, { status: 500, headers: NO_CACHE });
  }
  return NextResponse.json({ error: "Azione non riconosciuta." }, { status: 400, headers: NO_CACHE });
}
