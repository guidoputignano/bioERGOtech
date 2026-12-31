import { NextResponse } from "next/server";
import { Resend } from "resend";
import { requireAdmin } from "@/lib/auth/admin";
import {
  EDIZIONE_NOTIZIE,
  SITE_URL,
  STATI_ADESIONE,
  STATI_ADESIONE_CHE_ACCETTANO,
  STATI_ISCRIZIONE_ATTIVI,
  haFattoAccesso,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { luogoTalk, prossimoTalk, talkPath } from "@/app/eventi/vivere-piu-a-lungo/talk/content";
import { leggiPostInstagram } from "@/lib/social";
import {
  adesioneConfermataEmailHtml,
  adesioneConfermataEmailSubject,
  avvisoRiflessioniEmailHtml,
  avvisoRiflessioniEmailSubject,
  avvisoSquadreEmailHtml,
  avvisoSquadreEmailSubject,
  avvisoTalkDocenti,
  avvisoTalkEmailHtml,
  avvisoTalkStudenti,
  notizieStudentiEmailHtml,
  notizieStudentiEmailSubject,
  ringraziamentoStudentiEmailHtml,
  ringraziamentoStudentiEmailSubject,
  fotoEventoEmailHtml,
  fotoEventoEmailSubject,
  attestatoDocenteEmailHtml,
  attestatoDocenteEmailSubject,
  type NotizieTalk,
} from "@/lib/eventi/licei-email";
import { TOTALE_LEZIONI, progressoPerUtenti } from "@/lib/eventi/licei-progresso";
import { docentiPerIstituto } from "@/lib/eventi/licei-docenti";
import {
  CHIAVE_AVVISO_RIFLESSIONI,
  CHIAVE_AVVISO_SQUADRE,
  CHIAVE_ESITO_AVVISO_RIFLESSIONI,
  CHIAVE_ESITO_AVVISO_SQUADRE,
  chiaveAvvisoNotizie,
  chiaveEsitoAvvisoNotizie,
  erroreSchemaMancante,
  leggiChiusuraPercorso,
  statoColonnaRiflessioni,
  type StatoAvvisoRiflessioni,
  type StatoAvvisoNotizie,
  type StatoAvvisoRingraziamento,
  type StatoAvvisoFoto,
  type StatoAvvisoAttestatoDocenti,
  type StatoAvvisoSquadre,
  type StatoAvvisoTalk,
} from "@/lib/eventi/licei-server";
import {
  MITTENTE_AVVISI,
  RISPOSTE_AVVISI,
  chiaveAvvisoTalk,
  chiaveEsitoAvvisoTalk,
  destinatariUnici,
  emailConsensoIniziative,
  giaInviato,
  inviaAvvisoUnaVolta,
  righeDocentiAvviso,
  righeStudentiAvviso,
  righeStudentiConfermati,
  statoAvviso,
  type DestinatariAvvisoTalk,
  type Destinatario,
  type RisultatoAvviso,
} from "@/lib/eventi/licei-avvisi";
import {
  CHIAVE_AVVISO_RINGRAZIAMENTO,
  CHIAVE_ESITO_AVVISO_RINGRAZIAMENTO,
  conVolontari,
  contaConVolontari,
  insiemeConsensi,
} from "@/lib/eventi/licei-ringraziamento";
import {
  CHIAVE_AVVISO_FOTO,
  CHIAVE_ESITO_AVVISO_FOTO,
  contaDestinatariFoto,
  leggiLinkFoto,
} from "@/lib/eventi/licei-foto";
import { attestatiDocenti, linkAttestatoDocente, type RigaAttestatoDocente } from "@/lib/eventi/licei-attestato-docenti";
import {
  CHIAVE_AVVISO_ATTESTATO_DOCENTI,
  CHIAVE_ESITO_AVVISO_ATTESTATO_DOCENTI,
  rifAttestatoDocente,
} from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/docenti";

import { EDIZIONE_CONCLUSA, EDIZIONE_IN_CORSO, edizioneValida } from "@/lib/eventi/licei-edizione";

const STATI_VALIDI = new Set<string>(STATI_ADESIONE.map((s) => s.value));

// Gli avvisi una tantum partono a qualche centinaio di persone, a blocchi e
// con una pausa fra un blocco e l'altro: il tempo di default non
// basterebbe.
export const maxDuration = 300;

/** Elenco delle adesioni per il pannello staff, con filtri e conteggi. */
export async function GET(request: Request) {
  const guard = await requireAdmin();
  if (guard.error !== null) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const { client } = guard;

  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();
  const stato = searchParams.get("stato") ?? "";
  // Senza, o con un valore sconosciuto: tutte le edizioni.
  const richiesta = searchParams.get("edizione");
  const edizione = edizioneValida(richiesta) ? richiesta : null;

  let query = client
    .from("licei_adesioni")
    .select("*")
    .order("created_at", { ascending: false });

  if (stato && STATI_VALIDI.has(stato)) query = query.eq("stato", stato);
  if (edizione) query = query.eq("edizione", edizione);

  // La ricerca la fa il database, non la memoria: con tutti i licei della
  // provincia, filtrare in JS dopo aver scaricato tutto non regge.
  if (q) {
    const like = `%${q.replace(/[%_,()]/g, "")}%`;
    query = query.or(
      [
        `istituto_denominazione.ilike.${like}`,
        `codice_meccanografico.ilike.${like}`,
        `istituto_comune.ilike.${like}`,
        `referente_cognome.ilike.${like}`,
        `referente_email.ilike.${like}`,
        `codice.ilike.${like}`,
      ].join(","),
    );
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // `licei_stats` conta le PREVISIONI dichiarate all'adesione.
  // `licei_iscrizioni_stats` conta gli studenti veri. Servono entrambe, e
  // affiancate: lo scarto fra quanti una scuola diceva di portarne e quanti
  // ne ha portati e la sola misura che dice se il percorso sta funzionando
  // in quell'istituto, e finora non era visibile da nessuna parte.
  const [{ data: stats }, { data: iscrizioniStats }, { data: config }, edizioni] = await Promise.all([
    client.rpc("licei_stats"),
    client.rpc("licei_iscrizioni_stats"),
    client.from("licei_config").select("chiave, valore"),
    client.from("licei_adesioni").select("id, edizione"),
  ]);
  if (edizioni.error) return NextResponse.json({ error: edizioni.error.message }, { status: 500 });

  // L'edizione di ogni adesione: i numeri degli studenti sono di tutte, e
  // l'edizione scelta li restringe. La ricerca e lo stato invece no: un
  // totale che cambia mentre si digita non e un totale.
  const edizioneDellAdesione = new Map(
    ((edizioni.data ?? []) as { id: string; edizione: string }[]).map((r) => [r.id, r.edizione]),
  );
  const nellaScelta = (adesioneId: string) => !edizione || edizioneDellAdesione.get(adesioneId) === edizione;

  // Accessi e progresso, aggregati per istituto.
  //
  // "Mai entrato" si calcola qui e non in SQL perche dipende da due segnali
  // che stanno in due posti: la data di accesso in `auth.users`, che una
  // funzione puo leggere, e le lezioni consegnate in `lesson_submissions`,
  // che una funzione non puo leggere senza far fallire le migrazioni su un
  // ambiente nuovo. Questo e l'unico punto in cui i due si incontrano.
  const [{ data: studenti }, { data: accessi }] = await Promise.all([
    client.from("licei_iscrizioni").select("id, adesione_id, user_id, stato"),
    client.rpc("licei_accessi_tutti"),
  ]);

  const righeStudenti = (studenti ?? []) as {
    id: string;
    adesione_id: string;
    user_id: string | null;
    stato: string;
  }[];

  const accessoPerIscrizione = new Map<string, string | null>(
    ((accessi ?? []) as { iscrizione_id: string; ultimo_accesso: string | null }[]).map((a) => [
      a.iscrizione_id,
      a.ultimo_accesso,
    ]),
  );

  // I docenti del progetto, per istituto, con lo stato: lo staff li vede
  // sotto il referente e li puo revocare. Null prima della migrazione; un
  // errore di lettura non fa cadere il pannello, lo dice.
  // E se la colonna delle riflessioni condivise c'e: l'avviso agli
  // studenti non parte prima della migrazione.
  // E a quanti docenti partirebbe l'avviso sulle squadre.
  const [progresso, docenti, colonnaRiflessioni, docentiAvviso, docentiTalk, ringraziamento, foto, attestatoDocenti] = await Promise.all([
    progressoPerUtenti(
      client,
      righeStudenti.map((r) => r.user_id).filter((id): id is string => !!id),
    ),
    docentiPerIstituto(client).catch((err) => {
      console.error("Licei admin: docenti del progetto non letti:", err);
      return undefined;
    }),
    statoColonnaRiflessioni(client),
    righeDocentiAvviso(client)
      .then((righe) => destinatariUnici(righe, null).destinatari.length)
      .catch((err) => {
        console.error("Licei admin: destinatari dell'avviso ai docenti non letti:", err);
        return null;
      }),
    righeDocentiAvviso(client, { edizione: EDIZIONE_IN_CORSO })
      .then((righe) => destinatariUnici(righe, null).destinatari.length)
      .catch((err) => {
        console.error("Licei admin: docenti dell'avviso sul talk non letti:", err);
        return null;
      }),
    contaRingraziamento(client),
    contaFoto(client),
    contaAttestatoDocenti(client),
  ]);

  const progressoPerIstituto: Record<
    string,
    { confermati: number; lezioni_totali: number; fermi_a_zero: number; mai_entrati: number }
  > = {};

  for (const r of righeStudenti) {
    // Un ritirato o un non riconosciuto non e un problema da risolvere, e in
    // mezzo agli altri sarebbe rumore.
    if (!STATI_ISCRIZIONE_ATTIVI.has(r.stato)) continue;
    if (!nellaScelta(r.adesione_id)) continue;

    const acc = (progressoPerIstituto[r.adesione_id] ??= {
      confermati: 0,
      lezioni_totali: 0,
      fermi_a_zero: 0,
      mai_entrati: 0,
    });

    const lezioni = r.user_id ? (progresso.get(r.user_id) ?? 0) : 0;
    const ultimo = accessoPerIscrizione.get(r.id) ?? null;

    if (!haFattoAccesso({ ultimo_accesso: ultimo, lezioni_completate: lezioni })) {
      acc.mai_entrati += 1;
    }

    // La media sul corso guarda i soli confermati: e di loro che la scuola
    // risponde, e un'iscrizione ancora da riconoscere non dice niente sul
    // percorso.
    if (r.stato === "confermata") {
      acc.confermati += 1;
      acc.lezioni_totali += lezioni;
      if (lezioni === 0) acc.fermi_a_zero += 1;
    }
  }

  // Gli avvisi non seguono il filtro del pannello: contano chi riceverebbe
  // davvero l'email. Quelli sul talk vanno alla nuova edizione, gli altri a
  // quella conclusa.
  const attiviDi = (ed: string) =>
    righeStudenti.filter(
      (r) => STATI_ISCRIZIONE_ATTIVI.has(r.stato) && edizioneDellAdesione.get(r.adesione_id) === ed,
    ).length;

  const righeConfig = (config ?? []) as { chiave: string; valore: string | null }[];

  return NextResponse.json({
    adesioni: data ?? [],
    stats: stats ?? [],
    iscrizioni_stats: ((iscrizioniStats ?? []) as { adesione_id: string }[]).filter((r) => nellaScelta(r.adesione_id)),
    progresso: progressoPerIstituto,
    totale_lezioni: TOTALE_LEZIONI,
    config: config ?? [],
    // `disponibile`: la tabella c'e ed e stata letta. `errore`: c'e, ma la
    // lettura e fallita, e il pannello lo dice invece di "nessuno indicato".
    docenti: {
      disponibile: docenti !== null && docenti !== undefined,
      errore: docenti === undefined,
      per_adesione: docenti ?? {},
    },
    avviso_riflessioni: {
      ...statoAvviso(righeConfig, CHIAVE_AVVISO_RIFLESSIONI, CHIAVE_ESITO_AVVISO_RIFLESSIONI),
      colonna: colonnaRiflessioni,
      iscritti: attiviDi(EDIZIONE_CONCLUSA),
    } satisfies StatoAvvisoRiflessioni,
    avviso_squadre: {
      ...statoAvviso(righeConfig, CHIAVE_AVVISO_SQUADRE, CHIAVE_ESITO_AVVISO_SQUADRE),
      docenti: docentiAvviso,
    } satisfies StatoAvvisoSquadre,
    avviso_talk_docenti: statoAvvisoTalk(righeConfig, "docenti", docentiTalk),
    avviso_talk_studenti: statoAvvisoTalk(righeConfig, "studenti", attiviDi(EDIZIONE_IN_CORSO)),
    avviso_notizie: {
      ...statoAvviso(righeConfig, chiaveAvvisoNotizie(EDIZIONE_NOTIZIE), chiaveEsitoAvvisoNotizie(EDIZIONE_NOTIZIE)),
      iscritti: attiviDi(EDIZIONE_CONCLUSA),
      talk: (() => {
        const t = talkPerNotizie();
        return t ? { titolo: t.titolo, relatore: t.relatore, giorno: t.giorno, quando: t.quando, luogo: t.luogo } : null;
      })(),
    } satisfies StatoAvvisoNotizie,
    avviso_ringraziamento: {
      ...statoAvviso(righeConfig, CHIAVE_AVVISO_RINGRAZIAMENTO, CHIAVE_ESITO_AVVISO_RINGRAZIAMENTO),
      ...ringraziamento,
    } satisfies StatoAvvisoRingraziamento,
    // Solo la data e i numeri: i link alle foto non si salvano.
    avviso_foto: {
      ...statoAvviso(righeConfig, CHIAVE_AVVISO_FOTO, CHIAVE_ESITO_AVVISO_FOTO),
      ...foto,
    } satisfies StatoAvvisoFoto,
    avviso_attestato_docenti: {
      ...statoAvviso(righeConfig, CHIAVE_AVVISO_ATTESTATO_DOCENTI, CHIAVE_ESITO_AVVISO_ATTESTATO_DOCENTI),
      ...attestatoDocenti,
    } satisfies StatoAvvisoAttestatoDocenti,
  });
}

/* ── Avvisi una tantum ─────────────────────────────────────────────── */

type Client = NonNullable<Awaited<ReturnType<typeof requireAdmin>>["client"]>;

/**
 * I controlli comuni prima di un avviso: percorso aperto, invio email
 * configurato, avviso non ancora partito. Null se si puo procedere.
 *
 * `dopoLaChiusura`: per il ringraziamento dopo l'evento, le foto e
 * l'attestato ai docenti, che hanno senso anche a percorso chiuso (accessi
 * spenti); si fermano solo se i dati del percorso sono gia stati cancellati.
 *
 * `nuovaEdizione`: per i talk, che vanno agli iscritti dell'edizione in
 * corso. La chiusura riguarda quella conclusa e non li ferma.
 */
async function primaDiUnAvviso(
  client: Client,
  chiave: string,
  opzioni: { dopoLaChiusura?: boolean; nuovaEdizione?: boolean } = {},
): Promise<NextResponse | null> {
  const chiusura = await leggiChiusuraPercorso(client);
  if (!opzioni.nuovaEdizione && (opzioni.dopoLaChiusura ? chiusura.cancellatiAt : chiusura.chiusoAt)) {
    return NextResponse.json(
      {
        error: opzioni.dopoLaChiusura
          ? "I dati del percorso sono stati cancellati: non c'è più nessuno a cui scrivere."
          : "Il percorso è chiuso: l'avviso non serve più.",
      },
      { status: 409 },
    );
  }
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: "Invio email non configurato: manca RESEND_API_KEY." }, { status: 503 });
  }
  let inviatoAt: string | null;
  try {
    inviatoAt = await giaInviato(client, chiave);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
  if (inviatoAt) {
    return NextResponse.json({ error: "L'avviso è già stato inviato.", inviato_at: inviatoAt }, { status: 409 });
  }
  return null;
}

