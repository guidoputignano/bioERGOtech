import { NextResponse } from "next/server";
import { Resend } from "resend";
import { utenteCorrente } from "@/lib/eventi/bando-server";
import { erroreSchemaMancante, liceiAdminClient, verificaIscrizioniAperte } from "@/lib/eventi/licei-server";
import { escapeLike } from "@/lib/eventi/licei-docenti";
import { altroRuoloDellAccount } from "@/lib/eventi/licei-correggi-email";
import { validateIscrizione, type IscrizioneInput } from "@/lib/eventi/licei-iscrizioni";
import { scuolaDaCodice, type ScuolaDaCodice } from "@/lib/eventi/licei-scuola";
import { studenteEmailHtml, studenteEmailSubject } from "@/lib/eventi/licei-email";
import { DICHIARAZIONE_STUDENTE_TESTO } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { currentConsent } from "@/lib/auth/consent-server";

/**
 * L'iscrizione di uno studente alla sua scuola, dal passo "Join your school"
 * (`app/auth/join`). L'account c'e gia: lo studente si registra come tutti, con
 * Google o con l'email, e qui aggiunge il codice. Per questo la rotta chiede
 * una sessione, e l'email e quella dell'account e non un campo da scrivere:
 * nessuno iscrive piu un altro conoscendone l'indirizzo, e un'iscrizione non
 * finisce sull'account del docente rimasto collegato sullo stesso computer.
 *
 * Ogni rifiuto porta un testo in italiano e un `code`: il passo e in inglese
 * come il resto del sito, e sceglie le sue parole dal codice.
 */
type Rifiuto =
  | "accesso"
  | "chiuse"
  | "dati"
  | "codice_sconosciuto"
  | "scuola_in_verifica"
  | "edizione_conclusa"
  | "gia_iscritto"
  | "altro_ruolo"
  | "consenso"
  | "troppi_tentativi"
  | "errore";

const rifiuta = (status: number, code: Rifiuto, error: string) =>
  NextResponse.json({ error, code }, { status, headers: { "Cache-Control": "no-store" } });

const NON_REGISTRATA = "Non è stato possibile registrare l'iscrizione. Riprova.";
const NON_STUDENTE =
  "Con questa email non è possibile iscriversi come studente. Se pensi ci sia un errore, scrivi a info@bioergotech.org.";

/** Sessione, email e iscrizioni aperte: quello che serve sia per leggere il codice sia per iscriversi. */
async function ingresso() {
  const client = liceiAdminClient();
  if (!client) return { errore: rifiuta(500, "errore", "Configurazione server mancante.") };
  const utente = await utenteCorrente();
  if (!utente.id || !utente.email) {
    return { errore: rifiuta(401, "accesso", "Accedi o registrati, poi inserisci il codice della tua scuola.") };
  }
  const cancello = await verificaIscrizioniAperte(utente.staff);
  if (!cancello.ok) return { errore: rifiuta(403, "chiuse", cancello.errore) };
  return { client, id: utente.id, email: utente.email.trim().toLowerCase(), staff: utente.staff };
}

function rifiutaScuola(esito: Exclude<ScuolaDaCodice["esito"], "trovata">) {
  if (esito === "sconosciuta") {
    return rifiuta(
      404,
      "codice_sconosciuto",
      "Codice non riconosciuto. Controlla di averlo copiato bene e chiedilo al tuo docente referente.",
    );
  }
  if (esito === "in_verifica") {
    return rifiuta(
      409,
      "scuola_in_verifica",
      "L'adesione del tuo istituto è ancora in verifica, quindi le iscrizioni non sono aperte. Il tuo docente referente sarà avvisato appena lo sarà.",
    );
  }
  if (esito === "edizione_conclusa") {
    return rifiuta(
      410,
      "edizione_conclusa",
      "Questo codice è dell'edizione 2026, che si è conclusa. Per la nuova edizione chiedi al tuo docente il nuovo codice della scuola.",
    );
  }
  return rifiuta(500, "errore", "Non è stato possibile leggere il codice. Riprova.");
}

