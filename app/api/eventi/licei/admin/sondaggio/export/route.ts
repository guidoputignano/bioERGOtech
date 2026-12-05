import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { datiPannelloSondaggio, righeCsvSondaggio } from "@/lib/eventi/licei-sondaggio";

/**
 * Le risposte al sondaggio in CSV, una riga per studente con nome, istituto,
 * classe e squadra. Solo staff, e solo dopo che lo staff ha acceso
 * `sondaggio_nomi_visibili` in licei_config (dopo il verbale del podio):
 * prima risponde 403, qualunque cosa chieda il pannello.
 *
 * I testi li scrivono gli studenti: una cella che comincia con = + - @
 * verrebbe letta come formula dal foglio di calcolo, e prende un apostrofo
 * davanti.
 */
function cella(value: unknown): string {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

const NO_CACHE = { "Cache-Control": "private, no-store" };

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error !== null) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const { client } = guard;

  try {
    const dati = await datiPannelloSondaggio(client);
    if (!dati.disponibile) {
      return NextResponse.json({ error: "Il sondaggio non è ancora disponibile: manca la migrazione." }, { status: 503, headers: NO_CACHE });
    }
    if (!dati.nomi_visibili) {
      return NextResponse.json(
        { error: "Le risposte con i nomi si esportano solo dopo il verbale del podio." },
        { status: 403, headers: NO_CACHE },
      );
    }
    const csv = "﻿" + righeCsvSondaggio(dati.studenti).map((r) => r.map(cella).join(",")).join("\r\n");
    const data = new Date().toISOString().slice(0, 10);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="licei-sondaggio-${data}.csv"`,
        ...NO_CACHE,
      },
    });
  } catch (err) {
    console.error("Sondaggio licei export:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "Esportazione non riuscita." }, { status: 500, headers: NO_CACHE });
  }
}