/** La risposta al pannello per l'esito di `inviaAvvisoUnaVolta`. */
function rispostaAvviso(r: RisultatoAvviso): NextResponse {
  switch (r.stato) {
    case "gia_inviato":
      return NextResponse.json({ error: "L'avviso è già stato inviato." }, { status: 409 });
    case "prenotazione_fallita":
      return NextResponse.json(
        { error: "Non è stato possibile registrare l'invio. Riprova fra poco." },
        { status: 500 },
      );
    case "nessuna_partita":
      return NextResponse.json(
        { error: "Nessuna email è partita. Controlla i log e riprova.", ...r.esito },
        { status: 502 },
      );
    case "inviato":
      return NextResponse.json({ success: true, inviato_at: r.inviato_at, ...r.esito });
  }
}

/**
 * L'avviso agli studenti sulle riflessioni, una volta sola.
 *
 * In ordine: i controlli comuni, la colonna presente (l'avviso annuncia una
 * funzione che senza la migrazione non c'e), almeno un destinatario. Poi
 * prenotazione e invio, in `inviaAvvisoUnaVolta`.
 */
async function inviaAvvisoRiflessioni(client: Client, autore: string) {
  const blocco = await primaDiUnAvviso(client, CHIAVE_AVVISO_RIFLESSIONI);
  if (blocco) return blocco;

  const colonna = await statoColonnaRiflessioni(client);
  if (colonna === "assente") {
    return NextResponse.json(
      {
        error:
          "Manca la colonna condivisa_referente_at: applica prima la migrazione 20261215000000. Senza, l'avviso annuncerebbe una funzione non ancora attiva.",
        colonna,
      },
      { status: 409 },
    );
  }
  if (colonna === "errore") {
    return NextResponse.json(
      { error: "Non è stato possibile verificare la migrazione. Riprova fra poco." },
      { status: 500 },
    );
  }

  // I destinatari: confermati e in attesa, di tutti gli istituti del 2026.
  let righe: Destinatario[];
  try {
    righe = await righeStudentiAvviso(client);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }

  const { destinatari, scartate } = destinatariUnici(righe, "avviso riflessioni");
  if (destinatari.length === 0) {
    return NextResponse.json({ error: "Nessuno studente iscritto a cui inviarlo." }, { status: 409 });
  }

  return rispostaAvviso(
    await inviaAvvisoUnaVolta(client, new Resend(process.env.RESEND_API_KEY), {
      chiave: CHIAVE_AVVISO_RIFLESSIONI,
      chiaveEsito: CHIAVE_ESITO_AVVISO_RIFLESSIONI,
      autore,
      etichetta: "avviso-riflessioni",
      destinatari,
      scartate,
      subject: avvisoRiflessioniEmailSubject(),
      html: (d) => avvisoRiflessioniEmailHtml({ nome: d.nome }),
    }),
  );
}

