/**
 * Email di conferma dell'adesione di un istituto. Stessa impronta grafica
 * delle altre email transazionali del sito. Niente trattini lunghi.
 *
 * Fa una cosa in piu della semplice ricevuta: consegna al docente il codice
 * dell'istituto, che e lo strumento con cui fara partire tutto il resto. Va
 * scritto in modo che si possa incollare in una circolare senza riscriverlo.
 */

import {
  AVVISO_RIFLESSIONI_OGGETTO,
  AVVISO_RIFLESSIONI_TESTO,
  AVVISO_SQUADRE_OGGETTO,
  AVVISO_SQUADRE_TESTO,
  NOTIZIE_STUDENTI_TESTO,
  oggettoNotizie,
  COMMISSIONE_PATH,
  CONTATTI_LICEI,
  DICHIARAZIONE_INVITO_DOCENTE_TESTO,
  GUIDA_PATH,
  INFORMATIVA_SCUOLE_PATH,
  INFORMATIVA_STUDENTI_PATH,
  ISCRIZIONE_PATH,
  ISTRUZIONI_DOCENTE_PATH,
  LICEI,
  LICEI_PATH,
  REFERENTE_PATH,
  SCADENZA_CONSEGNA_TARDIVA_LABEL,
  SITE_URL,
  SQUADRA_MAX,
  STUDENTE_PATH,
  ruoloCommissioneLabel,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { SOCIAL, type PostInstagram } from "@/lib/social";
import { luogoTalk, talkPath, type Talk } from "@/app/eventi/vivere-piu-a-lungo/talk/content";
import { GUIDA_COMMISSIONE_SLUG, PROGETTI_MAX_PER_GIUDICE, VIDEO_GIUDICI_ANCORA } from "@/app/eventi/vivere-piu-a-lungo/licei/smistamento";
import {
  RINGRAZIAMENTO_OGGETTO,
  RINGRAZIAMENTO_PDF_PATH,
  RINGRAZIAMENTO_TESTO,
  mailtoConOggetto,
} from "@/lib/eventi/licei-ringraziamento";
import {
  ATTESTATO_DOCENTI_OGGETTO,
  ATTESTATO_DOCENTI_TESTO,
  type RuoloAttestatoDocente,
} from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/docenti";
import { FOTO_CONTATTO, FOTO_OGGETTO, FOTO_TESTO, type LinkFoto } from "@/lib/eventi/licei-foto";

export type LiceiEmailInput = {
  referente: string;
  istituto: string;
  codice: string;
  studentiPrevisti: number;
  aggiornata: boolean;
  /**
   * Link per impostare la password: account appena creato, o gia esistente ma
   * senza alcun accesso. Senza link, l'email spiega come accedere.
   */
  setPasswordUrl?: string;
  /** Conferma automatica: l'adesione e gia attiva, il codice si puo usare. */
  confermataSubito?: boolean;
};

export function liceiEmailSubject(aggiornata: boolean): string {
  return aggiornata
    ? `Adesione aggiornata . ${LICEI.titolo}`
    : `Adesione ricevuta . ${LICEI.titolo}`;
}

export function liceiEmailHtml(input: LiceiEmailInput): string {
  const { referente, istituto, codice, studentiPrevisti, aggiornata, setPasswordUrl, confermataSubito } = input;
  const bandoUrl = `${SITE_URL}${LICEI_PATH}`;

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    <div style="background:#0A1628;padding:32px 40px;border-radius:12px 12px 0 0;">
      <h1 style="color:#00C896;font-size:22px;margin:0;font-weight:700;">Fondazione bioERGOtech</h1>
      <p style="color:#94A3B8;font-size:13px;margin:4px 0 0;">${LICEI.titolo}</p>
    </div>

    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">
        ${aggiornata ? `Adesione aggiornata` : `Grazie, l'adesione è arrivata.`}
      </h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Gentile ${referente}, abbiamo registrato l'adesione di <strong>${istituto}</strong> al percorso
        formativo, con ${studentiPrevisti} studenti previsti. ${
          confermataSubito
            ? "L'adesione è già confermata: in un'email separata trova il codice e il link da girare agli studenti."
            : "La verifichiamo e le confermiamo l'attivazione nei prossimi giorni."
        }
      </p>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:24px;text-align:center;margin-bottom:24px;">
        <p style="color:#718096;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 12px;">Codice del vostro istituto</p>
        <p style="color:#0A1628;font-size:26px;font-weight:800;letter-spacing:0.12em;font-family:monospace;margin:0 0 12px;">${codice}</p>
        <p style="color:#4A5568;font-size:13px;line-height:1.6;margin:0;">
          ${
            confermataSubito
              ? "Serve agli studenti per iscriversi al percorso. Il link pronto da mettere in circolare è nell'email di conferma."
              : "Serve agli studenti per iscriversi al percorso. Lo riceverà di nuovo, insieme al link di iscrizione, quando apriremo le iscrizioni: non deve distribuirlo adesso."
          }
        </p>
      </div>

      <p style="color:#718096;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 10px;">Che cosa succede adesso</p>
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:20px;margin-bottom:24px;">
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0 0 12px;">
          <strong style="color:#0A1628;">1.</strong> ${
            confermataSubito
              ? "L'adesione dell'istituto è già confermata."
              : "Confermiamo l'adesione dell'istituto e le scriviamo."
          }
        </p>
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0 0 12px;">
          <strong style="color:#0A1628;">2.</strong> Le comunichiamo i termini per la raccolta delle
          candidature, che il bando affida al referente del consorzio degli istituti superiori.
        </p>
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0 0 12px;">
          <strong style="color:#0A1628;">3.</strong> Lei promuove il percorso fra gli studenti del
          triennio e gli studenti si iscrivono da soli, con il codice qui sopra. Non dovrà trascrivere
          elenchi: le iscrizioni arrivano nella sua area riservata e lei le conferma una per una.
        </p>
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0;">
          <strong style="color:#0A1628;">4.</strong> Il percorso si chiude il ${LICEI.dataLabel.toLowerCase()}
          al ${LICEI.luogo}, dove i ${LICEI.progettiSulPalco} progetti migliori salgono sul palco.
        </p>
      </div>

      <div style="background:#FFF8E6;border-left:3px solid #E4B33C;border-radius:0 6px 6px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="color:#75570F;font-size:13.5px;line-height:1.65;margin:0;">
          <strong>Da preparare intanto.</strong> Per il corso non servono moduli: gli studenti di
          almeno 14 anni si iscrivono e acconsentono da sé. Per gli studenti che parteciperanno
          all'evento finale servono invece i moduli su foto e video, che restano in custodia
          all'istituto. Li scarica, già intestati al vostro istituto, dalla sua area riservata:
          <a href="${SITE_URL}${REFERENTE_PATH}" style="color:#8A6100;font-weight:700;">${SITE_URL}${REFERENTE_PATH}</a>
        </p>
      </div>

      ${
        setPasswordUrl
          ? `<div style="background:#f0fdf9;border-left:3px solid #00C896;border-radius:0 6px 6px 0;padding:16px 20px;margin-bottom:24px;">
              <p style="color:#065f46;font-size:14px;line-height:1.6;margin:0;">
                Abbiamo creato il suo account, da cui potrà seguire le iscrizioni dei suoi studenti.
                <a href="${setPasswordUrl}" style="color:#008F6B;font-weight:700;">Imposti la password</a>.
              </p>
            </div>`
          : ""
      }

      <p style="margin:0 0 24px;">
        <a href="${bandoUrl}" style="color:#008F6B;font-size:14px;font-weight:600;text-decoration:none;">Rileggi il bando &rarr;</a>
      </p>

      <hr style="border:none;border-top:1px solid #E2E8F0;margin:32px 0;" />
      <p style="color:#A0AEC0;font-size:12px;margin:0;line-height:1.6;">
        Per qualsiasi domanda scriva a
        <a href="mailto:${CONTATTI_LICEI.fondazione.email}" style="color:#008F6B;">${CONTATTI_LICEI.fondazione.email}</a>
        oppure a
        <a href="mailto:${CONTATTI_LICEI.organizzazione.email}" style="color:#008F6B;">${CONTATTI_LICEI.organizzazione.email}</a>.<br>
        Fondazione bioERGOtech e SafesPro .
        <a href="${SITE_URL}${GUIDA_PATH}" style="color:#008F6B;">Chi fa cosa, passo per passo</a> .
        <a href="${SITE_URL}" style="color:#008F6B;">www.bioergotech.org</a>
      </p>
    </div>
  </div>`;
}

/* ── Email allo studente che si iscrive ───────────────────────────────── */

export type StudenteEmailInput = {
  nome: string;
  istituto: string;
  /**
   * Link per impostare la password: account appena creato, o gia esistente ma
   * senza alcun accesso. Senza link, l'email spiega come accedere.
   */
  setPasswordUrl?: string;
};

export function studenteEmailSubject(): string {
  return `Iscrizione ricevuta . ${LICEI.titolo}`;
}

/**
 * Email allo studente. Diversa nel tono da quella al referente: si da del tu
 * e si dicono due cose che altrimenti scoprirebbe dopo, cioe che la scuola lo
 * deve riconoscere e che senza il modulo firmato non partecipa.
 */
export function studenteEmailHtml(input: StudenteEmailInput): string {
  const { nome, istituto, setPasswordUrl } = input;

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    <div style="background:#0A1628;padding:32px 40px;border-radius:12px 12px 0 0;">
      <h1 style="color:#00C896;font-size:22px;margin:0;font-weight:700;">Fondazione bioERGOtech</h1>
      <p style="color:#94A3B8;font-size:13px;margin:4px 0 0;">${LICEI.titolo}</p>
    </div>

    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">Ciao ${esc(nome)}, ci sei.</h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Abbiamo ricevuto la tua iscrizione al percorso, tramite <strong>${esc(istituto)}</strong>.
      </p>

      <p style="color:#718096;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 10px;">Due cose da fare</p>
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:20px;margin-bottom:24px;">
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0 0 14px;">
          <strong style="color:#0A1628;">1. ${setPasswordUrl ? "Imposta la password." : "Accedi al tuo account."}</strong> Il tuo account è
          personale: non condividere password o credenziali con altre persone. Per assistenza o per
          chiudere l'account scrivi a info@bioergotech.org.
        </p>
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0;">
          <strong style="color:#0A1628;">2. Aspetta la conferma.</strong> Il tuo referente controlla
          l'elenco e conferma le iscrizioni della vostra scuola. Ti scriviamo appena è fatto.
        </p>
      </div>

      ${
        setPasswordUrl
          ? `<div style="background:#f0fdf9;border-left:3px solid #00C896;border-radius:0 6px 6px 0;padding:16px 20px;margin-bottom:24px;">
              <p style="color:#065f46;font-size:14px;line-height:1.6;margin:0;">
                Abbiamo creato il tuo account, che ti servirà per seguire le lezioni.
                <a href="${setPasswordUrl}" style="color:#008F6B;font-weight:700;">Imposta la password</a>.
              </p>
            </div>`
          : `<div style="background:#f0fdf9;border-left:3px solid #00C896;border-radius:0 6px 6px 0;padding:16px 20px;margin-bottom:24px;">
              <p style="color:#065f46;font-size:14px;line-height:1.6;margin:0;">
                Con questa email hai già un account sul sito: accedi con la tua password da
                <a href="${SITE_URL}/auth/login" style="color:#008F6B;font-weight:700;">questa pagina</a>.
                Se non hai mai impostato una password, o non la ricordi, usa
                <a href="${SITE_URL}/auth/forgot-password" style="color:#008F6B;font-weight:700;">Password dimenticata</a>
                e ti mandiamo un link.
              </p>
            </div>`
      }

      <p style="color:#4A5568;font-size:14px;line-height:1.7;margin:0 0 24px;">
        Il percorso è online e fuori dall'orario scolastico, quindi non ti toglie ore di lezione.
        Si chiude il ${LICEI.dataLabel.toLowerCase()} al ${LICEI.luogo}, dove i
        ${LICEI.progettiSulPalco} progetti migliori vengono presentati dal palco. Da chi li ha
        fatti, cioè da voi.
      </p>

      <hr style="border:none;border-top:1px solid #E2E8F0;margin:32px 0;" />
      <p style="color:#A0AEC0;font-size:12px;margin:0;line-height:1.6;">
        Per qualsiasi dubbio parlane prima con il tuo docente referente. Se serve, scrivi a
        <a href="mailto:${CONTATTI_LICEI.fondazione.email}" style="color:#008F6B;">${CONTATTI_LICEI.fondazione.email}</a>.<br>
        Fondazione bioERGOtech e SafesPro .
        <a href="${SITE_URL}${GUIDA_PATH}" style="color:#008F6B;">Chi fa cosa, passo per passo</a> .
        <a href="${SITE_URL}${LICEI_PATH}" style="color:#008F6B;">Il bando</a>
      </p>
    </div>
  </div>`;
}

/* ── Fase 3. Consegna, Commissione, finalisti ─────────────────────────── */

export const INTESTAZIONE = `
    <div style="background:#0A1628;padding:32px 40px;border-radius:12px 12px 0 0;">
      <h1 style="color:#00C896;font-size:22px;margin:0;font-weight:700;">Fondazione bioERGOtech</h1>
      <p style="color:#94A3B8;font-size:13px;margin:4px 0 0;">${LICEI.titolo}</p>
    </div>`;

export const chiusura = (extra = ""): string => `
      <hr style="border:none;border-top:1px solid #E2E8F0;margin:32px 0;" />
      <p style="color:#A0AEC0;font-size:12px;margin:0;line-height:1.6;">
        ${extra}
        Fondazione bioERGOtech e SafesPro .
        <a href="${SITE_URL}${GUIDA_PATH}" style="color:#008F6B;">Chi fa cosa</a> .
        <a href="${SITE_URL}${LICEI_PATH}" style="color:#008F6B;">Il bando</a> .
        <a href="mailto:${CONTATTI_LICEI.fondazione.email}" style="color:#008F6B;">${CONTATTI_LICEI.fondazione.email}</a> .
        <a href="${SOCIAL.instagram}" style="color:#008F6B;">Instagram</a>
      </p>`;

export type ConsegnaEmailInput = {
  nome: string;
  squadra: string;
  titolo: string;
  istituto: string;
  /** Consegna dopo il termine del concorso: niente Commissione nel testo, niente "fuori concorso". */
  tardiva?: boolean;
};

export function consegnaEmailSubject(): string {
  return `Progetto consegnato . ${LICEI.titolo}`;
}

/**
 * Ricevuta della consegna, a tutta la squadra e non al solo capitano. Chi
 * non ha premuto il bottone ha comunque diritto di sapere che e stato
 * premuto, e su quale versione del lavoro.
 */
export function consegnaEmailHtml(input: ConsegnaEmailInput): string {
  const { nome, squadra, titolo, istituto, tardiva } = input;

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">Consegnato, ${nome}.</h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Il progetto della squadra <strong>${squadra}</strong>, per ${istituto}, è arrivato. Da questo
        momento non è più modificabile${tardiva ? "." : ": è la versione che la Commissione leggerà."}
      </p>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:24px;margin-bottom:24px;">
        <p style="color:#718096;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 8px;">Il vostro progetto</p>
        <p style="color:#0A1628;font-size:17px;font-weight:700;margin:0;line-height:1.5;">${titolo}</p>
      </div>

      <p style="color:#4A5568;font-size:14px;line-height:1.7;margin:0 0 24px;">
        ${
          tardiva
            ? `Il progetto vale per l'attestato di partecipazione: se hai completato anche le lezioni del percorso entro giovedì 10 dicembre, lo scarichi dalla tua area da venerdì 11 dicembre.`
            : `Adesso tocca alla Commissione. Valuta sui sei criteri dell'art. 7, gli stessi che avete
        trovato nel modulo di consegna, e i ${LICEI.progettiSulPalco} progetti migliori vengono
        presentati il ${LICEI.dataLabel.toLowerCase()} al ${LICEI.luogo}. Se siete fra quelli vi
        scriviamo noi, e all'evento vi iscriviamo noi: non dovete fare niente.`
        }
      </p>
      ${chiusura()}
    </div>
  </div>`;
}

export type CommissarioEmailInput = {
  nome: string;
  ruolo: string;
  diritto_voto: boolean;
  /** Il link per scegliere la password: a chi ha l'account nuovo, e anche a chi lo aveva gia. */
  setPasswordUrl?: string;
  /** L'indirizzo con cui si accede, se diverso da quello a cui scriviamo (un mentor). */
  loginEmail?: string;
  /** L'account e stato creato adesso. */
  nuovo?: boolean;
  /** L'account e gia stato usato: basta accedere con le credenziali di sempre. */
  giaEntrato?: boolean;
  /** Il promemoria a chi e in Commissione da un giorno e non e ancora entrato nell'area. */
  promemoria?: boolean;
};

export function commissarioEmailSubject(promemoria = false): string {
  return promemoria ? "Commissione: come entrare nella sua area" : `Commissione di valutazione . ${LICEI.titolo}`;
}

/**
 * Email al membro della Commissione. Dice subito la cosa che gli serve
 * sapere per non sbagliare: se ha diritto di voto o se, come il referente
 * del consorzio nell'art. 8, siede con funzioni consultive.
 */
export function commissarioEmailHtml(input: CommissarioEmailInput): string {
  const { nome, ruolo, diritto_voto, setPasswordUrl, loginEmail, nuovo = true, giaEntrato = false, promemoria = false } = input;
  const loginUrl = `${SITE_URL}/auth/login?returnTo=${encodeURIComponent(COMMISSIONE_PATH)}`;
  const areaUrl = `${SITE_URL}${COMMISSIONE_PATH}`;
  const conIndirizzo = loginEmail
    ? ` Per accedere usi l'indirizzo <strong>${esc(loginEmail)}</strong>.`
    : "";

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">Gentile ${nome},</h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        ${
          promemoria
            ? `le riscriviamo perché non risulta ancora entrato nell'area della Commissione del percorso ${LICEI.titolo}. Bastano due minuti: entrare e scegliere i temi, così il 26 novembre le affidiamo i progetti più vicini al suo campo.`
            : `la ringraziamo per aver accettato di far parte della Commissione di valutazione del percorso
        ${LICEI.titolo}${ruolo ? `, in qualità di ${ruoloCommissioneLabel(ruolo).toLowerCase()}` : ""}.`
        }
      </p>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:22px;margin-bottom:24px;">
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0 0 14px;">
          <strong style="color:#0A1628;">Come funziona.</strong> Nella sua area trova i progetti
          consegnati e una scheda per ciascuno, con i sei criteri dell'art. 7 e i rispettivi
          massimi, per un totale di ${LICEI.punteggioMassimo} punti. Vede solo le sue schede: il
          punteggio degli altri commissari non le compare, così il suo giudizio resta indipendente.
        </p>
        ${
          diritto_voto
            ? `<p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0 0 14px;">
          <strong style="color:#0A1628;">I suoi temi.</strong> Appena entra, scelga i temi in cui
          si sente più competente: il 26 novembre, chiuse le consegne, i progetti vengono smistati
          e a lei arrivano soprattutto quelli su quei temi, al massimo ${PROGETTI_MAX_PER_GIUDICE}:
          circa due ore in tutto, da distribuire come preferisce fino al 3 dicembre.
        </p>`
            : ""
        }
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0;">
          <strong style="color:#0A1628;">${diritto_voto ? "Il suo voto conta nella media." : "Funzioni consultive."}</strong>
          ${
            diritto_voto
              ? "Una scheda entra in classifica solo quando la chiude, quindi la compili per intero e la confermi."
              : "Come previsto dall'art. 8 per il referente del consorzio, può leggere i progetti e lasciare note, ma i suoi punteggi non entrano nella media."
          }
        </p>
      </div>

      ${
        giaEntrato
          ? `<div style="background:#f0fdf9;border-left:3px solid #00C896;border-radius:0 6px 6px 0;padding:16px 20px;margin-bottom:24px;">
              <p style="color:#065f46;font-size:14px;line-height:1.6;margin:0;">
                Per entrare le bastano le credenziali che usa già sul sito${loginEmail ? `: l'indirizzo <strong>${esc(loginEmail)}</strong> e la sua password` : ""}.
                ${
                  setPasswordUrl
                    ? `Se non la ricorda, <a href="${setPasswordUrl}" style="color:#008F6B;font-weight:700;">ne scelga una nuova da qui</a>.`
                    : `Se non ricorda la password, <a href="${SITE_URL}/auth/forgot-password" style="color:#008F6B;font-weight:700;">ne scelga una nuova da qui</a>: scriva il suo indirizzo email e le arriva un link.`
                }
              </p>
            </div>`
          : setPasswordUrl
          ? `<div style="background:#f0fdf9;border-left:3px solid #00C896;border-radius:0 6px 6px 0;padding:16px 20px;margin-bottom:24px;">
              <p style="color:#065f46;font-size:14px;line-height:1.6;margin:0 0 8px;">
                ${
                  nuovo
                    ? `Abbiamo creato il suo account.${conIndirizzo}`
                    : `Entra con l'account che ha già sul sito.${conIndirizzo} Se non ha mai scelto una password, o non la ricorda, la imposti da qui.`
                }
              </p>
              <p style="margin:0 0 8px;">
                <a href="${setPasswordUrl}" style="display:inline-block;background:#0A1628;color:#ffffff;font-weight:700;font-size:14px;text-decoration:none;padding:10px 20px;border-radius:8px;">Imposti la password</a>
              </p>
              <p style="color:#065f46;font-size:12.5px;line-height:1.6;margin:0;">
                Il link vale per poco tempo. Se è scaduto, <a href="${SITE_URL}/auth/forgot-password" style="color:#065f46;font-weight:700;">ne chieda uno nuovo da qui</a>: scriva il suo indirizzo email e le arriva subito.
              </p>
            </div>`
          : ""
      }

      <div style="text-align:center;margin-bottom:8px;">
        <a href="${giaEntrato ? loginUrl : areaUrl}" style="display:inline-block;background:#00C896;color:#04231C;font-weight:700;font-size:15px;text-decoration:none;padding:13px 28px;border-radius:8px;">
          ${giaEntrato ? "Accedi all'area della Commissione" : "Area della Commissione"}
        </a>
      </div>
      <p style="color:#4A5568;font-size:14px;line-height:1.7;margin:16px 0 0;text-align:center;">
        Come si entra e come si valuta, in due minuti:
        <a href="${areaUrl}/${VIDEO_GIUDICI_ANCORA}" style="color:#008F6B;font-weight:700;">il video</a>.
        Criteri e scadenze:
        <a href="${areaUrl}/${GUIDA_COMMISSIONE_SLUG}" style="color:#008F6B;font-weight:700;">la guida per la Commissione</a>.
      </p>
      ${chiusura()}
    </div>
  </div>`;
}

export type FinalistaEmailInput = {
  nome: string;
  squadra: string;
  titolo: string;
  codice: string;
  posizione: number | null;
};

export function finalistaEmailSubject(): string {
  return `Siete fra i finalisti . ${LICEI.titolo}`;
}

/**
 * Email al finalista. Porta il codice del biglietto, perche l'iscrizione
 * all'evento l'abbiamo fatta noi e lui non ha nessun altro modo di saperlo.
 */
export function finalistaEmailHtml(input: FinalistaEmailInput): string {
  const { nome, squadra, titolo, codice } = input;

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">Ciao ${nome}, ce l'avete fatta.</h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Il progetto <strong>${titolo}</strong>, della squadra ${squadra}, è fra i
        ${LICEI.progettiSulPalco} che salgono sul palco. Lo presenterete voi, il
        ${LICEI.dataLabel.toLowerCase()} al ${LICEI.luogo}.
      </p>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:24px;text-align:center;margin-bottom:24px;">
        <p style="color:#718096;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 12px;">Il tuo codice per l'evento</p>
        <p style="color:#0A1628;font-size:26px;font-weight:800;letter-spacing:0.12em;font-family:monospace;margin:0 0 12px;">${codice}</p>
        <p style="color:#4A5568;font-size:13px;line-height:1.6;margin:0;">
          All'evento ti abbiamo iscritto noi, non devi compilare niente. Porta questo codice il
          giorno stesso.
        </p>
      </div>

      <p style="color:#4A5568;font-size:14px;line-height:1.7;margin:0 0 24px;">
        Il tuo docente referente riceve le indicazioni per l'accompagnamento e gli orari. Per foto e
        video dell'evento la scuola ti consegna un modulo con due scelte facoltative: se sei
        minorenne lo firma un genitore. Chi non acconsente alle riprese partecipa lo stesso.
      </p>
      ${chiusura()}
    </div>
  </div>`;
}

export type ConfermaEmailInput = {
  nome: string;
  istituto: string;
  /**
   * Scuola con la consegna tardiva, a finestra aperta: squadre gia aperte,
   * il termine e il suo e il progetto vale per l'attestato. Niente palco.
   */
  tardiva?: boolean;
};

export function confermaEmailSubject(): string {
  return `Iscrizione confermata . ${LICEI.titolo}`;
}

/**
 * Email allo studente quando il referente lo conferma.
 *
 * Esiste perche l'email di iscrizione gliela promette ("ti scriviamo appena
 * e fatto"), e una promessa scoperta in un flusso automatico e peggio del
 * non averla fatta: lo studente resta ad aspettare un messaggio che nessuno
 * manda, e intanto la fase delle squadre passa.
 */
export function confermaEmailHtml(input: ConfermaEmailInput): string {
  const { nome, istituto, tardiva = false } = input;
  const areaUrl = `${SITE_URL}${STUDENTE_PATH}`;
  const squadre = tardiva
    ? "Da adesso puoi seguire le lezioni con il tuo account e formare una squadra dalla tua area."
    : `Da adesso puoi seguire le lezioni con il tuo account, e quando apriremo la fase
        delle squadre puoi formarne una dalla tua area.`;
  const progetto = tardiva
    ? `Lo scrivete insieme e lo consegnate dalla stessa area entro ${SCADENZA_CONSEGNA_TARDIVA_LABEL}:
          insieme alle lezioni del percorso, vale per l'attestato di partecipazione.`
    : `Lo scrivete insieme e lo consegnate
          dalla stessa area. I ${LICEI.progettiSulPalco} migliori vanno sul palco il
          ${LICEI.dataLabel.toLowerCase()} al ${LICEI.luogo}.`;

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">Sei dentro, ${nome}.</h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Il docente referente di <strong>${istituto}</strong> ha confermato la tua iscrizione al
        percorso. ${squadre}
      </p>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:22px;margin-bottom:24px;">
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0 0 12px;">
          <strong style="color:#0A1628;">La squadra.</strong> Fino a ${SQUADRA_MAX} studenti della tua
          stessa scuola, oppure da solo. ${tardiva ? "Chi la crea passa agli altri il codice." : `Chi la crea passa agli altri il codice: non serve deciderlo
          adesso, il lavoro in team è uno dei contenuti del corso.`}
        </p>
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0;">
          <strong style="color:#0A1628;">Il progetto.</strong> ${progetto}
        </p>
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:12px 0 0;">
          <strong style="color:#0A1628;">I mentor.</strong> Ricercatori, docenti e professionisti a
          disposizione del percorso, a cui puoi chiedere un parere sul progetto. Li trovi in fondo
          alla tua area, non nella pagina del corso:
          <a href="${areaUrl}#mentor" style="color:#008F6B;font-weight:700;">vai all'elenco dei mentor</a>.
          Se sei minorenne, coinvolgi il tuo docente referente prima di scrivere.
        </p>
      </div>

      <div style="text-align:center;margin-bottom:8px;">
        <a href="${areaUrl}" style="display:inline-block;background:#00C896;color:#04231C;font-weight:700;font-size:15px;text-decoration:none;padding:13px 28px;border-radius:8px;">
          La tua area
        </a>
      </div>
      ${chiusura("Per qualsiasi dubbio parlane prima con il tuo docente referente.<br>")}
    </div>
  </div>`;
}

export type ReferenteConsegnaEmailInput = {
  referente: string;
  istituto: string;
  squadra: string;
  titolo: string;
  componenti: string[];
  /** Consegna dopo il termine del concorso: niente Commissione nel testo. */
  tardiva?: boolean;
};

export function referenteConsegnaEmailSubject(squadra: string): string {
  return `Progetto consegnato: ${squadra} . ${LICEI.titolo}`;
}

/**
 * Avviso al docente referente quando una squadra del suo istituto consegna.
 *
 * Serve perche il referente e l'unico che puo accorgersi in tempo di chi non
 * ha consegnato. Vederlo entrando nella sua area presuppone che ci entri, e
 * a novembre, fra scrutini e consigli di classe, non e un presupposto che si
 * possa dare per buono.
 */
export function referenteConsegnaEmailHtml(input: ReferenteConsegnaEmailInput): string {
  const { referente, istituto, squadra, titolo, componenti, tardiva } = input;

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">Una vostra squadra ha consegnato.</h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Gentile ${referente}, la squadra <strong>${squadra}</strong> di ${istituto} ha depositato il
        suo progetto. Da questo momento non è più modificabile${tardiva ? ", e vale per l'attestato di partecipazione dei suoi componenti." : ": è la versione che la Commissione leggerà."}
      </p>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:22px;margin-bottom:24px;">
        <p style="color:#718096;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 8px;">Il progetto</p>
        <p style="color:#0A1628;font-size:16px;font-weight:700;margin:0 0 14px;line-height:1.5;">${titolo}</p>
        <p style="color:#718096;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 6px;">Componenti</p>
        <p style="color:#4A5568;font-size:14px;line-height:1.7;margin:0;">${componenti.join(" . ")}</p>
      </div>

      <p style="color:#4A5568;font-size:14px;line-height:1.7;margin:0 0 24px;">
        Nella sua area trova tutte le squadre del vostro istituto, con quelle che hanno consegnato e
        quelle che non lo hanno ancora fatto. È l'unico posto dove si vede chi è rimasto indietro
        mentre c'è ancora tempo per andarlo a cercare.
      </p>

      <div style="text-align:center;margin-bottom:8px;">
        <a href="${SITE_URL}${REFERENTE_PATH}" style="display:inline-block;background:#00C896;color:#04231C;font-weight:700;font-size:15px;text-decoration:none;padding:13px 28px;border-radius:8px;">
          La sua area
        </a>
      </div>
      ${chiusura()}
    </div>
  </div>`;
}

export type AdesioneConfermataEmailInput = {
  referente: string;
  istituto: string;
  codice: string;
  /** Vero quando lo stato e "attiva", cioe l'istituto e gia sul corso. */
  attiva: boolean;
};

export function adesioneConfermataEmailSubject(): string {
  return `Adesione confermata . ${LICEI.titolo}`;
}

/**
 * Email al docente referente quando lo staff conferma l'adesione del suo
 * istituto.
 *
 * Esiste perche l'email di adesione gliela promette alla lettera
 * ("Confermiamo l'adesione dell'istituto e le scriviamo"), e la console gli
 * dice di aspettarla prima di diffondere il codice. Senza questo invio il
 * referente resta fermo ad aspettare un messaggio che nessuno manda, e con lui
 * si ferma tutta la catena: il codice non gira, gli studenti non si iscrivono.
 *
 * Parte una sola volta, sulla transizione: la rotta che la chiama confronta lo
 * stato precedente con quello nuovo, cosi salvare una nota su un'adesione gia
 * confermata non fa partire niente.
 */
export function adesioneConfermataEmailHtml(input: AdesioneConfermataEmailInput): string {
  const { referente, istituto, codice, attiva } = input;
  const areaUrl = `${SITE_URL}${REFERENTE_PATH}`;
  const iscrizioneUrl = `${SITE_URL}${ISCRIZIONE_PATH}?codice=${encodeURIComponent(codice)}`;

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">
        L'adesione è confermata.
      </h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Gentile ${referente}, abbiamo confermato l'adesione di
        <strong>${istituto}</strong>${attiva ? ", che risulta ora attiva sul corso" : ""}. Da adesso
        il codice del vostro istituto accetta le iscrizioni dei suoi studenti.
      </p>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:24px;text-align:center;margin-bottom:24px;">
        <p style="color:#718096;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 12px;">Codice del vostro istituto</p>
        <p style="color:#0A1628;font-size:26px;font-weight:800;letter-spacing:0.12em;font-family:monospace;margin:0 0 12px;">${codice}</p>
        <p style="color:#718096;font-size:13px;line-height:1.6;margin:0;">
          Lo metta in circolare insieme al link qui sotto: chi lo apre trova il campo del codice
          già compilato.
        </p>
      </div>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:22px;margin-bottom:24px;">
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0 0 12px;">
          <strong style="color:#0A1628;">1. Diffonda il codice.</strong> Il link pronto da
          incollare è <a href="${iscrizioneUrl}" style="color:#008F6B;word-break:break-all;">${iscrizioneUrl}</a>
        </p>
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0;">
          <strong style="color:#0A1628;">2. Confermi gli studenti.</strong> Le iscrizioni arrivano
          nella sua area riservata e le conferma una per una. Solo allora lo studente riceve la sua
          email e accede al corso.
        </p>
      </div>

      <div style="text-align:center;margin-bottom:8px;">
        <a href="${areaUrl}" style="display:inline-block;background:#00C896;color:#04231C;font-weight:700;font-size:15px;text-decoration:none;padding:13px 28px;border-radius:8px;">
          La sua area riservata
        </a>
      </div>
      ${chiusura()}
    </div>
  </div>`;
}

export type AccessoEmailInput = {
  nome: string;
  istituto: string;
  setPasswordUrl: string;
  /**
   * L'indirizzo dell'account, scritto nell'email: e quello da usare per
   * entrare. Molti non entrano perche ne scrivono un altro (un numero o un
   * punto in meno).
   */
  email?: string;
  /**
   * Lo studente e gia entrato altre volte: il link serve a scegliere una
   * password nuova, non la prima. Cambia solo il testo.
   */
  nuova?: boolean;
};

export function accessoEmailSubject(nuova = false): string {
  return nuova
    ? `Il link per una nuova password . ${LICEI.titolo}`
    : `Il link per entrare nel corso . ${LICEI.titolo}`;
}

/**
 * Rimanda allo studente il link per impostare la password.
 *
 * Con `nuova` e il link per una password nuova, per chi e gia entrato e
 * non ci riesce piu (password dimenticata, o cambiata per sbaglio da un
 * computer condiviso). Con `email` l'email dice anche l'indirizzo esatto
 * con cui entrare.
 *
 * Serve perche l'iscrizione gli crea l'account e gli manda quel link una
 * volta sola, dentro l'email di benvenuto. Se quella finisce nello spam, o
 * se la apre e rimanda a dopo, l'account resta senza password e lui non
 * entra nel corso, mentre in ogni schermata risulta iscritto e confermato.
 * Il referente e l'unico che puo accorgersene guardando in faccia la classe,
 * e questa e la sua leva per rimediare senza scrivere a noi.
 *
 * Il link e a scadenza e viene generato al momento dell'invio, non
 * conservato: un link di recupero che vive in un database e una password.
 */
export function accessoEmailHtml(input: AccessoEmailInput): string {
  const { nome, istituto, setPasswordUrl, email, nuova } = input;
  const titolo = nuova
    ? `Ciao ${esc(nome)}, ecco il link per una nuova password.`
    : `Ciao ${esc(nome)}, ti manca solo la password.`;
  const testo = nuova
    ? `Il docente referente del tuo istituto (${esc(istituto)}) ci ha chiesto di mandarti un link per
        scegliere una nuova password. La scegli in un minuto dal pulsante qui sotto, e poi entri direttamente nelle lezioni.`
    : `Sei iscritto al percorso con ${esc(istituto)}, ma il tuo account non ha ancora una password,
        quindi non puoi entrare nelle lezioni. Si imposta in un minuto, dal pulsante qui sotto.`;
  const indirizzo = email
    ? `
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Per entrare usa sempre questa email, scritta esattamente così:
        <strong style="color:#0A1628;">${esc(email)}</strong>
      </p>`
    : "";

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">
        ${titolo}
      </h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        ${testo}
      </p>
      ${indirizzo}
      <div style="text-align:center;margin-bottom:24px;">
        <a href="${setPasswordUrl}" style="display:inline-block;background:#00C896;color:#04231C;font-weight:700;font-size:15px;text-decoration:none;padding:13px 28px;border-radius:8px;">
          ${nuova ? "Scegli la nuova password" : "Imposta la password"}
        </a>
      </div>

      <p style="color:#718096;font-size:13px;line-height:1.7;margin:0;">
        Il link scade dopo un po', e ogni link nuovo sostituisce il precedente: se hai ricevuto
        più email come questa, usa l'ultima. Se lo trovi scaduto, chiedi al tuo docente referente
        di rimandartelo: gli basta un clic.
      </p>
      ${chiusura()}
    </div>
  </div>`;
}

/* ── Docenti del progetto ─────────────────────────────────────────────── */

/**
 * L'escape dei testi scritti a mano, dove lo si usa: le due email che
 * partono quando il referente indica un collega (nomi scritti dal
 * referente, denominazione dell'istituto dal modulo pubblico), l'avviso
 * sulle riflessioni, e le due email allo studente con il link per la
 * password (`studenteEmailHtml`, `accessoEmailHtml`: il nome che lo
 * studente scrive iscrivendosi e l'istituto), che partono anche dall'invio
 * a tutti, senza che nessuno abbia guardato la riga. Gli altri modelli di
 * questo file inseriscono ancora i loro testi cosi come arrivano.
 */
export const esc = (s: string): string =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const dataEstesa = (iso: string): string =>
  new Date(iso).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Rome",
  });

