import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { EDIZIONE_CONCLUSA } from "@/lib/eventi/licei-edizione";

/** Cella CSV con escaping RFC 4180. */
function csvCell(value: unknown): string {
  const s = value == null ? "" : String(value);
  return `"${s.replace(/"/g, '""')}"`;
}

/**
 * PostgREST restituisce una relazione a-uno a volte come oggetto, a volte
 * come array di un elemento: qui si vuole sempre l'oggetto, o niente.
 */
function unoSolo(v: unknown): Record<string, unknown> | null {
  if (Array.isArray(v)) return (v[0] as Record<string, unknown> | undefined) ?? null;
  if (v && typeof v === "object") return v as Record<string, unknown>;
  return null;
}

type Membro = {
  nome: string | null;
  cognome: string | null;
  classe: string | null;
  squadra_ruolo: string | null;
};

/**
 * Elenco dei capigruppo, per lo staff.
 *
 * Il 10 dicembre solo il capogruppo di ogni squadra passa dalla zona
 * riservata (Via Venezia) per scendere nell'area sotto il palco: questo file
 * e la lista di riscontro per chi e all'ingresso, da tenere allo staff e alla
 * security. Una riga per squadra, ordinata per istituto e poi per squadra, con
 * in testa alla colonna "Componenti" chi scende.
 *
 * E' un export riservato all'admin: raccoglie in un file solo i nomi dei
 * ragazzi di tutti gli istituti, cosa che il resto del pannello tiene diviso
 * per scuola (ogni referente risponde dei propri). Niente email ne altri
 * contatti: chi controlla l'ingresso deve riconoscere una persona, non
 * contattarla.
 */
export async function GET() {
  const guard = await requireAdmin();
  if (guard.error !== null) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }
  const { client } = guard;

  const { data, error } = await client
    .from("licei_squadre")
    .select(
      "nome, codice, stato, licei_adesioni!inner(istituto_denominazione, edizione), licei_progetti(titolo), licei_iscrizioni(nome, cognome, classe, squadra_ruolo)",
    )
    // La zona riservata dell'evento: solo l'edizione conclusa.
    .eq("licei_adesioni.edizione", EDIZIONE_CONCLUSA)
    .eq("stato", "aperta");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const nomePersona = (m: Membro | null): string =>
    m ? `${m.cognome ?? ""} ${m.nome ?? ""}`.trim() : "";

  const righe = ((data ?? []) as Record<string, unknown>[]).map((s) => {
    const istituto =
      (unoSolo(s.licei_adesioni)?.istituto_denominazione as string | undefined) ?? "";
    const titolo = (unoSolo(s.licei_progetti)?.titolo as string | undefined) ?? "";
    const membri = ((s.licei_iscrizioni as Membro[] | null) ?? []).filter(
      (m) => m.squadra_ruolo,
    );
    const capo = membri.find((m) => m.squadra_ruolo === "capo") ?? null;
    // Capogruppo per primo, poi gli altri: cosi la colonna "Componenti" si
    // legge come la squadra, con in testa chi scende dalla zona riservata.
    const ordinati = [
      ...membri.filter((m) => m.squadra_ruolo === "capo"),
      ...membri.filter((m) => m.squadra_ruolo !== "capo"),
    ];
    const componenti = ordinati
      .map((m) => `${nomePersona(m)}${m.classe ? ` (${m.classe})` : ""}`)
      .join("; ");
    return {
      istituto,
      squadra: (s.nome as string | null) ?? "",
      capogruppo: nomePersona(capo),
      classe: capo?.classe ?? "",
      titolo,
      codice: (s.codice as string | null) ?? "",
      componenti,
      n: membri.length,
    };
  });

  righe.sort(
    (a, b) =>
      a.istituto.localeCompare(b.istituto, "it") || a.squadra.localeCompare(b.squadra, "it"),
  );

  const intestazione = [
    "Istituto",
    "Squadra",
    "Capogruppo",
    "Classe",
    "Progetto",
    "Codice squadra",
    "Componenti",
    "N. componenti",
  ];

  const linee = [
    intestazione.map(csvCell).join(","),
    ...righe.map((r) =>
      [r.istituto, r.squadra, r.capogruppo, r.classe, r.titolo, r.codice, r.componenti, r.n]
        .map(csvCell)
        .join(","),
    ),
  ];

  const csv = "﻿" + linee.join("\r\n");
  const date = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="licei-capigruppo-${date}.csv"`,
    },
  });
}
