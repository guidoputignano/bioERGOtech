/**
 * I testi delle email del 10 dicembre alle squadre del percorso dei licei
 * (le regole sono in lib/eventi/licei-annunci.ts). Agli studenti del tu, al
 * docente referente del Lei. Stessa cornice delle altre email dell'evento.
 *
 * Nessuna delle tre dice la posizione in classifica: il podio si annuncia
 * alla fine della giornata, dopo le presentazioni.
 */

import { EVENT } from "@/app/eventi/vivere-piu-a-lungo/content";
import { LICEI } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { PIEDE_TESTO, escapeHtml, involucroHtml, type EmailBiglietto } from "@/lib/eventi/email";

/** "Vivere più a lungo". */
const NOME_BREVE = EVENT.titolo.split(":")[0];
const FINALISTI = LICEI.progettiSulPalco;

const suUnaRiga = (v: string) => v.replace(/\s+/g, " ").trim();

const p = (html: string, margine = "0 0 16px") =>
  `<p style="color:#4A5568;font-size:15px;line-height:1.7;margin:${margine};">${html}</p>`;

const firma = p("Fondazione bioERGOtech", "0");

/** Il numero a cui i finalisti scrivono alle 8:35, per farsi rintracciare dalla Fondazione. */
const TELEFONO_FINALISTI = "+39 340 525 8406";
const WHATSAPP_FINALISTI = "https://wa.me/393405258406";

/* ── Ai capigruppo, prima dell'evento ─────────────────────────────────── */

export type EmailCapogruppoInput = { nome: string; squadra: string };

export function emailCapogruppo(input: EmailCapogruppoInput): EmailBiglietto {
  const nome = suUnaRiga(input.nome);
  const squadra = suUnaRiga(input.squadra);

  const subject = `10 dicembre, «${NOME_BREVE}»: una richiesta per te, capogruppo`;
  const intro = "Grazie per il lavoro che hai fatto con la tua squadra in queste settimane.";

  const arrivo =
    "Giovedì 10 dicembre, al PalaMazzola, ti chiediamo una cosa come capogruppo. Gli ingressi aprono alle 7:45. Tu entra dalla zona VIP, in Via Venezia, e da lì scendi nell'area riservata, dove ti accoglie il nostro staff. Di tutta la squadra passi di qui solo tu: gli altri entrano normalmente dall'ingresso principale.";
  const importante =
    "Importante: come capogruppo devi essere già dentro entro le 8:00. Una volta sceso, lo staff ti spiega come si svolge la mattinata.";
  const pratiche = [
    "arriva in tempo: dalle 7:45 puoi entrare, e alle 8:00 devi essere già dentro, passando dalla zona VIP di Via Venezia;",
    `all'ingresso lo staff ha l'elenco dei capigruppo: ti basta dire nome, cognome e squadra${squadra ? ` (${squadra})` : ""}. Tieni a portata di mano un documento.`,
  ];
  const saluti = "Ci vediamo giovedì mattina.";
  const docente =
    "Gentile docente referente, in copia: Le chiediamo di girare questa indicazione al capogruppo e di ricordargliela, in particolare l'orario: deve essere dentro, dalla zona VIP di Via Venezia, entro le 8:00. La ringraziamo per il lavoro svolto con i ragazzi.";

  const corpo = `${p(
    escapeHtml(arrivo)
      .replace("zona VIP, in Via Venezia", "<strong>zona VIP, in Via Venezia</strong>"),
  )}
      ${p(escapeHtml(importante).replace("entro le 8:00", "<strong>entro le 8:00</strong>"))}
      <p style="color:#0A1628;font-size:15px;font-weight:700;margin:0 0 8px;">Due cose pratiche</p>
      <ul style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 20px;padding-left:22px;">${pratiche
        .map((t) => `<li style="margin:0 0 6px;">${escapeHtml(t)}</li>`)
        .join("")}</ul>
      ${p(escapeHtml(saluti))}
      ${firma}
      <div style="background:#ffffff;border:1px solid #E2E8F0;border-radius:10px;padding:14px 18px;margin-top:24px;">
        <p style="color:#4A5568;font-size:14px;line-height:1.6;margin:0;font-style:italic;">${escapeHtml(docente)}</p>
      </div>`;

  const html = involucroHtml({ subject, saluto: `Ciao ${escapeHtml(nome)},`, intro, corpo });
  const text = [
    `Ciao ${nome},`,
    "",
    intro,
    "",
    arrivo,
    "",
    importante,
    "",
    "Due cose pratiche:",
    ...pratiche.map((t) => `- ${t}`),
    "",
    saluti,
    "",
    "Fondazione bioERGOtech",
    "",
    docente,
    ...PIEDE_TESTO,
  ].join("\n");
  return { subject, html, text };
}

/* ── Alle 8:35, ai finalisti ──────────────────────────────────────────── */

export type EmailFinalistaInput = {
  nome: string;
  squadra: string;
  /** Il nome del capogruppo, per chi non lo è. */
  capogruppo: string | null;
  /** True se chi riceve è il capogruppo: è già nell'area riservata. */
  eCapogruppo: boolean;
};

