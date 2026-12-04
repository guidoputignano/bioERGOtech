import { NextResponse } from "next/server";
import { Resend } from "resend";
import { utenteCorrente } from "@/lib/eventi/bando-server";
import { consegnaTardivaDi, requireStudente, verificaConsegneAperte } from "@/lib/eventi/licei-server";
import {
  progettoPerPartecipanti,
  validateBozza,
  validateConsegna,
  type ProgettoInput,
} from "@/lib/eventi/licei-squadre";
import {
  consegnaEmailHtml,
  consegnaEmailSubject,
  referenteConsegnaEmailHtml,
  referenteConsegnaEmailSubject,
} from "@/lib/eventi/licei-email";
import { CAMPI_PROGETTO, consegnaFuoriConcorso, consegnaScaduta } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { temiPuliti } from "@/app/eventi/vivere-piu-a-lungo/licei/smistamento";

const testo = (v: unknown): string => (typeof v === "string" ? v.trim() : "");

/** Dal corpo della richiesta alle colonne, senza far passare nient'altro. */
function patchDaBody(body: Partial<ProgettoInput>): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  if (body.titolo !== undefined) patch.titolo = testo(body.titolo);
  if (body.ambito !== undefined) patch.ambito = testo(body.ambito) || null;
  for (const c of CAMPI_PROGETTO) {
    if (body[c.campo] !== undefined) patch[c.campo] = testo(body[c.campo]);
  }
  if (body.link_materiali !== undefined) patch.link_materiali = testo(body.link_materiali) || null;
  // I temi arrivano solo se la colonna c'e: il modulo li manda quando il
  // progetto letto li ha (anche null), cioe dopo la migrazione 20261231100000.
  if (body.temi !== undefined) {
    const temi = temiPuliti(body.temi);
    patch.temi = temi.length > 0 ? temi : null;
  }
  return patch;
}

/**
 * Carica il progetto della squadra dello studente, con il numero di
 * componenti. Torna null se lo studente non e in una squadra.
 */
async function progettoDelloStudente(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  client: any,
  squadraId: string | null,
) {
  if (!squadraId) return null;
  const [{ data: progetto }, { count }] = await Promise.all([
    client.from("licei_progetti").select("*").eq("squadra_id", squadraId).maybeSingle(),
    client
      .from("licei_iscrizioni")
      .select("id", { count: "exact", head: true })
      .eq("squadra_id", squadraId),
  ]);
  if (!progetto) return null;
  return { progetto, componenti: count ?? 0 };
}

/** Salva la bozza. Ci scrive chiunque sia in squadra: il progetto è di tutti. */
export async function PATCH(request: Request) {
  const guard = await requireStudente();
  if (guard.error !== null) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }
  const { client, ctx } = guard;

  const utente = await utenteCorrente();
  const tardiva = await consegnaTardivaDi(client, ctx.iscrizione.adesione_id);
  const cancello = await verificaConsegneAperte(utente.staff, tardiva.aperta, tardiva.elencata);
  if (!cancello.ok) return NextResponse.json({ error: cancello.errore }, { status: 403 });

  const dati = await progettoDelloStudente(client, ctx.iscrizione.squadra_id);
  if (!dati) {
    return NextResponse.json(
      { error: "Prima di scrivere il progetto devi entrare in una squadra." },
      { status: 409 },
    );
  }

  if (dati.progetto.stato === "consegnato") {
    return NextResponse.json(
      { error: "Il progetto è già stato consegnato e non è più modificabile." },
      { status: 409 },
    );
  }

  const body = (await request.json()) as Partial<ProgettoInput>;
  const errore = validateBozza(body);
  if (errore) return NextResponse.json({ error: errore }, { status: 400 });

  const patch = patchDaBody(body);
  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Nessuna modifica richiesta." }, { status: 400 });
  }

  // Il filtro su squadra_id vale quello su adesione_id delle altre rotte:
  // senza, conoscere l'id di un progetto basterebbe per riscriverlo.
  const { data, error } = await client
    .from("licei_progetti")
    .update(patch)
    .eq("id", dati.progetto.id)
    .eq("squadra_id", ctx.iscrizione.squadra_id)
    .select()
    .maybeSingle();

  if (error) {
    console.error("Licei progetto update error:", error);
    return NextResponse.json({ error: "Salvataggio non riuscito." }, { status: 500 });
  }

  return NextResponse.json({ success: true, progetto: progettoPerPartecipanti(data) });
}

/**
 * Consegna. Da qui in poi il progetto non si tocca piu, quindi la validazione
 * e quella piena e la conferma la da il capitano: qualcuno deve rispondere
 * dell'atto finale, e nella squadra quel qualcuno e chi l'ha creata.
 */
