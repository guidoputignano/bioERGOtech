import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import {
  attestatiStudenti,
  attestatoDi,
  classeLeggibile,
  codiceAttestato,
  datiPdf,
  istitutoLeggibile,
  nomeFileAttestato,
  rispostaPdf,
} from "@/lib/eventi/licei-attestato";
import { ErroreStampaAttestato, generaAttestatoDocentePdf, generaAttestatoPdf } from "@/lib/eventi/attestato/pdf";
import {
  attestatiDocenti,
  attestatoDocenteDi,
  codiceAttestatoDocente,
  datiPdfDocente,
  nomeFileAttestatoDocente,
} from "@/lib/eventi/licei-attestato-docenti";
import {
  CHIAVE_AVVISO_ATTESTATO_DOCENTI,
  RUOLO_ATTESTATO_DOCENTE,
} from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/docenti";
import { chiavePasso } from "@/app/eventi/vivere-piu-a-lungo/licei/smistamento";
import {
  ATTESTATO_DAL,
  ORE_ATTESTATO,
  attestatoAperto,
} from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/regole";

/**
 * Gli attestati per lo staff.
 *
 * - GET: i numeri (chi ne ha diritto, a chi mancano le lezioni o il
 *   progetto), lo stato degli invii automatici.
 * - GET `?csv=1`: l'elenco di chi ne ha diritto, per le scuole e per la
 *   Fondazione: da esportare prima della cancellazione dei dati del percorso.
 * - GET `?anteprima=1`: un attestato con dati di esempio.
 * - GET `?iscrizione=<id>`: l'attestato di uno studente, anche prima
 *   dell'apertura, per un controllo.
 *
 * I docenti (attestato senza ore, app/eventi/vivere-piu-a-lungo/licei/
 * attestato/docenti.ts):
 * - GET `?anteprima=referente` e `?anteprima=docente`: con dati di esempio.
 * - GET `?referente=<adesione>` e `?docente=<id>`: l'attestato di una
 *   persona, anche prima dell'email, per un controllo.
 * - GET `?csv=docenti`: l'elenco dei docenti con l'attestato.
 * - Nella GET senza parametri, `docenti`: quanti per ruolo, e quando e
 *   partita l'email (da allora lo vede anche l'area docenti).
 */

export const runtime = "nodejs";

