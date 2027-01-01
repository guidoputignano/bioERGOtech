import { NextResponse } from "next/server";
import { Resend } from "resend";
import { utenteCorrente } from "@/lib/eventi/bando-server";
import { inviaConUnNuovoTentativo } from "@/lib/eventi/evento-server";
import {
  erroreSchemaMancante,
  leggiConfigLicei,
  liceiAdminClient,
  verificaAdesioniAperte,
} from "@/lib/eventi/licei-server";
import { EDIZIONE_IN_CORSO } from "@/lib/eventi/licei-edizione";
import {
  generateCodiceAdesione,
  normalizzaMeccanografico,
  normalizzaProvincia,
  totaleStudenti,
  validateAdesione,
  type AdesioneInput,
} from "@/lib/eventi/licei";
import {
  adesioneConfermataEmailHtml,
  adesioneConfermataEmailSubject,
  liceiEmailHtml,
  liceiEmailSubject,
} from "@/lib/eventi/licei-email";
import {
  CONSENSO_MARKETING_LICEI_TESTO,
  CONSENSO_PRIVACY_LICEI_TESTO,
  DICHIARAZIONE_ACCETTAZIONE_LICEI_TESTO,
  DICHIARAZIONE_POTERI_TESTO,
  IMPEGNI_ISTITUTO,
  NOTA_DATI_STUDENTI,
  PRESA_ATTO_ADESIONE,
  SITE_URL,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { ADESIONE_SCUOLA, INFORMATIVA_SCUOLE } from "@/app/eventi/vivere-piu-a-lungo/licei/documenti";

const str = (v: unknown): string | null => {
  const s = typeof v === "string" ? v.trim() : "";
  return s === "" ? null : s;
};

const int = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = typeof v === "number" ? v : Number(String(v).replace(/[^\d-]/g, ""));
  return Number.isFinite(n) ? Math.trunc(n) : null;
};