export async function POST() {
  const guard = await requireStudente();
  if (guard.error !== null) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }
  const { client, ctx } = guard;

  const utente = await utenteCorrente();
  const tardiva = await consegnaTardivaDi(client, ctx.iscrizione.adesione_id);
  const cancello = await verificaConsegneAperte(utente.staff, tardiva.aperta, tardiva.elencata);
  if (!cancello.ok) return NextResponse.json({ error: cancello.errore }, { status: 403 });

  const dati = await progettoDelloStudente(client, ctx.iscrizione.squadra_id);
  if (!dati) {
    return NextResponse.json(
      { error: "Prima di consegnare devi entrare in una squadra." },
      { status: 409 },
    );
  }

  if (dati.progetto.stato === "consegnato") {
    return NextResponse.json({ error: "Il progetto è già stato consegnato." }, { status: 409 });
  }

  if (ctx.iscrizione.squadra_ruolo !== "capo") {
    return NextResponse.json(
      {
        error:
          "La consegna la fa chi ha creato la squadra. Fino ad allora potete continuare a lavorare sulla bozza.",
      },
      { status: 403 },
    );
  }

  // Si consegna quello che c'e scritto a database, non quello che il client
  // manda insieme al comando: cosi la conferma vale sulla stessa versione
  // che tutti i compagni hanno visto.
  // Dopo il termine del concorso i temi non servono: affidano il progetto ai
  // giudici, e un progetto consegnato adesso non va ai giudici.
  const errore = validateConsegna(dati.progetto, dati.componenti, { senzaTemi: consegnaScaduta() });
  if (errore) return NextResponse.json({ error: errore }, { status: 400 });

  const { data, error } = await client
    .from("licei_progetti")
    .update({ stato: "consegnato", consegnato_at: new Date().toISOString() })
    .eq("id", dati.progetto.id)
    .eq("squadra_id", ctx.iscrizione.squadra_id)
    .eq("stato", "bozza")
    .select()
    .maybeSingle();

  if (error || !data) {
    console.error("Licei consegna error:", error);
    return NextResponse.json({ error: "Consegna non riuscita. Riprova." }, { status: 500 });
  }

  /* ── Ricevuta alla squadra, avviso al referente ── */
  if (process.env.RESEND_API_KEY) {
    try {
      const [{ data: membri }, { data: squadra }, { data: adesione }] = await Promise.all([
        client
          .from("licei_iscrizioni")
          .select("nome, cognome, classe, email")
          .eq("squadra_id", ctx.iscrizione.squadra_id),
        client.from("licei_squadre").select("nome").eq("id", ctx.iscrizione.squadra_id).maybeSingle(),
        client
          .from("licei_adesioni")
          .select("referente_nome, referente_cognome, referente_email")
          .eq("id", ctx.iscrizione.adesione_id)
          .maybeSingle(),
      ]);

      const resend = new Resend(process.env.RESEND_API_KEY);
      const elenco = (membri ?? []) as {
        nome: string;
        cognome: string;
        classe: string;
        email: string;
      }[];

      // Alla squadra: a tutti, non al solo capitano. E' il lavoro di tutti, e
      // chi non ha premuto il bottone ha comunque diritto di sapere che e
      // stato premuto, e su quale versione.
      const aiRagazzi = elenco.map((m) =>
        resend.emails.send({
          from: "Fondazione bioERGOtech <noreply@bioergotech.org>",
          to: m.email,
          subject: consegnaEmailSubject(),
          html: consegnaEmailHtml({
            nome: m.nome,
            squadra: squadra?.nome ?? "",
            titolo: data.titolo,
            istituto: ctx.istituto,
            tardiva: consegnaFuoriConcorso(data.consegnato_at),
          }),
        }),
      );

      // Al referente: e l'unico che puo accorgersi in tempo di chi NON ha
      // consegnato, e vederlo entrando nella sua area presuppone che ci
      // entri. A novembre, fra scrutini e consigli di classe, non e un
      // presupposto che si possa dare per buono.
      const alReferente = adesione?.referente_email
        ? [
            resend.emails.send({
              from: "Fondazione bioERGOtech <noreply@bioergotech.org>",
              to: adesione.referente_email,
              subject: referenteConsegnaEmailSubject(squadra?.nome ?? ""),
              html: referenteConsegnaEmailHtml({
                referente: `${adesione.referente_nome} ${adesione.referente_cognome}`.trim(),
                istituto: ctx.istituto,
                squadra: squadra?.nome ?? "",
                titolo: data.titolo,
                componenti: elenco.map((m) => `${m.cognome} ${m.nome} (${m.classe})`),
                tardiva: consegnaFuoriConcorso(data.consegnato_at),
              }),
            }),
          ]
        : [];

      await Promise.all([...aiRagazzi, ...alReferente]);
    } catch (mailErr) {
      // La consegna e registrata: un problema email non la annulla.
      console.error("Licei consegna email failed:", mailErr);
    }
  }

  return NextResponse.json({ success: true, progetto: progettoPerPartecipanti(data) });
}