export type DocenteInvitoEmailInput = {
  nome: string;
  cognome: string;
  /** Nome e cognome del referente principale che lo ha indicato. */
  referente: string;
  istituto: string;
  classi: string[];
  /** La pagina di accesso, che poi apre l'area dei docenti. */
  loginUrl: string;
  /** Link per impostare la password, se l'account non ne ha ancora una. */
  setPasswordUrl?: string;
};

export function docenteInvitoEmailSubject(): string {
  return `Il suo accesso come docente del progetto . ${LICEI.titolo}`;
}

/**
 * Email al docente indicato dal referente. Dice chi lo ha indicato e per
 * quale istituto, che cosa vedra e che al primo accesso dovra accettare le
 * istruzioni: e la prima cosa che trova entrando, meglio che non lo
 * sorprenda. Il link per la password c'e solo se serve; altrimenti basta
 * quello di accesso.
 *
 * In fondo, la via d'uscita: chi riceve l'email per sbaglio deve sapere a
 * chi dirlo, e un accesso non suo si spegne con una riga.
 */
export function docenteInvitoEmailHtml(input: DocenteInvitoEmailInput): string {
  const { nome, cognome, referente, istituto, classi, loginUrl, setPasswordUrl } = input;
  const istruzioniUrl = `${SITE_URL}${ISTRUZIONI_DOCENTE_PATH}`;
  const informativaUrl = `${SITE_URL}${INFORMATIVA_SCUOLE_PATH}`;

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">Gentile ${esc(nome)} ${esc(cognome)},</h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        ${esc(referente)}, docente referente di <strong>${esc(istituto)}</strong>, l'ha indicata fra i
        docenti dell'istituto che seguono gli studenti nel percorso ${LICEI.titolo}. Per questo le
        abbiamo attivato un accesso personale alla piattaforma.
      </p>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:22px;margin-bottom:24px;">
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0 0 12px;">
          <strong style="color:#0A1628;">Che cosa vede.</strong> Gli studenti del vostro istituto
          iscritti al percorso, con i dati indicati nell'informativa privacy per scuole e docenti
          referenti. Può confermare le iscrizioni e rimandare agli studenti il link di accesso. Gli
          elenchi da scaricare restano al docente referente.
        </p>
        <p style="color:#4A5568;font-size:14px;line-height:1.75;margin:0;">
          <strong style="color:#0A1628;">Al primo accesso.</strong> Le chiediamo di leggere e
          accettare le istruzioni per i docenti. Finché non lo fa, l'area non mostra alcun dato degli
          studenti.
        </p>
        ${
          classi.length > 0
            ? `<p style="color:#4A5568;font-size:14px;line-height:1.75;margin:12px 0 0;">
          <strong style="color:#0A1628;">Le sue classi.</strong> Il referente ha indicato
          ${esc(classi.join(", "))}. Nell'area sono il filtro di partenza: può sempre passare a tutte
          le classi dell'istituto.
        </p>`
            : ""
        }
      </div>

      <div style="text-align:center;margin-bottom:16px;">
        <a href="${setPasswordUrl ?? loginUrl}" style="display:inline-block;background:#00C896;color:#04231C;font-weight:700;font-size:15px;text-decoration:none;padding:13px 28px;border-radius:8px;">
          ${setPasswordUrl ? "Imposti la password" : "Entri nell'area dei docenti"}
        </a>
      </div>
      <p style="color:#718096;font-size:13px;line-height:1.7;margin:0 0 24px;text-align:center;">
        ${
          setPasswordUrl
            ? `Poi entri nell'area dei docenti da <a href="${SITE_URL}${REFERENTE_PATH}" style="color:#008F6B;">questa pagina</a>, con questa email e la password scelta. Il link per la password scade dopo un po': se lo trova scaduto, chieda al referente di rimandarle l'invito.`
            : `Acceda con questa email e la sua password. Se non la ricorda, nella pagina di accesso usi &laquo;Password dimenticata&raquo;.`
        }
      </p>

      <p style="color:#4A5568;font-size:14px;line-height:1.7;margin:0 0 24px;">
        Prima di accedere può leggere le
        <a href="${istruzioniUrl}" style="color:#008F6B;font-weight:600;">istruzioni per i docenti</a>
        e l'<a href="${informativaUrl}" style="color:#008F6B;font-weight:600;">informativa privacy per scuole e docenti referenti</a>.
        Le credenziali sono personali e non vanno condivise.
      </p>

      <div style="background:#FFF8E6;border-left:3px solid #E4B33C;border-radius:0 6px 6px 0;padding:16px 20px;margin-bottom:8px;">
        <p style="color:#75570F;font-size:13.5px;line-height:1.65;margin:0;">
          Se non insegna in questo istituto o non si aspettava questo messaggio, scriva a
          <a href="mailto:${CONTATTI_LICEI.fondazione.email}" style="color:#8A6100;font-weight:700;">${CONTATTI_LICEI.fondazione.email}</a>
          e disattiviamo l'accesso.
        </p>
      </div>
      ${chiusura()}
    </div>
  </div>`;
}

export type DocenteAggiuntoIstitutoEmailInput = {
  istituto: string;
  /** Nome e cognome del referente principale. */
  referente: string;
  docente: string;
  docenteEmail: string;
  classi: string[];
  /** Quando il referente lo ha indicato, ISO. */
  quando: string;
};

export function docenteAggiuntoIstitutoEmailSubject(istituto: string): string {
  return `Un nuovo docente del progetto per ${istituto} . ${LICEI.titolo}`;
}

/**
 * Avviso all'indirizzo istituzionale della scuola, con copia alla
 * Fondazione, ogni volta che il referente indica un collega.
 *
 * Sostituisce un modulo firmato dal dirigente per ogni docente: il
 * referente dichiara, e l'istituto lo viene a sapere dal suo indirizzo
 * ufficiale, con il nome della persona e la dichiarazione esatta. E il
 * controllo che rende visibile un invito sbagliato, e lascia alla scuola,
 * che dei suoi dati risponde, l'ultima parola.
 */
export function docenteAggiuntoIstitutoEmailHtml(input: DocenteAggiuntoIstitutoEmailInput): string {
  const { istituto, referente, docente, docenteEmail, classi, quando } = input;
  const fondazione = CONTATTI_LICEI.fondazione.email;

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">Un nuovo docente del progetto</h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 24px;">
        Vi informiamo che ${esc(referente)}, docente referente di <strong>${esc(istituto)}</strong> per
        il percorso ${LICEI.titolo}, ha indicato sulla piattaforma un altro docente dell'istituto fra
        quelli che seguono gli studenti del percorso.
      </p>

      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:22px;margin-bottom:24px;">
        <p style="color:#718096;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 6px;">Docente indicato</p>
        <p style="color:#0A1628;font-size:16px;font-weight:700;margin:0 0 4px;line-height:1.5;">${esc(docente)}</p>
        <p style="color:#4A5568;font-size:14px;line-height:1.7;margin:0;">
          ${esc(docenteEmail)}${classi.length > 0 ? ` . classi ${esc(classi.join(", "))}` : ""} . indicato il ${dataEstesa(quando)}
        </p>
      </div>

      <p style="color:#4A5568;font-size:14px;line-height:1.7;margin:0 0 12px;">
        Il docente riceve un accesso personale. Dopo aver accettato le istruzioni per i docenti vede
        gli studenti del vostro istituto iscritti al percorso, nei limiti indicati
        nell'<a href="${SITE_URL}${INFORMATIVA_SCUOLE_PATH}" style="color:#008F6B;">informativa privacy per scuole e docenti referenti</a>.
        Nell'indicarlo, il referente ha dichiarato:
      </p>
      <p style="color:#0A1628;font-size:14px;line-height:1.7;margin:0 0 24px;padding:12px 16px;border-left:3px solid #E2E8F0;font-style:italic;">
        &laquo;${DICHIARAZIONE_INVITO_DOCENTE_TESTO}&raquo;
      </p>

      <div style="background:#FFF8E6;border-left:3px solid #E4B33C;border-radius:0 6px 6px 0;padding:16px 20px;margin-bottom:24px;">
        <p style="color:#75570F;font-size:13.5px;line-height:1.65;margin:0;">
          <strong>Se non è corretto scrivete a
          <a href="mailto:${fondazione}" style="color:#8A6100;">${fondazione}</a></strong>: disattiviamo
          subito l'accesso. L'istituto può chiederne la revoca in qualsiasi momento, anche più avanti.
        </p>
      </div>

      <p style="color:#718096;font-size:12.5px;line-height:1.7;margin:0;">
        Ricevete questo messaggio all'indirizzo istituzionale indicato nell'adesione al percorso. Una
        copia arriva alla Fondazione.
      </p>
      ${chiusura()}
    </div>
  </div>`;
}