const NO_CACHE = { "Cache-Control": "private, no-store" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Una cella CSV: le celle che cominciano con = + - @ prendono un apostrofo (formule). */
function cella(value: unknown): string {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(request: Request) {
  const guard = await requireAdmin();
  if (guard.error !== null) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }
  const { client } = guard;
  const q = new URL(request.url).searchParams;

  try {
    if (q.get("anteprima") === "1") {
      const pdf = generaAttestatoPdf({
        nome: "Giulia Rossi",
        classe: "Classe 4ª B",
        istituto: "Liceo Scientifico di esempio, Taranto",
        progetto: "Un sensore per l'acqua",
        finalista: false,
        lezioni: 21,
        codice: "BIA-2026-ESEMPI",
      });
      return rispostaPdf(pdf, "Attestato-anteprima.pdf");
    }
    const ruoloAnteprima = q.get("anteprima");
    if (ruoloAnteprima === "referente" || ruoloAnteprima === "docente") {
      const pdf = generaAttestatoDocentePdf({
        nome: ruoloAnteprima === "referente" ? "Maria Bianchi" : "Paolo Verdi",
        ruolo: ruoloAnteprima,
        istituto: "Liceo Scientifico di esempio, Taranto",
        studenti: 24,
        progetti: 3,
        codice: "BIA-2026-DOC-ESEMPI",
      });
      return rispostaPdf(pdf, `Attestato-anteprima-${ruoloAnteprima}.pdf`);
    }

    for (const ruolo of ["referente", "docente"] as const) {
      const idDocente = q.get(ruolo);
      if (idDocente === null) continue;
      if (!UUID.test(idDocente)) return NextResponse.json({ error: "Identificativo non valido." }, { status: 400, headers: NO_CACHE });
      const r = await attestatoDocenteDi(client, ruolo, idDocente);
      if (!r) return NextResponse.json({ error: "Per questa persona non risulta un attestato." }, { status: 404, headers: NO_CACHE });
      const dati = datiPdfDocente(r);
      if (!dati) return NextResponse.json({ error: "Codice non generabile: manca SUPABASE_SERVICE_ROLE_KEY." }, { status: 503, headers: NO_CACHE });
      return rispostaPdf(generaAttestatoDocentePdf(dati), nomeFileAttestatoDocente(r));
    }

    if (q.get("csv") === "docenti") {
      const intestazione = ["Istituto", "Ruolo", "Cognome", "Nome", "Studenti confermati", "Progetti consegnati", "Codice attestato"];
      const corpo = (await attestatiDocenti(client))
        .sort(
          (a, b) =>
            istitutoLeggibile(a).localeCompare(istitutoLeggibile(b), "it") ||
            (a.ruolo === b.ruolo ? 0 : a.ruolo === "referente" ? -1 : 1) ||
            a.cognome.localeCompare(b.cognome, "it"),
        )
        .map((r) => [
          istitutoLeggibile(r),
          RUOLO_ATTESTATO_DOCENTE[r.ruolo],
          r.cognome,
          r.nome,
          r.studenti,
          r.progetti,
          codiceAttestatoDocente(r) ?? "",
        ]);
      const csv = "\ufeff" + [intestazione, ...corpo].map((r) => r.map(cella).join(",")).join("\r\n");
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="licei-attestati-docenti-${new Date().toISOString().slice(0, 10)}.csv"`,
          "Cache-Control": "private, no-store",
        },
      });
    }

    const id = q.get("iscrizione");
    if (id) {
      if (!UUID.test(id)) return NextResponse.json({ error: "Iscrizione non valida." }, { status: 400, headers: NO_CACHE });
      const r = await attestatoDi(client, id);
      if (!r) return NextResponse.json({ error: "Iscrizione non trovata." }, { status: 404, headers: NO_CACHE });
      const dati = datiPdf(r);
      if (!dati) return NextResponse.json({ error: "Per questa iscrizione non risultano tutti i requisiti.", stato: r.stato }, { status: 409, headers: NO_CACHE });
      return rispostaPdf(generaAttestatoPdf(dati), nomeFileAttestato(r));
    }

    const [{ lezioni_lette, righe }, docenti] = await Promise.all([
      attestatiStudenti(client),
      // Senza i docenti la scheda resta utile: lo dice con null.
      q.get("csv") ? Promise.resolve(null) : attestatiDocenti(client).catch((err) => {
        console.error("Attestati licei admin, docenti:", err instanceof Error ? err.message : String(err));
        return null;
      }),
    ]);

    if (q.get("csv") === "1") {
      // Senza lezioni lette l'elenco sarebbe vuoto, e sembrerebbe vero.
      if (!lezioni_lette) {
        return NextResponse.json(
          { error: "Le lezioni non si sono potute leggere: l'elenco non è affidabile. Riprova tra qualche minuto." },
          { status: 503, headers: NO_CACHE },
        );
      }
      const intestazione = ["Istituto", "Classe", "Cognome", "Nome", "Ore", "Lezioni completate", "Progetto", "Finalista", "Codice attestato"];
      const corpo = righe
        .filter((r) => r.stato.idoneo === true)
        .sort((a, b) => istitutoLeggibile(a).localeCompare(istitutoLeggibile(b), "it") || a.classe.localeCompare(b.classe, "it") || a.cognome.localeCompare(b.cognome, "it"))
        .map((r) => [
          istitutoLeggibile(r),
          classeLeggibile(r.classe).replace(/^Classe /, ""),
          r.cognome,
          r.nome,
          ORE_ATTESTATO,
          r.stato.lezioni_fatte ?? "",
          r.progetto ?? "",
          r.stato.finalista ? "sì" : "",
          codiceAttestato(r.iscrizione_id) ?? "",
        ]);
      const csv = "﻿" + [intestazione, ...corpo].map((r) => r.map(cella).join(",")).join("\r\n");
      return new NextResponse(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="licei-attestati-${new Date().toISOString().slice(0, 10)}.csv"`,
          "Cache-Control": "private, no-store",
        },
      });
    }

    const conta = (f: (r: (typeof righe)[number]) => boolean) => righe.filter(f).length;
    const { data: config } = await client
      .from("licei_config")
      .select("chiave, valore")
      .in("chiave", [chiavePasso("attestato_annuncio"), chiavePasso("attestati"), CHIAVE_AVVISO_ATTESTATO_DOCENTI]);
    const valore = (k: string) => (config ?? []).find((r) => r.chiave === k)?.valore || null;
    return NextResponse.json(
      {
        lezioni_lette,
        aperto: attestatoAperto(),
        dal: ATTESTATO_DAL,
        numeri: {
          confermati: righe.length,
          idonei: conta((r) => r.stato.idoneo === true),
          finalisti: conta((r) => r.stato.idoneo === true && r.stato.finalista),
          progetto_si_lezioni_no: conta((r) => r.stato.iscrizione_ok && r.stato.progetto_ok && r.stato.lezioni_ok === false),
          lezioni_si_progetto_no: conta((r) => r.stato.iscrizione_ok && !r.stato.progetto_ok && r.stato.lezioni_ok === true),
        },
        annuncio_at: valore(chiavePasso("attestato_annuncio")),
        rilascio_at: valore(chiavePasso("attestati")),
        docenti: docenti
          ? {
              referenti: docenti.filter((r) => r.ruolo === "referente").length,
              docenti: docenti.filter((r) => r.ruolo === "docente").length,
              rilascio_at: valore(CHIAVE_AVVISO_ATTESTATO_DOCENTI),
            }
          : null,
      },
      { headers: NO_CACHE },
    );
  } catch (err) {
    if (err instanceof ErroreStampaAttestato) {
      return NextResponse.json({ error: "Il nome contiene caratteri che il carattere dell'attestato non stampa: va preparato a mano." }, { status: 409, headers: NO_CACHE });
    }
    console.error("Attestati licei admin:", err instanceof Error ? err.message : String(err));
    return NextResponse.json({ error: "Lettura degli attestati non riuscita." }, { status: 500, headers: NO_CACHE });
  }
}