/* ── Limite in memoria sui codici provati (best effort: vale per istanza del server) ── */

const FINESTRA_MS = 10 * 60 * 1000;
const MAX_CODICI = 30;
/** Per account e non per indirizzo: una classe intera esce dalla stessa rete della scuola. */
const provati = new Map<string, { n: number; da: number }>();

function troppiCodici(userId: string): boolean {
  const adesso = Date.now();
  if (provati.size > 1000) for (const [k, v] of provati) if (adesso - v.da >= FINESTRA_MS) provati.delete(k);
  const c = provati.get(userId);
  if (!c || adesso - c.da >= FINESTRA_MS) {
    provati.set(userId, { n: 1, da: adesso });
    return false;
  }
  c.n += 1;
  return c.n > MAX_CODICI;
}

/** GET ?codice=LIC-XXXXXXXX: la scuola del codice, mentre lo studente lo scrive. Solo nome e comune. */
export async function GET(request: Request) {
  try {
    const chi = await ingresso();
    if (chi.errore) return chi.errore;
    if (troppiCodici(chi.id)) {
      return rifiuta(429, "troppi_tentativi", "Troppi tentativi in poco tempo. Riprova tra qualche minuto.");
    }
    const scuola = await scuolaDaCodice(chi.client, (new URL(request.url).searchParams.get("codice") ?? "").slice(0, 40));
    if (scuola.esito !== "trovata") return rifiutaScuola(scuola.esito);
    return NextResponse.json(
      { istituto: scuola.istituto, comune: scuola.comune },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (err) {
    console.error("Licei codice scuola:", err);
    return rifiuta(500, "errore", "Non è stato possibile leggere il codice. Riprova.");
  }
}

export async function POST(request: Request) {
  try {
    const chi = await ingresso();
    if (chi.errore) return chi.errore;
    const { client, id: userId, email, staff } = chi;

    const body = (await request.json().catch(() => null)) as Partial<IscrizioneInput> | null;
    const input = { ...body, email } as IscrizioneInput;
    const errore = validateIscrizione(input);
    if (errore) return rifiuta(400, "dati", errore);

    const nome = input.nome.trim();
    const cognome = input.cognome.trim();

    // ── L'istituto ──
    const adesione = await scuolaDaCodice(client, input.codice);
    if (adesione.esito !== "trovata") return rifiutaScuola(adesione.esito);

    // ── Gia iscritto? ──
    // Anche un'iscrizione rifiutata o ritirata conta: la riapre il docente.
    // `escapeLike`: in un pattern di ilike "_" vale qualsiasi carattere, e
    // "mario_rossi@" risultava gia iscritto se c'era "mario.rossi@".
    const { data: esistente } = await client
      .from("licei_iscrizioni")
      .select("id, stato")
      .eq("adesione_id", adesione.id)
      .ilike("email", escapeLike(email))
      .maybeSingle();

    if (esistente) {
      return rifiuta(
        409,
        "gia_iscritto",
        "Con questa email risulti già iscritto a questo istituto. Se pensi ci sia un errore, parlane con il tuo docente referente.",
      );
    }

    // ── Un docente non si iscrive come studente ──
    // Con l'email o l'account di un docente del progetto o di un referente,
    // lo stesso account avrebbe la vista da docente e quella da studente; la
    // guardia ferma il docente del progetto e gli toglierebbe l'accesso, e un
    // referente si ritroverebbe iscritto come studente della sua scuola.
    // Prima della migrazione 20261215000000 la tabella dei docenti non c'e e
    // quel controllo non serve.
    const docenti = await Promise.all([
      client
        .from("licei_docenti")
        .select("id")
        .ilike("email", escapeLike(email))
        .in("stato", ["invitato", "attivo"])
        .limit(1),
      client.from("licei_docenti").select("id").eq("user_id", userId).in("stato", ["invitato", "attivo"]).limit(1),
      client.from("licei_adesioni").select("id").ilike("referente_email", escapeLike(email)).limit(1),
      client.from("licei_adesioni").select("id").eq("user_id", userId).limit(1),
    ]);
    const erroreDocenti = docenti.map((r) => r.error).find((e) => e && !erroreSchemaMancante(e, "tabella"));
    if (erroreDocenti) {
      console.error("Licei iscrizione: controllo docenti fallito:", erroreDocenti.message);
      return rifiuta(500, "errore", NON_REGISTRATA);
    }
    if (docenti.some((r) => (r.data ?? []).length > 0)) return rifiuta(409, "altro_ruolo", NON_STUDENTE);

    // ── Un account con un altro ruolo non diventa uno studente ──
    // Un commissario, un membro della Fondazione o un partecipante
    // dell'universita cambierebbe area. Lo staff in anteprima passa.
    if (!staff) {
      const ruolo = await altroRuoloDellAccount(client, userId);
      if (ruolo === undefined) return rifiuta(500, "errore", NON_REGISTRATA);
      // Un'altra iscrizione ai licei non conta qui: e sempre uno studente.
      if (ruolo && ruolo !== "iscrizione") return rifiuta(409, "altro_ruolo", NON_STUDENTE);
    }

    // ── Il consenso dell'account ──
    // Eta, informativa e regolamento si accettano una volta sola, con l'account.
    // Chi non l'ha fatto per i documenti in vigore passa prima da /auth/consent.
    const consenso = await currentConsent(client, userId);
    if (consenso === undefined) return rifiuta(500, "errore", NON_REGISTRATA);
    if (!consenso) {
      return rifiuta(403, "consenso", "Prima di iscriverti conferma l'età e accetta l'informativa privacy e il regolamento.");
    }

    const adesso = new Date().toISOString();

    const { error: erroreInsert } = await client.from("licei_iscrizioni").insert({
      adesione_id: adesione.id,
      user_id: userId,
      nome,
      cognome,
      email,
      classe: input.classe.trim(),
      anno_corso: Number(input.anno_corso),
      consenso_privacy: true,
      // Quando lo ha dato davvero: con l'account, non adesso.
      consenso_privacy_ts: consenso.ts,
      // La colonna dichiara_autorizzazione resta per le iscrizioni fatte con il
      // modello precedente (modulo dei genitori). Le dichiarazioni di adesso
      // vivono nel jsonb, con il testo esatto mostrato e l'ora: così non serve
      // una migrazione per registrarle.
      dichiara_autorizzazione: false,
      dichiarazioni_testo: {
        // La casella di questo passo, e il consenso dell'account con la sua
        // frase, la sua ora e da dove viene. Le tre chiavi dicono che cosa copre
        // quel consenso. Nelle iscrizioni di prima contengono il testo della loro
        // casella, oppure `combinata` ha la frase unica di allora.
        iscrizione: DICHIARAZIONE_STUDENTE_TESTO,
        consenso_account: { testo: consenso.testo, ts: consenso.ts, origine: consenso.origine },
        privacy: true,
        eta_14: true,
        regolamento: true,
        // Il passo non la chiede piu: la newsletter si sceglie altrove.
        newsletter: null,
        // Le versioni che ha accettato, che sono quelle in vigore adesso.
        versioni: consenso.versioni,
        ts: adesso,
      },
    });

    if (erroreInsert) {
      if (erroreInsert.code === "23505") {
        return rifiuta(409, "gia_iscritto", "Con questa email risulti già iscritto a questo istituto.");
      }
      console.error("Licei iscrizione insert error:", erroreInsert);
      return rifiuta(500, "errore", NON_REGISTRATA);
    }

    // ── Email allo studente ──
    if (process.env.RESEND_API_KEY) {
      try {
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: "Fondazione bioERGOtech <noreply@bioergotech.org>",
          to: email,
          subject: studenteEmailSubject(),
          html: studenteEmailHtml({ nome, istituto: adesione.istituto }),
        });
      } catch (mailErr) {
        console.error("Licei student email failed:", mailErr);
      }
    }

    return NextResponse.json({ success: true, istituto: adesione.istituto });
  } catch (err) {
    console.error("Licei iscrizione error:", err);
    return rifiuta(500, "errore", "Iscrizione non riuscita. Riprova.");
  }
}