/* ── Avviso agli studenti: chi legge le riflessioni ───────────────────── */

export type AvvisoRiflessioniEmailInput = {
  nome: string;
};

export function avvisoRiflessioniEmailSubject(): string {
  return AVVISO_RIFLESSIONI_OGGETTO;
}

/**
 * Email una tantum a tutti gli iscritti, confermati e in attesa, il giorno
 * in cui i docenti dell'istituto cominciano a leggere riflessioni e domande.
 *
 * Esiste perche l'informativa del sito promette di comunicare via email ogni
 * modifica significativa, e questa lo e: chi ha scritto finora lo ha fatto
 * sapendo che leggeva solo lo staff. Dice che quello che e gia stato inviato
 * lo leggono tre giorni dopo che la piattaforma lo segnala, salvo un no
 * dello studente, che il commento resta sempre allo staff, e dove leggere
 * l'informativa aggiornata. Il testo e in `AVVISO_RIFLESSIONI_TESTO`, lo
 * stesso che lo staff vede in anteprima prima di inviarlo.
 */
export function avvisoRiflessioniEmailHtml(input: AvvisoRiflessioniEmailInput): string {
  const informativaUrl = `${SITE_URL}${INFORMATIVA_STUDENTI_PATH}`;
  const nome = input.nome.trim();

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">${nome ? `Ciao ${esc(nome)},` : "Ciao,"}</h2>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 20px;">
        ${AVVISO_RIFLESSIONI_TESTO.apertura}
      </p>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 20px;">
        ${AVVISO_RIFLESSIONI_TESTO.informativa}
        <a href="${informativaUrl}" style="color:#008F6B;font-weight:700;">${informativaUrl}</a>.
      </p>
      <p style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 8px;">
        ${AVVISO_RIFLESSIONI_TESTO.dubbi}
      </p>
      ${chiusura()}
    </div>
  </div>`;
}

/* ── Avviso ai docenti: squadre fino a 6, e se qualcosa non va ───────── */

export type AvvisoSquadreEmailInput = {
  /** Nome e cognome del docente; vuoto per l'invio di prova. */
  nome: string;
};

export function avvisoSquadreEmailSubject(): string {
  return AVVISO_SQUADRE_OGGETTO;
}

/**
 * Email una tantum ai docenti: referenti delle adesioni confermate e
 * docenti del progetto. Dice che le squadre vanno da 1 a 6, quali problemi
 * segnalati sono stati risolti, e chiede un riscontro: le risposte arrivano
 * a info@ (`replyTo`). Il testo e in `AVVISO_SQUADRE_TESTO`, lo stesso che
 * lo staff vede in anteprima prima di inviarlo.
 */
export function avvisoSquadreEmailHtml(input: AvvisoSquadreEmailInput): string {
  const nome = input.nome.trim();
  const p = (testo: string, margine = "0 0 20px") =>
    `<p style="color:#4A5568;font-size:15px;line-height:1.7;margin:${margine};">${testo}</p>`;
  const correzioni = AVVISO_SQUADRE_TESTO.correzioni
    .map((c) => `<li style="margin:0 0 6px;">${c}</li>`)
    .join("");

  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">${nome ? `Gentile ${esc(nome)},` : "Gentile docente,"}</h2>
      ${p(AVVISO_SQUADRE_TESTO.apertura)}
      ${p(AVVISO_SQUADRE_TESTO.squadre)}
      ${p(AVVISO_SQUADRE_TESTO.correzioniIntro, "0 0 8px")}
      <ul style="color:#4A5568;font-size:15px;line-height:1.7;margin:0 0 20px;padding-left:22px;">${correzioni}</ul>
      ${p(AVVISO_SQUADRE_TESTO.riscontro)}
      ${p(AVVISO_SQUADRE_TESTO.grazie)}
      ${p(AVVISO_SQUADRE_TESTO.firma.join("<br />"), "0 0 8px")}
      ${chiusura()}
    </div>
  </div>`;
}