/**
 * L'avviso ai docenti sulle squadre, una volta sola: referenti delle
 * adesioni confermate e docenti del progetto (`righeDocentiAvviso`), un
 * indirizzo per persona. Le risposte arrivano a info@.
 */
async function inviaAvvisoSquadre(client: Client, autore: string) {
  const blocco = await primaDiUnAvviso(client, CHIAVE_AVVISO_SQUADRE);
  if (blocco) return blocco;

  let righe: Destinatario[];
  try {
    righe = await righeDocentiAvviso(client);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
  const { destinatari, scartate } = destinatariUnici(righe, "avviso squadre");
  if (destinatari.length === 0) {
    return NextResponse.json({ error: "Nessun docente a cui inviarlo." }, { status: 409 });
  }

  return rispostaAvviso(
    await inviaAvvisoUnaVolta(client, new Resend(process.env.RESEND_API_KEY), {
      chiave: CHIAVE_AVVISO_SQUADRE,
      chiaveEsito: CHIAVE_ESITO_AVVISO_SQUADRE,
      autore,
      etichetta: "avviso-squadre",
      destinatari,
      scartate,
      subject: avvisoSquadreEmailSubject(),
      html: (d) => avvisoSquadreEmailHtml({ nome: d.nome }),
    }),
  );
}

/** Il testo dell'avviso sul prossimo talk, per docenti o studenti; null senza talk in programma. */
const avvisoTalkPer = (chi: DestinatariAvvisoTalk) => {
  const t = prossimoTalk();
  if (!t) return null;
  return chi === "docenti" ? avvisoTalkDocenti(t) : avvisoTalkStudenti(t);
};

function statoAvvisoTalk(
  righeConfig: { chiave: string; valore: string | null }[],
  chi: DestinatariAvvisoTalk,
  destinatari: number | null,
): StatoAvvisoTalk {
  const a = avvisoTalkPer(chi);
  return {
    ...(a
      ? statoAvviso(righeConfig, chiaveAvvisoTalk(chi, a.slug), chiaveEsitoAvvisoTalk(chi, a.slug))
      : { inviato_at: null, esito: null }),
    destinatari,
    talk: a,
  };
}

/**
 * L'avviso sul prossimo talk: perche e importante esserci e come
 * iscriversi. Ai docenti (gli stessi dell'avviso sulle squadre) o agli
 * studenti iscritti (gli stessi delle riflessioni), una volta per talk.
 */
async function inviaAvvisoTalk(client: Client, autore: string, chi: DestinatariAvvisoTalk) {
  const a = avvisoTalkPer(chi);
  if (!a) return NextResponse.json({ error: "Nessun talk in programma." }, { status: 409 });
  const chiave = chiaveAvvisoTalk(chi, a.slug);
  const blocco = await primaDiUnAvviso(client, chiave, { nuovaEdizione: true });
  if (blocco) return blocco;

  let righe: Destinatario[];
  try {
    righe = chi === "docenti"
      ? await righeDocentiAvviso(client, { edizione: EDIZIONE_IN_CORSO })
      : await righeStudentiAvviso(client, EDIZIONE_IN_CORSO);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
  const { destinatari, scartate } = destinatariUnici(righe, `avviso talk ${chi}`);
  if (destinatari.length === 0) {
    return NextResponse.json({ error: chi === "docenti" ? "Nessun docente a cui inviarlo." : "Nessuno studente a cui inviarlo." }, { status: 409 });
  }

  return rispostaAvviso(
    await inviaAvvisoUnaVolta(client, new Resend(process.env.RESEND_API_KEY), {
      chiave,
      chiaveEsito: chiaveEsitoAvvisoTalk(chi, a.slug),
      autore,
      etichetta: `avviso-talk-${chi}`,
      destinatari,
      scartate,
      subject: a.oggetto,
      html: (d) => avvisoTalkEmailHtml(a, d.nome, chi),
    }),
  );
}

/**
 * Una copia di prova di un avviso, solo a chi preme il bottone: per vedere
 * l'email vera prima di mandarla a tutti. Non prenota niente e si puo
 * ripetere.
 */
async function inviaProva(email: string | null, subject: string, html: string, etichetta: string) {
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: "Invio email non configurato: manca RESEND_API_KEY." }, { status: 503 });
  }
  if (!email) return NextResponse.json({ error: "Il tuo account non ha un'email." }, { status: 400 });
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: MITTENTE_AVVISI,
      to: email,
      replyTo: RISPOSTE_AVVISI,
      subject: `[Prova] ${subject}`,
      html,
    });
    if (error) throw new Error(error.message);
  } catch (err) {
    console.error(`Licei ${etichetta}: prova non inviata:`, err);
    return NextResponse.json({ error: "La prova non è partita. Riprova fra poco." }, { status: 502 });
  }
  return NextResponse.json({ success: true, email });
}