export async function POST(request: Request) {
  try {
    const client = liceiAdminClient();
    if (!client) {
      return NextResponse.json({ error: "Configurazione server mancante." }, { status: 500 });
    }

    const utente = await utenteCorrente();
    const cancello = await verificaAdesioniAperte(utente.staff);
    if (!cancello.ok) return NextResponse.json({ error: cancello.errore }, { status: 403 });

    const body = (await request.json()) as Partial<AdesioneInput>;

    // Honeypot compilato: successo silenzioso, nessuna scrittura.
    if (body.website && body.website.trim() !== "") {
      return NextResponse.json({ success: true, codice: "" });
    }

    const errore = validateAdesione(body);
    if (errore) return NextResponse.json({ error: errore }, { status: 400 });

    const input = body as AdesioneInput;
    const meccanografico = normalizzaMeccanografico(input.codice_meccanografico);
    const referenteEmail = input.referente_email.toLowerCase().trim();
    const istituto = input.istituto_denominazione.trim();
    const fullName = `${input.referente_nome.trim()} ${input.referente_cognome.trim()}`.trim();

    // ── L'istituto ha gia aderito a questa edizione? ──
    // Si aderisce sempre all'edizione in corso. L'adesione di un'edizione
    // conclusa non conta e non si tocca: la stessa scuola, con lo stesso
    // docente o con un altro, aderisce di nuovo e ne nasce una riga nuova.
    // La chiave e la scuola nell'edizione, non il docente: due referenti della stessa scuola
    // devono collidere. Aggiornare puo farlo solo chi ha aderito, autenticato,
    // altrimenti basterebbe conoscere un codice meccanografico (che e pubblico)
    // per riscrivere l'adesione di un altro istituto.
    const { data: esistente, error: erroreEsistente } = await client
      .from("licei_adesioni")
      .select("id, user_id, codice, referente_email")
      .eq("codice_meccanografico", meccanografico)
      .eq("edizione", EDIZIONE_IN_CORSO)
      .maybeSingle();
    if (erroreEsistente) {
      console.error("Licei adesione: lettura fallita:", erroreEsistente.message);
      return NextResponse.json(
        { error: "Non è stato possibile registrare l'adesione. Riprova." },
        { status: 500 },
      );
    }

    if (esistente && !utente.staff && (!utente.id || utente.id !== esistente.user_id)) {
      return NextResponse.json(
        {
          error:
            "Questo istituto ha già aderito alla nuova edizione. Se sei il docente referente, accedi con la tua email per aggiornare l'adesione. Se il referente è cambiato, scrivi a info@bioergotech.org.",
        },
        { status: 409 },
      );
    }

    // ── Account del docente referente ──
    // Solo il docente. Nessun account viene creato per gli studenti in questa
    // fase, e nessun dato di minori entra nel database.
    let userId: string | null = utente.id;
    let setPasswordUrl: string | undefined;
    let accountNuovo = false;

    if (!userId) {
      const { data: profilo } = await client
        .from("profiles")
        .select("id")
        .eq("email", referenteEmail)
        .maybeSingle();

      if (profilo?.id) {
        userId = profilo.id;
      } else {
        const { data: creato, error: erroreCreazione } = await client.auth.admin.createUser({
          email: referenteEmail,
          email_confirm: true,
          user_metadata: { full_name: fullName },
        });
        if (erroreCreazione || !creato.user) {
          return NextResponse.json(
            { error: "Non e stato possibile creare l'account del referente. Riprova." },
            { status: 500 },
          );
        }
        userId = creato.user.id;
        accountNuovo = true;

        const { data: link } = await client.auth.admin.generateLink({
          type: "recovery",
          email: referenteEmail,
          options: { redirectTo: `${SITE_URL}/auth/update-password` },
        });
        setPasswordUrl = link?.properties?.action_link;
      }
    }

    // ── Un account, un istituto per edizione ──
    // Il modulo e pubblico e lega l'account trovato per email. Un'adesione
    // nuova per un account gia referente o docente del progetto di un altro
    // istituto gli farebbe rispondere 409 dalla guardia dei docenti: chiunque
    // conosca l'email di un docente potrebbe togliergli l'accesso alla sua
    // scuola. Lo staff passa, come sempre; il caso vero, un docente che segue
    // due scuole, lo sistemiamo a mano. Conta solo l'edizione in corso: chi era
    // referente o docente nel 2026 deve poter aderire alla nuova.
    if (!esistente && !utente.staff && userId && !accountNuovo) {
      const [comeReferente, comeDocente] = await Promise.all([
        client.from("licei_adesioni").select("id").eq("user_id", userId).eq("edizione", EDIZIONE_IN_CORSO).limit(1),
        client
          .from("licei_docenti")
          .select("id, licei_adesioni!inner(edizione)")
          .eq("user_id", userId)
          .eq("licei_adesioni.edizione", EDIZIONE_IN_CORSO)
          .in("stato", ["invitato", "attivo"])
          .limit(1),
      ]);
      const erroreLegami = [
        comeReferente.error,
        erroreSchemaMancante(comeDocente.error, "tabella") ? null : comeDocente.error,
      ].find((e) => e);
      if (erroreLegami) {
        console.error("Licei adesione: controllo account fallito:", erroreLegami.message);
        return NextResponse.json(
          { error: "Non è stato possibile registrare l'adesione. Riprova." },
          { status: 500 },
        );
      }
      if ((comeReferente.data ?? []).length > 0 || (!comeDocente.error && (comeDocente.data ?? []).length > 0)) {
        return NextResponse.json(
          {
            error:
              "Non è possibile registrare l'adesione con questa email del referente. Scrivi a info@bioergotech.org e sistemiamo noi.",
          },
          { status: 409 },
        );
      }
    }

    const adesso = new Date().toISOString();

    const riga = {
      user_id: userId,
      edizione: EDIZIONE_IN_CORSO,
      istituto_denominazione: istituto,
      codice_meccanografico: meccanografico,
      istituto_comune: input.istituto_comune.trim(),
      istituto_provincia: normalizzaProvincia(input.istituto_provincia),
      istituto_email: input.istituto_email.toLowerCase().trim(),
      istituto_sito: str(input.istituto_sito),
      dirigente_nome: str(input.dirigente_nome),

      referente_nome: input.referente_nome.trim(),
      referente_cognome: input.referente_cognome.trim(),
      referente_email: referenteEmail,
      referente_telefono: input.referente_telefono.trim(),
      referente_materia: str(input.referente_materia),

      studenti_terza: int(input.studenti_terza) ?? 0,
      studenti_quarta: int(input.studenti_quarta) ?? 0,
      studenti_quinta: int(input.studenti_quinta) ?? 0,
      classi_coinvolte: str(input.classi_coinvolte),
      evento_studenti_stimati: int(input.evento_studenti_stimati),
      evento_docenti_stimati: int(input.evento_docenti_stimati),
      note: str(input.note),

      impegno_referente: true,
      impegno_promozione: true,
      impegno_evento: true,
      impegno_consensi: true,

      dichiarazione_poteri: true,
      accetta_bando: true,
      consenso_privacy: true,
      consenso_privacy_ts: adesso,
      consenso_marketing: !!input.consenso_marketing,
      consenso_marketing_ts: input.consenso_marketing ? adesso : null,
      consenso_marketing_testo: input.consenso_marketing ? CONSENSO_MARKETING_LICEI_TESTO : null,
      // Testo esatto accettato, congelato con l'adesione.
      dichiarazioni_testo: {
        impegni: Object.fromEntries(IMPEGNI_ISTITUTO.map((i) => [i.campo, i.testo])),
        poteri: DICHIARAZIONE_POTERI_TESTO,
        accettazione: DICHIARAZIONE_ACCETTAZIONE_LICEI_TESTO,
        privacy: CONSENSO_PRIVACY_LICEI_TESTO,
        nota_dati_studenti: NOTA_DATI_STUDENTI,
        presa_atto: PRESA_ATTO_ADESIONE,
        // Quale versione dei documenti era in vigore quando ha aderito.
        versioni: {
          informativa_scuole: INFORMATIVA_SCUOLE.aggiornato,
          adesione_scuola: ADESIONE_SCUOLA.aggiornato,
        },
      },
    };

    let codice: string;
    const aggiornata = Boolean(esistente);
    // Conferma automatica: l'adesione nuova nasce già "confermata", e il
    // codice accetta subito le iscrizioni. Una modifica a un'adesione
    // esistente non tocca mai lo stato.
    const confermaAutomatica =
      !esistente && (await leggiConfigLicei()).conferma_adesioni === "automatica";

    if (esistente) {
      codice = esistente.codice;
      // stato e note_staff restano fuori: una modifica del referente non
      // azzera il lavoro di verifica gia fatto dallo staff.
      //
      // E resta fuori anche user_id. Quando lo staff corregge dal modulo
      // pubblico l'adesione di una scuola, `userId` e l'account dello staff:
      // scriverlo qui toglieva l'accesso al referente vero e lo dava allo
      // staff, in silenzio. Il proprietario si sceglie all'inserimento; in
      // un aggiornamento si completa solo se manca, e solo se chi scrive non
      // e lo staff. Il cambio di referente resta un'operazione a mano.
      const { user_id: userIdNuovo, ...rigaSenzaUtente } = riga;
      const aggiornamento =
        !esistente.user_id && !utente.staff && userIdNuovo
          ? { ...rigaSenzaUtente, user_id: userIdNuovo }
          : rigaSenzaUtente;
      const { error: erroreUpdate } = await client
        .from("licei_adesioni")
        .update(aggiornamento)
        .eq("id", esistente.id);
      if (erroreUpdate) {
        console.error("Licei adesione update error:", erroreUpdate);
        return NextResponse.json(
          { error: "Non e stato possibile aggiornare l'adesione. Riprova." },
          { status: 500 },
        );
      }
    } else {
      codice = generateCodiceAdesione();
      const { error: erroreInsert } = await client
        .from("licei_adesioni")
        .insert({ ...riga, codice, ...(confermaAutomatica ? { stato: "confermata" } : {}) });
      if (erroreInsert) {
        if (erroreInsert.code === "23505") {
          return NextResponse.json(
            {
              error:
                "Questo istituto ha già aderito alla nuova edizione. Se sei il docente referente, accedi con la tua email per aggiornare l'adesione.",
            },
            { status: 409 },
          );
        }
        console.error("Licei adesione insert error:", erroreInsert);
        return NextResponse.json(
          { error: "Non è stato possibile registrare l'adesione. Riprova." },
          { status: 500 },
        );
      }
    }

    // ── Bacino marketing, come per il resto del sito ──
    if (input.consenso_marketing) {
      await client.from("newsletter_subscribers").upsert(
        {
          email: referenteEmail,
          full_name: fullName,
          source: "bando-licei",
          is_active: true,
          subscribed_at: adesso,
        },
        { onConflict: "email" },
      );
    }

    // ── Email di conferma ──
    // L'adesione e salvata: un problema email non deve farla fallire, ma la
    // schermata finale deve sapere quali email sono partite davvero.
    let conferma = false;
    let confermaAttivazione = false;
    if (process.env.RESEND_API_KEY) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const c = await inviaConUnNuovoTentativo(async () =>
        resend.emails.send({
          from: "Fondazione bioERGOtech <noreply@bioergotech.org>",
          to: referenteEmail,
          subject: liceiEmailSubject(aggiornata),
          html: liceiEmailHtml({
            referente: `${input.referente_nome.trim()} ${input.referente_cognome.trim()}`,
            istituto,
            codice,
            studentiPrevisti: totaleStudenti(input),
            aggiornata,
            setPasswordUrl,
            confermataSubito: confermaAutomatica,
          }),
        }),
      );
      conferma = c.ok;
      if (!c.ok) console.error("Licei confirmation email failed:", c.errore);
      // Con la conferma automatica parte subito anche l'email che lo staff
      // manderebbe alla conferma manuale: codice e link pronti da girare.
      if (confermaAutomatica) {
        const a = await inviaConUnNuovoTentativo(async () =>
          resend.emails.send({
            from: "Fondazione bioERGOtech <noreply@bioergotech.org>",
            to: referenteEmail,
            subject: adesioneConfermataEmailSubject(),
            html: adesioneConfermataEmailHtml({
              referente: `${input.referente_nome.trim()} ${input.referente_cognome.trim()}`,
              istituto,
              codice,
              attiva: false,
            }),
          }),
        );
        confermaAttivazione = a.ok;
        if (!a.ok) console.error("Licei activation email failed:", a.errore);
      }
    } else {
      console.error("Licei adesione: RESEND_API_KEY mancante, email non inviate.");
    }

    return NextResponse.json({ success: true, codice, aggiornata, confermata: confermaAutomatica, conferma, confermaAttivazione });
  } catch (err) {
    console.error("Licei adesione error:", err);
    return NextResponse.json(
      { error: "Invio dell'adesione non riuscito. Riprova." },
      { status: 500 },
    );
  }
}