/* ── Avviso ai docenti: il prossimo talk ─────────────────────────────── */

/**
 * Il testo di un avviso sul talk, lo stesso nell'email e nell'anteprima del
 * pannello. `paragrafi`: [quando e chi, perche esserci (in evidenza), che
 * cosa chiediamo, come iscriversi (poi il bottone), i dubbi].
 */
export type AvvisoTalk = {
  slug: string;
  oggetto: string;
  paragrafi: string[];
  url: string;
  /** Il testo del bottone, se non è quello dell'avviso ("Iscriviti al talk", "La pagina del talk"). */
  pulsante?: string;
};

const giornoTalk = (t: Talk) => t.dataLabel.replace(/\s+\d{4}$/, "").toLowerCase(); // "giovedì 19 novembre"
const quandoTalk = (t: Talk) => {
  const g = giornoTalk(t);
  return `${g.charAt(0).toUpperCase()}${g.slice(1)}, ${t.orarioLabel}, ${luogoTalk(t).toLowerCase()}`;
};

export function avvisoTalkDocenti(t: Talk): AvvisoTalk {
  return {
    slug: t.slug,
    oggetto: `Talk di ${giornoTalk(t)}: un appuntamento importante per le squadre`,
    paragrafi: [
      `${quandoTalk(t)}, si tiene il talk «${t.titolo}» con ${t.relatore.nome}, ${t.relatore.ruolo}.`,
      t.invitoDocenti ?? "È pensato per le squadre del percorso, e possono partecipare anche i docenti.",
      `Le chiediamo di partecipare e di invitare le sue squadre a collegarsi.${t.apertoATutti ? " È aperto a tutti: può condividerlo anche con le classi e con i colleghi." : ""}`,
      "Per partecipare basta iscriversi dalla pagina del talk con il proprio account: subito dopo compare il link per collegarsi. Gli studenti si iscrivono dalla stessa pagina, con il loro account del percorso.",
      "Per qualsiasi dubbio può rispondere a questa email.",
    ],
    url: `${SITE_URL}${talkPath(t.slug)}`,
  };
}