export function emailFinalista(input: EmailFinalistaInput): EmailBiglietto {
  const nome = suUnaRiga(input.nome);
  const squadra = suUnaRiga(input.squadra);
  const capogruppo = input.capogruppo ? suUnaRiga(input.capogruppo) : "";

  const subject = `Ci siete: siete tra i ${FINALISTI} finalisti di «${NOME_BREVE}»`;
  const intro = `Ci siamo. La tua squadra, ${squadra}, è tra i ${FINALISTI} progetti finalisti del percorso «${NOME_BREVE}». Complimenti a te e a tutto il gruppo.`;
  const palco = input.eCapogruppo
    ? "Oggi salite sul palco: presenterete il vostro progetto davanti alla Commissione e al pubblico. Tu, come capogruppo, sei già nell'area riservata."
    : `Oggi salite sul palco: presenterete il vostro progetto davanti alla Commissione e al pubblico. ${
        capogruppo ? `${capogruppo}, il vostro capogruppo,` : "Il vostro capogruppo"
      } è già nell'area riservata.`;
  // Chi è in platea resta dov'è: lo si rintraccia dal messaggio, non lo si
  // cerca fra centinaia di ragazzi.
  const contatto = input.eCapogruppo
    ? `Adesso scrivi subito un messaggio WhatsApp al ${TELEFONO_FINALISTI} con nome, cognome e squadra: così ti rintracciamo e ti diciamo noi quando tocca a voi.`
    : `Adesso resta al tuo posto e scrivi subito un messaggio WhatsApp al ${TELEFONO_FINALISTI} con nome, cognome e squadra: così ti rintracciamo e ti diciamo noi dove andare e quando tocca a voi.`;
  const podio =
    "Il podio, cioè i primi tre, si annuncia oggi stesso alla fine della giornata, dopo tutte le presentazioni. Quindi conta davvero come raccontate il vostro lavoro. In bocca al lupo.";
  const saluti = "A tra poco sul palco,";

  const corpo = `${p(escapeHtml(palco))}
      ${p(
        escapeHtml(contatto)
          .replace("scrivi subito un messaggio WhatsApp", "<strong>scrivi subito un messaggio WhatsApp</strong>")
          .replace(
            TELEFONO_FINALISTI,
            `<a href="${WHATSAPP_FINALISTI}" style="color:#008F6B;font-weight:700;text-decoration:underline;">${TELEFONO_FINALISTI}</a>`,
          ),
      )}
      ${p(escapeHtml(podio))}
      ${p(escapeHtml(saluti), "0 0 4px")}
      ${firma}`;

  const html = involucroHtml({ subject, saluto: `Ciao ${escapeHtml(nome)},`, intro, corpo });
  const text = [
    `Ciao ${nome},`,
    "",
    intro,
    "",
    palco,
    "",
    contatto,
    `WhatsApp: ${WHATSAPP_FINALISTI}`,
    "",
    podio,
    "",
    saluti,
    "Fondazione bioERGOtech",
    ...PIEDE_TESTO,
  ].join("\n");
  return { subject, html, text };
}

/* ── Alle 8:35, alle altre squadre ────────────────────────────────────── */

export type EmailNonFinalistaInput = { nome: string; squadra: string };

export function emailNonFinalista(input: EmailNonFinalistaInput): EmailBiglietto {
  const nome = suUnaRiga(input.nome);
  const squadra = suUnaRiga(input.squadra);

  const subject = `Grazie per «${NOME_BREVE}»`;
  const intro = `Grazie davvero. Tu e la squadra ${squadra} avete portato un progetto a «${NOME_BREVE}», e questo da solo non era scontato: dietro c'è tempo, studio e un'idea in cui avete creduto.`;
  const esito = `Per le presentazioni di oggi la Commissione ha potuto sceglierne ${
    FINALISTI === 10 ? "dieci" : String(FINALISTI)
  }, e questa volta ${squadra} non rientra tra quelli. Te lo diciamo con stima: il livello era alto, e restare fuori dai ${
    FINALISTI === 10 ? "dieci" : String(FINALISTI)
  } non toglie valore a quello che avete costruito.`;
  const giornata =
    "Oggi però è anche la vostra giornata. Restate con noi: ci sono le presentazioni, gli interventi degli ospiti e il resto dell'evento. Siete parte di questo percorso come tutti gli altri.";
  const saluti = "Grazie ancora, e a presto.";

  const corpo = `${p(escapeHtml(esito))}
      ${p(escapeHtml(giornata))}
      ${p(escapeHtml(saluti), "0 0 4px")}
      ${firma}`;

  const html = involucroHtml({ subject, saluto: `Ciao ${escapeHtml(nome)},`, intro, corpo });
  const text = [`Ciao ${nome},`, "", intro, "", esito, "", giornata, "", saluti, "Fondazione bioERGOtech", ...PIEDE_TESTO].join(
    "\n",
  );
  return { subject, html, text };
}