/**
 * Il prossimo talk, come lo annunciano le notizie: solo dati pubblici, mai
 * il link della riunione, che resta sulla pagina del talk per gli iscritti.
 */
function talkPerNotizie(): NotizieTalk | null {
  const t = prossimoTalk();
  if (!t) return null;
  return {
    titolo: t.titolo,
    relatore: t.relatore.nome,
    ruolo: t.relatore.ruolo,
    giorno: t.dataLabel.replace(/\s+\d{4}$/, ""),
    quando: `${t.dataLabel}, ${t.orarioLabel}`,
    luogo: luogoTalk(t),
    url: `${SITE_URL}${talkPath(t.slug)}`,
    immagine: t.immagineOg ? `${SITE_URL}${t.immagineOg}` : null,
  };
}

/**
 * Le notizie dal percorso agli studenti iscritti, una volta per edizione:
 * il prossimo talk, le squadre fino a 6 e i post di Instagram che lo staff
 * ha incollato (`leggiPostInstagram`, che non si fida del pannello).
 */
async function inviaNotizie(client: Client, autore: string, postGrezzi: unknown) {
  const letti = leggiPostInstagram(postGrezzi);
  if ("errore" in letti) return NextResponse.json({ error: letti.errore }, { status: 400 });

  const chiave = chiaveAvvisoNotizie(EDIZIONE_NOTIZIE);
  const blocco = await primaDiUnAvviso(client, chiave);
  if (blocco) return blocco;

  let righe: Destinatario[];
  try {
    righe = await righeStudentiAvviso(client);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
  const { destinatari, scartate } = destinatariUnici(righe, "notizie studenti");
  if (destinatari.length === 0) {
    return NextResponse.json({ error: "Nessuno studente iscritto a cui inviarle." }, { status: 409 });
  }

  const talk = talkPerNotizie();
  return rispostaAvviso(
    await inviaAvvisoUnaVolta(client, new Resend(process.env.RESEND_API_KEY), {
      chiave,
      chiaveEsito: chiaveEsitoAvvisoNotizie(EDIZIONE_NOTIZIE),
      autore,
      etichetta: "notizie-studenti",
      destinatari,
      scartate,
      subject: notizieStudentiEmailSubject(talk),
      html: (d) => notizieStudentiEmailHtml({ nome: d.nome, talk, post: letti.post }),
    }),
  );
}

/**
 * Il ringraziamento: gli studenti con l'iscrizione confermata, un indirizzo
 * per persona, e chi di loro ha scelto le future iniziative. Le due letture
 * insieme: senza la seconda non si saprebbe a chi mandare la parte sui
 * volontari.
 */
async function leggiRingraziamento(client: Client) {
  const [righe, consensi] = await Promise.all([righeStudentiConfermati(client), emailConsensoIniziative(client)]);
  return { righe, consensi: insiemeConsensi(consensi) };
}

/** A quanti partirebbe il ringraziamento, e quanti con la parte sui volontari. Null: non letti. */
async function contaRingraziamento(
  client: Client,
): Promise<Pick<StatoAvvisoRingraziamento, "destinatari" | "conVolontari">> {
  try {
    const { righe, consensi } = await leggiRingraziamento(client);
    const { destinatari } = destinatariUnici(righe, null);
    return { destinatari: destinatari.length, conVolontari: contaConVolontari(destinatari, consensi) };
  } catch (err) {
    console.error("Licei admin: destinatari del ringraziamento non letti:", err);
    return { destinatari: null, conVolontari: null };
  }
}

/**
 * Il ringraziamento dopo l'evento agli studenti con l'iscrizione
 * confermata, una volta sola: le foto in arrivo, la call sul progetto, i
 * risultati del questionario e il riepilogo in PDF; la parte sui volontari
 * solo a chi ha scelto le future iniziative (`lib/eventi/licei-ringraziamento.ts`).
 */
async function inviaRingraziamento(client: Client, autore: string) {
  const blocco = await primaDiUnAvviso(client, CHIAVE_AVVISO_RINGRAZIAMENTO, { dopoLaChiusura: true });
  if (blocco) return blocco;

  let letti: Awaited<ReturnType<typeof leggiRingraziamento>>;
  try {
    letti = await leggiRingraziamento(client);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
  const { destinatari, scartate } = destinatariUnici(letti.righe, "ringraziamento studenti");
  if (destinatari.length === 0) {
    return NextResponse.json({ error: "Nessuno studente con l'iscrizione confermata a cui inviarlo." }, { status: 409 });
  }

  return rispostaAvviso(
    await inviaAvvisoUnaVolta(client, new Resend(process.env.RESEND_API_KEY), {
      chiave: CHIAVE_AVVISO_RINGRAZIAMENTO,
      chiaveEsito: CHIAVE_ESITO_AVVISO_RINGRAZIAMENTO,
      autore,
      etichetta: "ringraziamento-studenti",
      destinatari,
      scartate,
      subject: ringraziamentoStudentiEmailSubject(),
      html: (d) => ringraziamentoStudentiEmailHtml({ volontari: conVolontari(d, letti.consensi) }),
    }),
  );
}

/**
 * Le foto dell'evento: gli studenti con l'iscrizione confermata (gli stessi
 * del ringraziamento, `righeStudentiConfermati`) e poi i docenti.
 *
 * I docenti sono quelli di `righeDocentiAvviso` con `soloAttivi`: i
 * referenti delle adesioni che accettano iscrizioni e, di quelle adesioni,
 * i docenti del progetto attivi. Senza gli invitati che non hanno mai
 * accettato le istruzioni: le cartelle hanno foto di minori e si aprono
 * con il solo link, quindi vanno a chi ha avuto davvero l'accesso, come
 * l'attestato ai docenti (`attestatiDocenti`, solo attivi).
 *
 * Prima gli studenti: `destinatariUnici` tiene la prima riga di ogni
 * indirizzo, quindi chi e in tutti e due i gruppi riceve un'email sola e
 * conta fra gli studenti.
 */
async function leggiFoto(client: Client): Promise<Destinatario[]> {
  const [studenti, docenti] = await Promise.all([
    righeStudentiConfermati(client),
    righeDocentiAvviso(client, { soloAttivi: true }),
  ]);
  return [...studenti, ...docenti];
}

/** A quanti partirebbero le foto: studenti, docenti e in tutto, un indirizzo per persona. Null: non letti. */
async function contaFoto(client: Client): Promise<Pick<StatoAvvisoFoto, "studenti" | "docenti" | "totale">> {
  try {
    return contaDestinatariFoto(destinatariUnici(await leggiFoto(client), null).destinatari);
  } catch (err) {
    console.error("Licei admin: destinatari delle foto non letti:", err instanceof Error ? err.message : String(err));
    return { studenti: null, docenti: null, totale: null };
  }
}

/**
 * Le foto dell'evento a studenti e docenti, una volta sola, anche a
 * percorso chiuso: i due link scritti nel pannello, controllati di nuovo
 * qui (`leggiLinkFoto`, `lib/eventi/licei-foto.ts`). Con un link sbagliato
 * non parte niente. I link vanno solo nell'email: non si salvano, ne in
 * `licei_config` (leggibile da chiunque, dove l'esito resta in soli numeri)
 * ne nei log.
 */
async function inviaFoto(client: Client, autore: string, linkGrezzi: unknown) {
  const link = leggiLinkFoto(linkGrezzi);
  if ("errore" in link) return NextResponse.json({ error: link.errore }, { status: 400 });

  const blocco = await primaDiUnAvviso(client, CHIAVE_AVVISO_FOTO, { dopoLaChiusura: true });
  if (blocco) return blocco;

  let righe: Destinatario[];
  try {
    righe = await leggiFoto(client);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
  const { destinatari, scartate } = destinatariUnici(righe, "foto evento");
  if (destinatari.length === 0) {
    return NextResponse.json({ error: "Nessuno studente o docente a cui inviarle." }, { status: 409 });
  }

  // La stessa email per tutti: il testo non ha il nome.
  const html = fotoEventoEmailHtml(link);
  return rispostaAvviso(
    await inviaAvvisoUnaVolta(client, new Resend(process.env.RESEND_API_KEY), {
      chiave: CHIAVE_AVVISO_FOTO,
      chiaveEsito: CHIAVE_ESITO_AVVISO_FOTO,
      autore,
      etichetta: "foto-evento",
      destinatari,
      scartate,
      subject: fotoEventoEmailSubject(),
      html: () => html,
    }),
  );
}

/** Un docente con l'attestato come destinatario: `rif` dice ruolo e riga, per ritrovare il link. */
const destinatarioAttestato = (r: RigaAttestatoDocente): Destinatario => ({
  rif: rifAttestatoDocente(r),
  nome: `${r.nome} ${r.cognome}`.trim(),
  email: r.email,
});

/** A quanti partirebbe l'email con l'attestato ai docenti, e quanti per ruolo. Null: non letti. */
async function contaAttestatoDocenti(
  client: Client,
): Promise<Pick<StatoAvvisoAttestatoDocenti, "destinatari" | "referenti" | "docenti">> {
  try {
    const righe = await attestatiDocenti(client);
    return {
      destinatari: destinatariUnici(righe.map(destinatarioAttestato), null).destinatari.length,
      referenti: righe.filter((r) => r.ruolo === "referente").length,
      docenti: righe.filter((r) => r.ruolo === "docente").length,
    };
  } catch (err) {
    console.error("Licei admin: docenti con l'attestato non letti:", err instanceof Error ? err.message : String(err));
    return { destinatari: null, referenti: null, docenti: null };
  }
}

/**
 * L'attestato di partecipazione ai docenti, una volta sola: ai referenti
 * delle scuole con almeno uno studente confermato e ai docenti del progetto
 * attivi, ognuno con il suo link personale firmato
 * (app/eventi/vivere-piu-a-lungo/licei/attestato/docenti.ts). Anche a
 * percorso chiuso: il link funziona fino alla cancellazione dei dati. Da
 * quando parte, finche gli accessi sono attivi, l'attestato compare anche
 * nell'area docenti; a percorso chiuso l'email non la nomina.
 */
async function inviaAttestatoDocenti(client: Client, autore: string) {
  const blocco = await primaDiUnAvviso(client, CHIAVE_AVVISO_ATTESTATO_DOCENTI, { dopoLaChiusura: true });
  if (blocco) return blocco;

  let righe: RigaAttestatoDocente[];
  let areaAttiva: boolean;
  try {
    // A percorso chiuso l'area docenti non si apre: l'email non la nomina.
    const [lette, chiusura] = await Promise.all([attestatiDocenti(client), leggiChiusuraPercorso(client)]);
    righe = lette;
    areaAttiva = !chiusura.chiusoAt;
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
  const per = new Map(righe.map((r) => [rifAttestatoDocente(r), r]));
  const link = new Map(righe.map((r) => [rifAttestatoDocente(r), linkAttestatoDocente(r)]));
  if ([...link.values()].some((l) => !l)) {
    return NextResponse.json({ error: "Link non firmati: manca SUPABASE_SERVICE_ROLE_KEY." }, { status: 503 });
  }
  // Un indirizzo per persona: chi fosse in due scuole riceve il link della prima.
  const { destinatari, scartate } = destinatariUnici(righe.map(destinatarioAttestato), "attestato docenti");
  if (destinatari.length === 0) {
    return NextResponse.json({ error: "Nessun docente con l'attestato a cui inviarlo." }, { status: 409 });
  }

  return rispostaAvviso(
    await inviaAvvisoUnaVolta(client, new Resend(process.env.RESEND_API_KEY), {
      chiave: CHIAVE_AVVISO_ATTESTATO_DOCENTI,
      chiaveEsito: CHIAVE_ESITO_AVVISO_ATTESTATO_DOCENTI,
      autore,
      etichetta: "attestato-docenti",
      destinatari,
      scartate,
      subject: attestatoDocenteEmailSubject(),
      html: (d) =>
        attestatoDocenteEmailHtml({
          nome: d.nome,
          ruolo: per.get(d.rif)?.ruolo ?? "docente",
          url: link.get(d.rif) ?? "",
          areaAttiva,
        }),
    }),
  );
}

/** Istruttoria: stato dell'adesione e note interne. */
export async function PATCH(request: Request) {
  const guard = await requireAdmin();
  if (guard.error !== null) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const { client } = guard;

  const body = (await request.json()) as {
    id?: string;
    stato?: string;
    note_staff?: string | null;
  };

  if (!body.id) return NextResponse.json({ error: "Adesione non indicata." }, { status: 400 });

  const patch: Record<string, unknown> = {};

  if (body.stato !== undefined) {
    if (!STATI_VALIDI.has(body.stato)) {
      return NextResponse.json({ error: "Stato non valido." }, { status: 400 });
    }
    patch.stato = body.stato;
  }
  if (body.note_staff !== undefined) {
    patch.note_staff = body.note_staff?.trim() || null;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json({ error: "Nessuna modifica richiesta." }, { status: 400 });
  }

  // Lo stato di partenza, letto prima di scrivere. Serve solo a distinguere una
  // transizione da un salvataggio qualsiasi: senza, una nota interna aggiunta a
  // un'adesione gia confermata rimanderebbe l'email ogni volta.
  let statoPrecedente: string | null = null;
  if (patch.stato !== undefined) {
    const { data: prima } = await client
      .from("licei_adesioni")
      .select("stato")
      .eq("id", body.id)
      .maybeSingle();
    statoPrecedente = prima?.stato ?? null;
  }

  const { data, error } = await client
    .from("licei_adesioni")
    .update(patch)
    .eq("id", body.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // ── Avviso al referente, solo sulla transizione verso uno stato che accetta
  // iscrizioni. L'email di adesione gli promette alla lettera che gli
  // scriviamo alla conferma, e la sua console gli dice di aspettarla prima di
  // diffondere il codice: finora quella promessa era scoperta.
  const entraInAccettazione =
    statoPrecedente !== null &&
    !STATI_ADESIONE_CHE_ACCETTANO.has(statoPrecedente) &&
    typeof patch.stato === "string" &&
    STATI_ADESIONE_CHE_ACCETTANO.has(patch.stato);

  if (entraInAccettazione && process.env.RESEND_API_KEY && data?.referente_email) {
    try {
      const resend = new Resend(process.env.RESEND_API_KEY);
      await resend.emails.send({
        from: "Fondazione bioERGOtech <noreply@bioergotech.org>",
        to: data.referente_email,
        subject: adesioneConfermataEmailSubject(),
        html: adesioneConfermataEmailHtml({
          referente: `${data.referente_nome ?? ""} ${data.referente_cognome ?? ""}`.trim(),
          istituto: data.istituto_denominazione ?? "",
          codice: data.codice ?? "",
          attiva: patch.stato === "attiva",
        }),
      });
    } catch (mailErr) {
      // Lo stato e gia salvato: un problema di invio non deve far fallire
      // l'istruttoria dello staff.
      console.error("Licei conferma adesione email failed:", mailErr);
    }
  }

  return NextResponse.json({ success: true, adesione: data });
}

/**
 * Azioni dello staff che non sono l'istruttoria di un'adesione.
 *
 * - `revoca_docente` `{ id }`: revoca un docente del progetto, per esempio
 *   quando l'istituto scrive che non e corretto. Ha effetto alla richiesta
 *   successiva del docente, come quella fatta dal referente. La riga
 *   resta, come registro.
 * - `avviso_riflessioni`: l'email una tantum agli studenti iscritti, che
 *   da ora i docenti dell'istituto leggono riflessioni e domande. Parte una
 *   volta sola, e solo dopo la migrazione 20261215000000.
 * - `avviso_squadre`: l'email una tantum ai docenti, che le squadre vanno
 *   da 1 a 6 e che ci scrivano se qualcosa non va. Parte una volta sola.
 * - `avviso_squadre_prova`: la stessa email, solo a chi la chiede.
 * - `avviso_talk_docenti` e `avviso_talk_studenti`: l'email una tantum sul
 *   prossimo talk, una volta per talk; `..._prova`: la stessa, a chi la chiede.
 * - `avviso_notizie` `{ post }`: le notizie dal percorso agli studenti
 *   iscritti, con i post di Instagram incollati dallo staff. Una volta per
 *   edizione (`EDIZIONE_NOTIZIE`).
 * - `avviso_notizie_prova` `{ post }`: la stessa email, solo a chi la chiede.
 * - `avviso_ringraziamento`: il ringraziamento dopo l'evento agli studenti
 *   con l'iscrizione confermata, con i risultati del questionario. Una volta
 *   sola, anche a percorso chiuso.
 * - `avviso_ringraziamento_prova`: la stessa email, con la parte sui
 *   volontari, solo a chi la chiede.
 * - `avviso_foto` `{ dieci, undici }`: le foto dell'evento agli studenti con
 *   l'iscrizione confermata e ai loro docenti, con i due link scritti nel
 *   pannello (non si salvano). Una volta sola, anche a percorso chiuso.
 * - `avviso_foto_prova` `{ dieci, undici }`: la stessa email, solo a chi la
 *   chiede.
 * - `avviso_attestato_docenti`: l'attestato di partecipazione ai docenti,
 *   ognuno con il suo link personale. Una volta sola, anche a percorso
 *   chiuso; da allora, finche gli accessi sono attivi, l'attestato compare
 *   anche nell'area docenti.
 * - `avviso_attestato_docenti_prova`: la stessa email, come al referente,
 *   solo a chi la chiede; il pulsante apre l'attestato di esempio.
 */
export async function POST(request: Request) {
  const guard = await requireAdmin();
  if (guard.error !== null) return NextResponse.json({ error: guard.error }, { status: guard.status });
  const { client, chiamante } = guard;

  const body = (await request.json().catch(() => ({}))) as {
    azione?: unknown;
    id?: unknown;
    post?: unknown;
    dieci?: unknown;
    undici?: unknown;
  };

  if (body.azione === "avviso_riflessioni") return inviaAvvisoRiflessioni(client, chiamante.id);
  if (body.azione === "avviso_squadre") return inviaAvvisoSquadre(client, chiamante.id);
  if (body.azione === "avviso_squadre_prova") {
    return inviaProva(
      chiamante.email,
      avvisoSquadreEmailSubject(),
      avvisoSquadreEmailHtml({ nome: "" }),
      "avviso squadre",
    );
  }
  for (const chi of ["docenti", "studenti"] as const) {
    if (body.azione === `avviso_talk_${chi}`) return inviaAvvisoTalk(client, chiamante.id, chi);
    if (body.azione === `avviso_talk_${chi}_prova`) {
      const a = avvisoTalkPer(chi);
      if (!a) return NextResponse.json({ error: "Nessun talk in programma." }, { status: 409 });
      return inviaProva(chiamante.email, a.oggetto, avvisoTalkEmailHtml(a, "", chi), `avviso talk ${chi}`);
    }
  }
  if (body.azione === "avviso_notizie") return inviaNotizie(client, chiamante.id, body.post);
  if (body.azione === "avviso_notizie_prova") {
    const letti = leggiPostInstagram(body.post);
    if ("errore" in letti) return NextResponse.json({ error: letti.errore }, { status: 400 });
    const talk = talkPerNotizie();
    return inviaProva(
      chiamante.email,
      notizieStudentiEmailSubject(talk),
      notizieStudentiEmailHtml({ nome: "", talk, post: letti.post }),
      "notizie studenti",
    );
  }

  if (body.azione === "avviso_ringraziamento") return inviaRingraziamento(client, chiamante.id);
  if (body.azione === "avviso_ringraziamento_prova") {
    return inviaProva(
      chiamante.email,
      ringraziamentoStudentiEmailSubject(),
      ringraziamentoStudentiEmailHtml({ volontari: true }),
      "ringraziamento studenti",
    );
  }

  if (body.azione === "avviso_foto") {
    return inviaFoto(client, chiamante.id, { dieci: body.dieci, undici: body.undici });
  }
  if (body.azione === "avviso_foto_prova") {
    const link = leggiLinkFoto({ dieci: body.dieci, undici: body.undici });
    if ("errore" in link) return NextResponse.json({ error: link.errore }, { status: 400 });
    return inviaProva(chiamante.email, fotoEventoEmailSubject(), fotoEventoEmailHtml(link), "foto evento");
  }

  if (body.azione === "avviso_attestato_docenti") return inviaAttestatoDocenti(client, chiamante.id);
  if (body.azione === "avviso_attestato_docenti_prova") {
    const { chiusoAt } = await leggiChiusuraPercorso(client);
    return inviaProva(
      chiamante.email,
      attestatoDocenteEmailSubject(),
      attestatoDocenteEmailHtml({
        nome: "",
        ruolo: "referente",
        url: `${SITE_URL}/api/eventi/licei/admin/attestati?anteprima=referente`,
        areaAttiva: !chiusoAt,
      }),
      "attestato docenti",
    );
  }

  if (body.azione !== "revoca_docente") {
    return NextResponse.json({ error: "Azione non riconosciuta." }, { status: 400 });
  }
  const id = typeof body.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ error: "Docente non indicato." }, { status: 400 });

  const { data, error } = await client
    .from("licei_docenti")
    .update({ stato: "revocato", revocato_at: new Date().toISOString(), revocato_da: chiamante.id })
    .eq("id", id)
    .neq("stato", "revocato")
    .select("id")
    .maybeSingle();

  if (erroreSchemaMancante(error, "tabella")) {
    return NextResponse.json(
      { error: "La tabella dei docenti del progetto non esiste ancora: applica la migrazione 20261215000000." },
      { status: 503 },
    );
  }
  if (error) {
    if (error.code === "22P02") return NextResponse.json({ error: "Docente non trovato." }, { status: 404 });
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data) {
    // Nessuna riga toccata: o non esiste, o era gia revocato.
    const { data: esiste } = await client.from("licei_docenti").select("id").eq("id", id).maybeSingle();
    if (!esiste) return NextResponse.json({ error: "Docente non trovato." }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