export function avvisoTalkStudenti(t: Talk): AvvisoTalk {
  return {
    slug: t.slug,
    oggetto: `Talk di ${giornoTalk(t)}: iscriviti, serve al tuo progetto`,
    paragrafi: [
      `${quandoTalk(t)}, c'è il talk «${t.titolo}» con ${t.relatore.nome}, ${t.relatore.ruolo}.`,
      t.invitoStudenti ?? "È pensato per le squadre del percorso: ti aspettiamo.",
      "Partecipa e dillo anche ai tuoi compagni di squadra: più siete, più è utile.",
      "Iscriviti dalla pagina del talk con il tuo account del percorso: subito dopo trovi il link per collegarti.",
      "Se hai dubbi, rispondi a questa email.",
    ],
    url: `${SITE_URL}${talkPath(t.slug)}`,
  };
}

/* ── Il giorno del talk: promemoria ───────────────────────────────────── */

/** "oggi, giovedì 19 novembre, dalle 15:00 alle 16:00, online". */
const oggiTalk = (t: Talk) => `oggi, ${giornoTalk(t)}, ${t.orarioLabel}, ${luogoTalk(t).toLowerCase()}`;
const conChi = (t: Talk) => `«${t.titolo}» con ${t.relatore.nome}, ${t.relatore.ruolo}`;
const orarioInizio = (t: Talk) => t.orarioLabel.match(/\d{1,2}:\d{2}/)?.[0] ?? "";

