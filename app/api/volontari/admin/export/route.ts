import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { AREE_VOLONTARIO, PROFILI_VOLONTARIO, TEMPO_VOLONTARIO, etichetta } from "@/lib/volontari";

/**
 * L'elenco delle candidature come volontario, in CSV per Excel (punto e
 * virgola, BOM), solo per lo staff. Le celle sono protette dalle formule
 * come nell'export dell'evento (app/api/eventi/admin/export/route.ts).
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SEP = ";";
const SOLO_TELEFONO = /^\+[\d\s().\/-]+$/;

function cella(valore: unknown): string {
  let s = valore == null ? "" : String(valore);
  if (SOLO_TELEFONO.test(s)) {
    if (/^\+\d+$/.test(s)) s = `${s.slice(0, 3)} ${s.slice(3)}`;
    s = ` ${s}`;
  } else if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

const riga = (valori: unknown[]) => valori.map(cella).join(SEP);

const dataOra = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString("it-IT", { timeZone: "Europe/Rome", dateStyle: "short", timeStyle: "short" })
    : "";

export async function GET() {
  const guard = await requireAdmin();
  if (guard.error !== null) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const { client } = guard;

  const { data, error } = await client
    .from("volontari_candidature")
    .select("created_at, nome, cognome, email, telefono, profilo, organizzazione, aree, tempo, motivazione, origine, stato, note_staff")
    .order("created_at", { ascending: true });
  if (error) {
    const manca = error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache/i.test(error.message);
    return NextResponse.json(
      { error: manca ? "Manca la tabella: esegua la migrazione 20261231700000_volontari_candidature.sql." : error.message },
      { status: manca ? 503 : 500 },
    );
  }

  const linee = [
    riga(["Ricevuta", "Nome", "Cognome", "Email", "Telefono", "Chi è", "Scuola o organizzazione", "Ambiti", "Tempo", "Motivazione", "Arriva da", "Stato", "Note staff"]),
    ...(data ?? []).map((r) =>
      riga([
        dataOra(r.created_at),
        r.nome,
        r.cognome,
        r.email,
        r.telefono,
        etichetta(PROFILI_VOLONTARIO, r.profilo),
        r.organizzazione,
        (r.aree ?? []).map((a: string) => etichetta(AREE_VOLONTARIO, a)).join(", "),
        etichetta(TEMPO_VOLONTARIO, r.tempo),
        r.motivazione,
        r.origine,
        r.stato,
        r.note_staff,
      ]),
    ),
  ];

  const csv = "﻿" + linee.join("\r\n") + "\r\n";
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="candidature-volontari.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