/**
 * Il giorno del talk, a chi studia nel percorso e non si è ancora iscritto.
 * `percorso`: ai licei il talk serve alla consegna del 25 novembre; agli
 * universitari, che hanno le loro scadenze, si dice solo a che cosa serve.
 */
export function promemoriaTalkNonIscritti(t: Talk, percorso: "licei" | "universita"): AvvisoTalk {
  const ora = orarioInizio(t);
  return {
    slug: t.slug,
    oggetto: `Oggi${ora ? ` alle ${ora.replace(":00", "")}` : ""}: il talk con ${t.relatore.nome}, puoi ancora iscriverti`,
    paragrafi: [
      `${oggiTalk(t).charAt(0).toUpperCase()}${oggiTalk(t).slice(1)}, c'è il talk ${conChi(t)}.`,
      percorso === "licei"
        ? t.invitoStudenti ?? "È pensato per le squadre del percorso: ti aspettiamo."
        : t.sottotitolo,
      "Ti scriviamo perché la tua iscrizione al talk non risulta ancora. Iscriversi richiede un attimo e si può fare anche all'ultimo momento: è un'ora che serve davvero al tuo progetto.",
      "Iscriviti dalla pagina del talk con il tuo account del percorso: subito dopo trovi il link per collegarti.",
      "Se hai dubbi, rispondi a questa email.",
    ],
    url: `${SITE_URL}${talkPath(t.slug)}`,
    pulsante: "Iscriviti al talk",
  };
}

/** Il giorno del talk, a chi è iscritto (studenti, universitari e ospiti). */
export function promemoriaTalkIscritti(t: Talk): AvvisoTalk {
  const ora = orarioInizio(t);
  return {
    slug: t.slug,
    oggetto: `Ci vediamo oggi${ora ? ` alle ${ora.replace(":00", "")}` : ""}: il talk con ${t.relatore.nome}`,
    paragrafi: [
      `Ti ricordiamo il talk di ${oggiTalk(t)}: ${conChi(t)}. La tua iscrizione è confermata.`,
      `Il link per collegarti è nella pagina del talk: entra con il tuo account qualche minuto prima${ora ? ` delle ${ora}` : ""}.`,
      "Se conosci qualcuno a cui può servire, condividi la pagina: ci si può ancora iscrivere, anche all'ultimo momento.",
      "Ti aspettiamo.",
      "Se hai dubbi, rispondi a questa email.",
    ],
    url: `${SITE_URL}${talkPath(t.slug)}`,
    pulsante: "Vai alla pagina del talk",
  };
}

/** Il giorno del talk, ai docenti iscritti. */
export function promemoriaTalkIscrittiDocenti(t: Talk): AvvisoTalk {
  const ora = orarioInizio(t);
  return {
    slug: t.slug,
    oggetto: `Oggi${ora ? ` alle ${ora.replace(":00", "")}` : ""}: il talk con ${t.relatore.nome}`,
    paragrafi: [
      `Le ricordiamo il talk di ${oggiTalk(t)}: ${conChi(t)}. La sua iscrizione è confermata.`,
      `Il link per collegarsi è nella pagina del talk: basta entrare con il proprio account qualche minuto prima${ora ? ` delle ${ora}` : ""}.`,
      "Se può, lo ricordi anche alle sue squadre: chi ne fa parte può iscriversi dalla stessa pagina, anche all'ultimo momento.",
      "La aspettiamo.",
      "Per qualsiasi dubbio può rispondere a questa email.",
    ],
    url: `${SITE_URL}${talkPath(t.slug)}`,
    pulsante: "La pagina del talk",
  };
}

/**
 * Email una tantum sul prossimo talk, ai docenti (referenti delle adesioni
 * confermate e docenti del progetto) o agli studenti iscritti. Mai il link
 * della riunione: lo vede chi si iscrive, dalla pagina del talk.
 */
export function avvisoTalkEmailHtml(a: AvvisoTalk, nome: string, chi: "docenti" | "studenti"): string {
  const n = chi === "studenti" ? nome.trim().split(/\s+/)[0] ?? "" : nome.trim();
  const saluto = chi === "studenti" ? (n ? `Ciao ${esc(n)},` : "Ciao,") : n ? `Gentile ${esc(n)},` : "Gentile docente,";
  const firma = chi === "studenti" ? ["Un saluto,", "Guido Putignano", "Fondazione bioERGOtech"] : AVVISO_SQUADRE_TESTO.firma;
  const p = (testo: string, margine = "0 0 20px") =>
    `<p style="color:#4A5568;font-size:15px;line-height:1.7;margin:${margine};">${testo}</p>`;
  const [primo, perche, ...resto] = a.paragrafi;
  return `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">${saluto}</h2>
      ${p(esc(primo))}
      <div style="background:#f0fdf9;border-left:3px solid #00C896;border-radius:0 6px 6px 0;padding:14px 18px;margin:0 0 20px;">
        <p style="color:#065f46;font-size:15px;line-height:1.7;margin:0;font-weight:600;">${esc(perche)}</p>
      </div>
      ${p(esc(resto[0]))}
      ${p(esc(resto[1]), "0 0 16px")}
      <div style="margin:0 0 24px;">
        <a href="${a.url}" style="display:inline-block;background:#00C896;color:#0A1628;font-weight:700;font-size:15px;text-decoration:none;padding:13px 26px;border-radius:8px;">${esc(a.pulsante ?? (chi === "studenti" ? "Iscriviti al talk" : "La pagina del talk"))}</a>
      </div>
      ${resto.slice(2).map((x) => p(esc(x))).join("")}
      ${p(firma.join("<br />"), "0 0 8px")}
      ${chiusura()}
    </div>
  </div>`;
}

/* ── Notizie dal percorso, agli studenti ─────────────────────────────── */

/** Il talk che le notizie annunciano. Solo dati pubblici: mai il link della riunione. */
export type NotizieTalk = {
  titolo: string;
  relatore: string;
  ruolo: string;
  /** "Lunedì 9 novembre", per l'oggetto. */
  giorno: string;
  /** "Lunedì 9 novembre 2026, dalle 15:00 alle 16:00". */
  quando: string;
  luogo: string;
  /** La pagina del talk, assoluta. */
  url: string;
  /** L'immagine del talk, assoluta; null senza. */
  immagine: string | null;
};

export type NotizieStudentiEmailInput = {
  /** Il nome dello studente; vuoto per l'invio di prova. */
  nome: string;
  talk: NotizieTalk | null;
  post: PostInstagram[];
};

export function notizieStudentiEmailSubject(talk: NotizieTalk | null): string {
  return oggettoNotizie(talk);
}

/**
 * Le notizie dal percorso agli studenti iscritti. In ordine: il prossimo
 * talk (la notizia che fa aprire l'email), Instagram, le squadre fino a 6, a
 * chi dire se qualcosa non va.
 *
 * Instagram e un riquadro scuro subito dopo il talk, non una riga in fondo:
 * dice cosa si trova sul profilo, mostra gli ultimi post con la loro
 * immagine (caricata dallo staff, vedi `immagineNotizie`) e ha un bottone
 * grande, che dal telefono apre l'app. I post senza immagine restano link.
 * Le miniature stanno in una tabella, che i client di posta impaginano
 * tutti allo stesso modo. Descrizioni dello staff: passano da `esc`.
 */
export function notizieStudentiEmailHtml(input: NotizieStudentiEmailInput): string {
  const T = NOTIZIE_STUDENTI_TESTO;
  const nome = input.nome.trim();
  const testo = "color:#4A5568;font-size:15px;line-height:1.7;";
  const titolo = (t: string) =>
    `<h3 style="color:#0A1628;font-size:17px;margin:0 0 8px;font-weight:700;">${t}</h3>`;
  const bottone = (href: string, etichetta: string, extra = "") =>
    `<a href="${esc(href)}" style="display:inline-block;background:#00C896;color:#04231C;font-weight:700;font-size:15px;text-decoration:none;padding:12px 24px;border-radius:8px;${extra}">${etichetta}</a>`;

  const talk = input.talk
    ? `
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:10px;margin:0 0 24px;overflow:hidden;">
        ${
          input.talk.immagine
            ? `<a href="${esc(input.talk.url)}"><img src="${esc(input.talk.immagine)}" alt="${esc(input.talk.titolo)}" width="518" style="display:block;width:100%;height:auto;border:0;" /></a>`
            : ""
        }
        <div style="padding:20px 22px;">
          <p style="color:#008F6B;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin:0 0 6px;">${T.talkTitolo}</p>
          <p style="color:#0A1628;font-size:17px;font-weight:700;line-height:1.4;margin:0 0 6px;">${esc(input.talk.titolo)}</p>
          <p style="${testo}margin:0 0 4px;"><strong>${esc(input.talk.relatore)}</strong>, ${esc(input.talk.ruolo)}</p>
          <p style="${testo}margin:0 0 12px;">${esc(input.talk.quando)} . ${esc(input.talk.luogo)}</p>
          <p style="${testo}margin:0 0 16px;">${T.talkInvito}</p>
          ${bottone(input.talk.url, T.talkBottone)}
        </div>
      </div>`
    : "";

  const conImmagine = input.post.filter((x) => x.immagine);
  const senzaImmagine = input.post.filter((x) => !x.immagine);
  const descrizione = (x: PostInstagram) => esc(x.titolo || T.postSenzaTitolo);
  const miniature = conImmagine.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 14px;"><tr>${conImmagine
        .map(
          (x, i) => `<td width="${Math.floor(100 / conImmagine.length)}%" valign="top" style="padding:0 ${i < conImmagine.length - 1 ? "8px" : "0"} 0 0;">
            <a href="${esc(x.url)}" style="text-decoration:none;">
              <img src="${esc(x.immagine!)}" alt="${descrizione(x)}" width="150" style="display:block;width:100%;max-width:${conImmagine.length === 1 ? 300 : 150}px;height:auto;border:0;border-radius:8px;" />
              <span style="display:block;color:#CFFAEC;font-size:12.5px;line-height:1.45;margin:6px 0 0;">${descrizione(x)}</span>
            </a>
          </td>`,
        )
        .join("")}</tr></table>`
    : "";
  const link = senzaImmagine.length
    ? `<ul style="color:#E2E8F0;font-size:14.5px;line-height:1.7;margin:0 0 14px;padding-left:20px;">${senzaImmagine
        .map((x) => `<li style="margin:0 0 4px;"><a href="${esc(x.url)}" style="color:#5EEAC4;font-weight:700;">${descrizione(x)}</a></li>`)
        .join("")}</ul>`
    : "";

  const instagram = `
      <div style="background:#0A1628;border-radius:10px;padding:24px 22px;margin:0 0 28px;">
        <p style="color:#00C896;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin:0 0 6px;">Instagram . ${esc(SOCIAL.instagramNome)}</p>
        <p style="color:#FFFFFF;font-size:19px;font-weight:700;line-height:1.35;margin:0 0 8px;">${T.instagramTitolo}</p>
        <p style="color:#CBD5E1;font-size:14.5px;line-height:1.7;margin:0 0 ${input.post.length ? "14px" : "18px"};">${T.instagram}</p>
        ${input.post.length ? `<p style="color:#94A3B8;font-size:12.5px;margin:0 0 8px;">${T.instagramPost}</p>` : ""}
        ${miniature}
        ${link}
        ${bottone(SOCIAL.instagram, T.instagramBottone, "display:block;text-align:center;padding:14px 24px;font-size:16px;")}
      </div>`;

  return `
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${input.talk ? T.anteprima : T.anteprimaSenzaTalk}</div>
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">${nome ? `Ciao ${esc(nome)},` : "Ciao,"}</h2>
      <p style="${testo}margin:0 0 24px;">${T.apertura}</p>
      ${talk}
      ${instagram}
      ${titolo(T.squadreTitolo)}
      <p style="${testo}margin:0 0 28px;">${T.squadre}</p>
      <p style="${testo}margin:0 0 8px;">${T.problemi}</p>
      ${chiusura()}
    </div>
  </div>`;
}

/* ── Dopo l'evento: il ringraziamento agli studenti ──────────────────── */

export function ringraziamentoStudentiEmailSubject(): string {
  return RINGRAZIAMENTO_OGGETTO;
}

export type RingraziamentoStudentiEmailInput = {
  /**
   * La parte sui volontari per la prossima edizione: solo a chi ha scelto
   * la newsletter e le future iniziative (`conVolontari`). La prova la ha.
   */
  volontari: boolean;
};

/**
 * Il ringraziamento dopo l'evento, agli studenti con l'iscrizione
 * confermata: le foto in arrivo, la call sul progetto, la prossima edizione
 * (solo con `volontari`), i risultati del questionario e il pulsante per
 * scaricare il riepilogo in PDF. Il testo e in `RINGRAZIAMENTO_TESTO`
 * (`lib/eventi/licei-ringraziamento.ts`), lo stesso dell'anteprima nel
 * pannello. Niente nome nel saluto: il testo approvato saluta tutti.
 */
export function ringraziamentoStudentiEmailHtml(input: RingraziamentoStudentiEmailInput): string {
  const T = RINGRAZIAMENTO_TESTO;
  const info = CONTATTI_LICEI.fondazione.email;
  const testo = "color:#4A5568;font-size:15px;line-height:1.7;";
  const p = (t: string, margine = "0 0 20px") => `<p style="${testo}margin:${margine};">${t}</p>`;
  const titolo = (t: string) =>
    `<h3 style="color:#0A1628;font-size:17px;margin:0 0 8px;font-weight:700;">${esc(t)}</h3>`;
  const scrivici = (prima: string, oggetto: string, dopo: string) =>
    p(
      `${esc(prima)} <a href="${esc(mailtoConOggetto(info, oggetto))}" style="color:#008F6B;font-weight:700;">${esc(info)}</a> ${esc(dopo)}`,
      "0 0 24px",
    );
  // Sotto la parte sui volontari, che arriva per una scelta facoltativa: perché, e come revocarla.
  const revoca = `<p style="color:#718096;font-size:13px;line-height:1.6;margin:-12px 0 24px;">${esc(T.revoca)} <a href="${esc(mailtoConOggetto(info, T.revocaOggetto))}" style="color:#008F6B;">${esc(info)}</a>.</p>`;
  const pdfUrl = `${SITE_URL}${RINGRAZIAMENTO_PDF_PATH}`;
  const punti = T.punti.map((x) => `<li style="margin:0 0 6px;">${esc(x)}</li>`).join("");

  return `
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(T.anteprima)}</div>
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">${esc(T.saluto)}</h2>
      ${p(esc(T.grazie))}
      ${p(esc(T.contributo), "0 0 28px")}
      ${titolo(T.fotoTitolo)}
      ${p(esc(T.foto), "0 0 24px")}
      ${titolo(T.parereTitolo)}
      ${scrivici(T.parere, T.parereOggetto, T.parereDopo)}
      ${input.volontari ? `${titolo(T.volontariTitolo)}${scrivici(T.volontari, T.volontariOggetto, T.volontariDopo)}${revoca}` : ""}
      ${titolo(T.questionarioTitolo)}
      ${p(esc(T.questionario), "0 0 8px")}
      <ul style="${testo}margin:0 0 20px;padding-left:22px;">${punti}</ul>
      ${p(esc(T.sintesi), "0 0 20px")}
      <p style="margin:0 0 28px;">
        <a href="${esc(pdfUrl)}" style="display:inline-block;background:#00C896;color:#04231C;font-weight:700;font-size:15px;text-decoration:none;padding:12px 24px;border-radius:8px;">${esc(T.pdfBottone)}</a>
      </p>
      ${p(`${esc(T.saluti)}<br />${esc(T.firma)}`, "0 0 8px")}
      ${chiusura()}
    </div>
  </div>`;
}

/* ── Dopo l'evento: le foto, a studenti e docenti ────────────────────── */

export function fotoEventoEmailSubject(): string {
  return FOTO_OGGETTO;
}

/**
 * I due link, già passati da `leggiLinkFoto` (`lib/eventi/licei-foto.ts`):
 * nella rotta, per l'invio e per la prova, prima di arrivare qui.
 */
export type FotoEventoEmailInput = LinkFoto;

/**
 * Le foto dell'evento, a studenti e docenti: due pulsanti, uno per
 * giornata, la richiesta prima di pubblicare e come chiedere di togliere una
 * foto. Il testo è in `FOTO_TESTO` (`lib/eventi/licei-foto.ts`), lo stesso
 * dell'anteprima nel pannello. Niente nome nel saluto: il testo saluta
 * tutti, come il ringraziamento, quindi l'email è la stessa per ognuno.
 */
export function fotoEventoEmailHtml(input: FotoEventoEmailInput): string {
  const T = FOTO_TESTO;
  const info = FOTO_CONTATTO;
  const testo = "color:#4A5568;font-size:15px;line-height:1.7;";
  const p = (t: string, margine = "0 0 20px") => `<p style="${testo}margin:${margine};">${t}</p>`;
  const titolo = (t: string) =>
    `<h3 style="color:#0A1628;font-size:17px;margin:0 0 8px;font-weight:700;">${esc(t)}</h3>`;
  // Come il pulsante del PDF nel ringraziamento.
  const bottone = (url: string, etichetta: string, margine: string) => `
      <p style="margin:${margine};">
        <a href="${esc(url)}" style="display:inline-block;background:#00C896;color:#04231C;font-weight:700;font-size:15px;text-decoration:none;padding:12px 24px;border-radius:8px;">${esc(etichetta)}</a>
      </p>`;

  return `
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(T.anteprima)}</div>
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">${esc(T.saluto)}</h2>
      ${p(esc(T.intro), "0 0 24px")}
      ${bottone(input.dieci, T.bottoneDieci, "0 0 12px")}
      ${bottone(input.undici, T.bottoneUndici, "0 0 28px")}
      ${titolo(T.richiestaTitolo)}
      ${p(esc(T.richiesta), "0 0 24px")}
      ${titolo(T.rimozioneTitolo)}
      ${p(
        `${esc(T.rimozione)} <a href="${esc(mailtoConOggetto(info, T.rimozioneOggetto))}" style="color:#008F6B;font-weight:700;">${esc(info)}</a> ${esc(T.rimozioneDopo)}`,
        "0 0 24px",
      )}
      ${p(`${esc(T.saluti)}<br />${esc(T.firma)}`, "0 0 8px")}
      ${chiusura()}
    </div>
  </div>`;
}

/* ── Dopo l'evento: l'attestato ai docenti ───────────────────────────── */

export function attestatoDocenteEmailSubject(): string {
  return ATTESTATO_DOCENTI_OGGETTO;
}

export type AttestatoDocenteEmailInput = {
  /** Nome e cognome. Vuoto nella prova: "Gentile docente,". */
  nome: string;
  ruolo: RuoloAttestatoDocente;
  /** Il link personale firmato (`linkAttestatoDocente`); nella prova, l'anteprima dello staff. */
  url: string;
  /** Gli accessi sono ancora attivi: l'email dice che l'attestato e anche nell'area docenti. A percorso chiuso no. */
  areaAttiva: boolean;
};

/**
 * L'attestato di partecipazione al docente referente o al docente del
 * progetto: il grazie, il ruolo, il pulsante con il link personale, perche
 * non ci sono ore, fino a quando si scarica. Il testo e in
 * `ATTESTATO_DOCENTI_TESTO` (app/eventi/vivere-piu-a-lungo/licei/attestato/
 * docenti.ts), lo stesso dell'anteprima nel pannello. Registro: "Lei".
 */
export function attestatoDocenteEmailHtml(input: AttestatoDocenteEmailInput): string {
  const T = ATTESTATO_DOCENTI_TESTO;
  const testo = "color:#4A5568;font-size:15px;line-height:1.7;";
  const p = (t: string, margine = "0 0 20px") => `<p style="${testo}margin:${margine};">${t}</p>`;
  const nome = input.nome.trim();

  return `
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(T.anteprima)}</div>
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      <h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">${nome ? `Gentile ${esc(nome)},` : "Gentile docente,"}</h2>
      ${p(esc(T.grazie))}
      ${p(esc(T.rilascio(input.ruolo)), "0 0 24px")}
      <p style="margin:0 0 28px;">
        <a href="${esc(input.url)}" style="display:inline-block;background:#00C896;color:#04231C;font-weight:700;font-size:15px;text-decoration:none;padding:13px 28px;border-radius:8px;">${esc(T.bottone)}</a>
      </p>
      ${p(esc(T.ore))}
      ${p(esc(input.areaAttiva ? `${T.area} ${T.link}` : T.link), "0 0 24px")}
      ${p(`${esc(T.saluti)}<br />${T.firma.map(esc).join("<br />")}`, "0 0 8px")}
      ${chiusura()}
    </div>
  </div>`;
}
