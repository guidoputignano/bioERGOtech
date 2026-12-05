/**
 * Le email del calendario automatico della Commissione dei licei: dal
 * promemoria di consegna agli studenti alla copertura con la riserva.
 *
 * Partono dal cron giornaliero (`lib/eventi/licei-commissione-auto.ts`),
 * e lo staff le vede in anteprima e se le manda in prova dal pannello. I
 * testi scritti a mano (nomi, istituti, squadre, titoli) passano tutti da
 * `esc`: queste email partono senza che nessuno guardi le righe.
 *
 * Registro: "tu" agli studenti, "Lei" a docenti e giudici, come nel resto
 * del modulo.
 */

import { INTESTAZIONE, chiusura, esc } from "@/lib/eventi/licei-email";
// Solo dati pubblici del talk: mai `link`, che resta agli iscritti.
import {
  luogoTalk,
  prossimoTalk,
  talkPath,
} from "@/app/eventi/vivere-piu-a-lungo/talk/content";
import {
  COMMISSIONE_PATH,
  LICEI,
  REFERENTE_PATH,
  SCADENZA_CONSEGNA_LABEL,
  SITE_URL,
  STUDENTE_PATH,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import {
  ANNUNCIO_FINALISTI_LABEL,
  DATE_PERCORSO,
  GIUDICI_PER_PROGETTO_LETTERE,
  GUIDA_COMMISSIONE_SLUG,
  VIDEO_GIUDICI_ANCORA,
  MINUTI_PER_PROGETTO,
  durata,
  ALTRI_FINO_LABEL,
  SCELTE_ALTRI,
  PROGETTI_MAX_PER_GIUDICE,
  SCADENZA_GIUDICI_BREVE,
  SCADENZA_GIUDICI_LABEL,
  SCADENZA_RISERVA_LABEL,
  SCHEDE_MINIME,
  TEMI_PROGETTO,
} from "@/app/eventi/vivere-piu-a-lungo/licei/smistamento";
import {
  MINUTI_QUESTIONARIO,
  QUESTIONARIO_CHIUDE_LABEL,
  quanteDomande,
} from "@/app/eventi/vivere-piu-a-lungo/licei/questionario/domande";
import {
  ATTESTATO_DAL_LABEL,
  LEZIONI_ENTRO_LABEL,
  ORE_ATTESTATO,
} from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/regole";

/* ── Pezzi comuni ─────────────────────────────────────────────────────── */

const p = (testo: string, margine = "0 0 18px") =>
  `<p style="color:#4A5568;font-size:15px;line-height:1.7;margin:${margine};">${testo}</p>`;

const titolo = (testo: string) =>
  `<h2 style="color:#0A1628;font-size:20px;margin:0 0 12px;font-weight:700;">${testo}</h2>`;

const bottone = (url: string, testo: string) => `
      <div style="margin:4px 0 26px;">
        <a href="${url}" style="display:inline-block;background:#00C896;color:#0A1628;font-weight:700;font-size:15px;text-decoration:none;padding:13px 26px;border-radius:8px;">${testo}</a>
      </div>`;

const riquadro = (etichetta: string, contenuto: string) => `
      <div style="background:#fff;border:1px solid #E2E8F0;border-radius:8px;padding:20px 22px;margin:0 0 22px;">
        <p style="color:#718096;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 10px;">${etichetta}</p>
        ${contenuto}
      </div>`;

const elenco = (voci: string[]) =>
  `<ul style="color:#4A5568;font-size:14.5px;line-height:1.7;margin:0;padding-left:20px;">${voci
    .map((v) => `<li style="margin:0 0 6px;">${v}</li>`)
    .join("")}</ul>`;

const cornice = (corpo: string) => `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:600px;margin:0 auto;background:#ffffff;">
    ${INTESTAZIONE}
    <div style="padding:36px 40px;background:#F8FAFB;border:1px solid #E2E8F0;border-top:none;border-radius:0 0 12px 12px;">
      ${corpo}
      ${chiusura()}
    </div>
  </div>`;

const saluto = (nome: string, ciao: boolean) => {
  const n = nome.trim();
  if (ciao) return n ? `Ciao ${esc(n.split(/\s+/)[0])},` : "Ciao,";
  return n ? `Gentile ${esc(n)},` : "Gentile docente,";
};

const firma = p("Un saluto,<br />Guido Putignano<br />Fondazione bioERGOtech", "0 0 8px");

const date = () =>
  riquadro(
    "Le prossime date",
    elenco(DATE_PERCORSO.map((d) => `<strong>${d.quando}</strong>: ${d.cosa}`)),
  );

const plurale = (n: number, uno: string, molti: string) => `${n} ${n === 1 ? uno : molti}`;

const maiuscola = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "mercoledì 25 novembre alle 23:59", per le frasi al passato. */
const CHIUSURA_CONSEGNE = SCADENZA_CONSEGNA_LABEL.replace(/ \d{4}, ore /, " alle ");

const AREA_STUDENTE = `${SITE_URL}${STUDENTE_PATH}`;
const AREA_DOCENTE = `${SITE_URL}${REFERENTE_PATH}`;
const AREA_GIUDICE = `${SITE_URL}${COMMISSIONE_PATH}`;
const GUIDA = `${AREA_GIUDICE}/${GUIDA_COMMISSIONE_SLUG}`;
const VIDEO = `${AREA_GIUDICE}/${VIDEO_GIUDICI_ANCORA}`;

/* ── 16 novembre: aggiornamento ──────────────────────────────────────── */

/** Il prossimo talk, come lo annuncia l'aggiornamento. Solo dati pubblici. */
export type TalkAnnuncio = {
  titolo: string;
  sottotitolo: string;
  relatore: string;
  ruolo: string;
  /** "giovedì 19 novembre", per l'oggetto. */
  giorno: string;
  /** "Giovedì 19 novembre 2026, dalle 15:00 alle 16:00, online". */
  quando: string;
  url: string;
  aperto: boolean;
};

/**
 * Il talk da annunciare nell'aggiornamento: il prossimo non ancora finito
 * nel momento in cui l'email parte. Se il cron parte dopo il talk, il
 * riquadro sparisce da solo.
 */
export function talkDaAnnunciare(adesso: Date = new Date()): TalkAnnuncio | null {
  const t = prossimoTalk(adesso);
  if (!t) return null;
  return {
    titolo: t.titolo,
    sottotitolo: t.sottotitolo,
    relatore: t.relatore.nome,
    ruolo: t.relatore.ruolo,
    giorno: t.dataLabel.replace(/\s+\d{4}$/, "").toLowerCase(),
    quando: `${t.dataLabel}, ${t.orarioLabel}, ${luogoTalk(t).toLowerCase()}`,
    url: `${SITE_URL}${talkPath(t.slug)}`,
    aperto: !!t.apertoATutti,
  };
}

const riquadroTalk = (t: TalkAnnuncio, invito: string, bottoneTesto: string) => `
      <div style="background:#fff;border:1px solid #B4E3D8;border-left:4px solid #00C896;border-radius:8px;padding:20px 22px;margin:0 0 22px;">
        <p style="color:#008F6B;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.5px;margin:0 0 8px;">Il prossimo talk con gli esperti</p>
        <p style="color:#0A1628;font-size:17px;font-weight:700;line-height:1.4;margin:0 0 6px;">${esc(t.titolo)}</p>
        <p style="color:#4A5568;font-size:14px;line-height:1.6;margin:0 0 10px;">con <strong>${esc(t.relatore)}</strong>, ${esc(t.ruolo)}</p>
        <p style="color:#4A5568;font-size:14px;line-height:1.6;margin:0 0 10px;">${esc(t.sottotitolo)}</p>
        <p style="color:#0A1628;font-size:14px;font-weight:600;line-height:1.6;margin:0 0 12px;">${esc(t.quando)}</p>
        <p style="color:#4A5568;font-size:14px;line-height:1.6;margin:0 0 14px;">${invito}</p>
        <a href="${t.url}" style="display:inline-block;border:2px solid #00C896;color:#0A7A66;font-weight:700;font-size:14px;text-decoration:none;padding:9px 20px;border-radius:8px;">${bottoneTesto}</a>
      </div>`;

export const aggiornamentoStudentiSubject = (talk: TalkAnnuncio | null = null) =>
  talk
    ? `Il talk di ${talk.giorno} e la consegna dei progetti: le prossime date`
    : "Consegna dei progetti: le date e che cosa succede dopo";

export function aggiornamentoStudentiHtml({ nome, talk = null }: { nome: string; talk?: TalkAnnuncio | null }): string {
  const esempi = TEMI_PROGETTO.slice(0, 2).map((t) => `«${t.label}»`).join(" o ");
  const blocco = talk
    ? riquadroTalk(
        talk,
        `Un'ora per capire come raccontare il vostro progetto, prima della consegna del 25. Ci si iscrive dalla pagina del talk, con l'account delle lezioni, e il link per collegarsi compare lì.${talk.aperto ? " Il talk è aperto a tutti: puoi invitare anche compagni e amici." : ""}`,
        "Iscriviti al talk",
      )
    : "";
  return cornice(`
      ${titolo(saluto(nome, true))}
      ${p(talk ? `ti scriviamo con due cose: il talk di ${talk.giorno} e le date dei prossimi passi del percorso, fino all'evento finale.` : "ti scriviamo con le date dei prossimi passi del percorso, fino all'evento finale.")}
      ${blocco}
      ${date()}
      ${p(`<strong>Una novità nel modulo di consegna: i temi.</strong> Quando consegnate, scegliete uno o due temi fra quelli proposti, per esempio ${esempi}. Servono ad affidare il vostro progetto ai giudici che conoscono meglio quel campo.`)}
      ${p("Se il progetto della tua squadra non è ancora consegnato, ti mandiamo un promemoria il 23 e il 25 novembre. La consegna la fa il capitano, dall'area studenti.")}
      ${bottone(AREA_STUDENTE, "Vai al tuo progetto")}
      ${firma}`);
}

export const aggiornamentoScuoleSubject = (talk: TalkAnnuncio | null = null) =>
  talk
    ? `Il talk di ${talk.giorno} e il calendario fino al 10 dicembre . ${LICEI.titolo}`
    : `Il calendario fino all'evento del 10 dicembre . ${LICEI.titolo}`;

export function aggiornamentoScuoleHtml({ nome, talk = null }: { nome: string; talk?: TalkAnnuncio | null }): string {
  const blocco = talk
    ? riquadroTalk(
        talk,
        `È pensato per le squadre che stanno preparando la consegna del 25.${talk.aperto ? " È aperto a tutti: può partecipare anche lei, e condividerlo con le classi e con i colleghi." : " Possono partecipare anche i docenti."}`,
        "La pagina del talk",
      )
    : "";
  return cornice(`
      ${titolo(saluto(nome, false))}
      ${p("Le scriviamo con il calendario delle prossime settimane e con due cose in cui il suo aiuto fa la differenza.")}
      ${blocco}
      ${date()}
      ${riquadro(
        "Che cosa le chiediamo",
        elenco([
          `<strong>Ricordare alle squadre la scadenza</strong>: ${SCADENZA_CONSEGNA_LABEL}. Lunedì 23 novembre le mandiamo l'elenco delle squadre del suo istituto che non hanno ancora consegnato.`,
          `<strong>Organizzare fin d'ora la partecipazione all'evento finale</strong> di ${LICEI.dataLabel.toLowerCase()} al ${LICEI.luogo}. ${maiuscola(ANNUNCIO_FINALISTI_LABEL)} sapremo quali squadre salgono sul palco, ma l'evento è aperto a tutte le classi coinvolte: conviene avviare ora autorizzazioni e trasporti.`,
        ]),
      )}
      ${p(`Alla consegna le squadre scelgono uno o due temi: servono ad affidare ogni progetto a ${GIUDICI_PER_PROGETTO_LETTERE} giudici esperti di quel campo. Il 26 novembre riceverà il riepilogo dei progetti consegnati dal suo istituto.`)}
      ${bottone(AREA_DOCENTE, "Apri l'area docenti")}
      ${p("Per qualsiasi dubbio può rispondere a questa email.")}
      ${firma}`);
}

/* ── 16 e 20 novembre: i mentor come giudici ─────────────────────────── */

export const invitoMentorSubject = (promemoria: boolean) =>
  promemoria
    ? "Ultimi giorni: ci darebbe una mano come giudice?"
    : "Ci darebbe una mano come giudice? Meno di due ore";

export function invitoMentorHtml({ nome, url, promemoria }: { nome: string; url: string; promemoria: boolean }): string {
  const n = nome.trim();
  const apertura = promemoria
    ? p("le riscrivo per l'invito dei giorni scorsi: giovedì 26 novembre smistiamo i progetti fra i giudici, e se vuole far parte della Commissione basta un clic entro mercoledì 25.")
    : `${p("grazie per il tempo che ha dedicato in queste settimane agli studenti del percorso.")}
      ${p("Le scrivo per chiederle un aiuto in più: entrare nella Commissione che valuta i progetti delle scuole superiori. Il bando lo prevede espressamente, e con circa 80 progetti in arrivo il parere di chi conosce il lavoro reale fa la differenza.")}`;
  return cornice(`
      ${titolo(n ? `Gentile ${esc(n)},` : "Gentile mentor,")}
      ${apertura}
      ${riquadro(
        "Che cosa le chiederemmo",
        elenco([
          `<strong>Circa dieci progetti, mai più di ${PROGETTI_MAX_PER_GIUDICE}:</strong> circa ${MINUTI_PER_PROGETTO} minuti l'uno, meno di due ore in tutto, online, quando le è più comodo, anche in due sedute.`,
          `<strong>Fra giovedì 26 novembre e ${SCADENZA_GIUDICI_LABEL}.</strong>`,
          "<strong>Progetti scelti soprattutto fra i temi che indica lei.</strong> La scheda ha i sei criteri del bando e le indicazioni per dare i punteggi; i commenti scritti sono facoltativi.",
          "<strong>Il suo è uno dei due pareri:</strong> ogni progetto è letto anche da un altro giudice, in modo indipendente.",
          "<strong>Se fra i suoi progetti c'è una squadra che ha seguito come mentor,</strong> con un clic passa a un collega.",
        ]),
      )}
      ${p(`I ${LICEI.progettiSulPalco} progetti migliori saliranno sul palco ${LICEI.dataLabel.toLowerCase()} al ${LICEI.luogo}.`)}
      ${bottone(url, "Sì, partecipo come giudice")}
      ${p(`Il pulsante la inserisce subito in Commissione e le mandiamo un'email per accedere all'area, dove sceglie i temi. Se vuole dare un'occhiata prima, qui ci sono un <a href="${VIDEO}" style="color:#008F6B;font-weight:700;">video di due minuti</a> e la <a href="${GUIDA}" style="color:#008F6B;font-weight:700;">guida per i giudici</a>. Se non riesce, non deve fare nulla: il suo aiuto come mentor resta prezioso.`)}
      ${firma}`);
}

/* ── 23 e 25 novembre: promemoria di consegna ────────────────────────── */

export type PromemoriaStudente = {
  nome: string;
  /** Null: lo studente non e in una squadra. */
  squadra: string | null;
  titolo: string;
  ultimo: boolean;
};

export const promemoriaConsegnaSubject = (ultimo: boolean) =>
  ultimo ? "Oggi è l'ultimo giorno per consegnare il progetto" : "Mancano tre giorni alla consegna dei progetti";

export function promemoriaConsegnaStudenteHtml(i: PromemoriaStudente): string {
  const quando = i.ultimo
    ? `<strong>Oggi</strong>, entro le 23:59, è l'ultimo momento per consegnare.`
    : `Il termine è <strong>${SCADENZA_CONSEGNA_LABEL}</strong>: mancano tre giorni.`;
  const corpo = i.squadra
    ? `${p(`il progetto della squadra <strong>${esc(i.squadra)}</strong>${i.titolo.trim() ? ` («${esc(i.titolo.trim())}»)` : ""} è ancora in bozza. ${quando}`)}
      ${p("Controllate che ci siano tutte le risposte, scegliete i temi e fate premere al capitano «Consegna». Dopo la scadenza il modulo si chiude da solo e la bozza non arriva alla Commissione.")}`
    : `${p(`non risulti ancora in una squadra. ${quando}`)}
      ${p("Per consegnare un progetto serve una squadra, anche di una sola persona: dalla tua area puoi crearne una o entrare in quella di un compagno con il suo codice.")}`;
  return cornice(`
      ${titolo(saluto(i.nome, true))}
      ${corpo}
      ${bottone(AREA_STUDENTE, i.squadra ? "Apri il progetto" : "Apri la tua area")}
      ${p("Se hai già consegnato nel frattempo, ignora questa email.", "0 0 8px")}`);
}

export type PromemoriaDocente = {
  nome: string;
  istituto: string;
  inBozza: { squadra: string; componenti: number }[];
  senzaSquadra: number;
  consegnati: number;
};

export const promemoriaConsegnaDocenteSubject = () => "Le squadre del suo istituto che non hanno ancora consegnato";

export function promemoriaConsegnaDocenteHtml(i: PromemoriaDocente): string {
  const squadre = i.inBozza.length
    ? riquadro(
        `Ancora in bozza: ${i.inBozza.length}`,
        elenco(i.inBozza.map((s) => `${esc(s.squadra)} (${plurale(s.componenti, "studente", "studenti")})`)),
      )
    : "";
  const senza = i.senzaSquadra
    ? p(`${plurale(i.senzaSquadra, "studente non è", "studenti non sono")} ancora in una squadra: senza squadra non si consegna.`)
    : "";
  return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${p(`mancano tre giorni alla consegna dei progetti: il termine è <strong>${SCADENZA_CONSEGNA_LABEL}</strong>. Finora ${esc(i.istituto)} ha consegnato ${plurale(i.consegnati, "progetto", "progetti")}.`)}
      ${squadre}
      ${senza}
      ${p("Le chiediamo di ricordarlo alle squadre: la consegna la fa il capitano dall'area studenti, e dopo la scadenza il modulo si chiude da solo. Abbiamo scritto anche a loro.")}
      ${bottone(AREA_DOCENTE, "Apri l'area docenti")}
      ${firma}`);
}

/* ── 26 novembre: smistamento ────────────────────────────────────────── */

export type GiudiceSmistamento = { nome: string; assegnati: number; riserva: boolean };

export const giudiceSmistamentoSubject = (riserva: boolean) =>
  riserva ? "Commissione: lei è nella riserva" : "Commissione: i suoi progetti sono pronti";

export function giudiceSmistamentoHtml(i: GiudiceSmistamento): string {
  if (i.riserva && i.assegnati === 0) {
    return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${p("le consegne sono chiuse e i progetti sono stati affidati ai giudici. Lei fa parte della riserva interna: per ora non ha progetti da valutare.")}
      ${p(`Riceve progetti solo se servono: se un collega non ha iniziato entro mercoledì 2 dicembre, o se dopo il ${SCADENZA_GIUDICI_LABEL} a un progetto mancano schede. In quel caso le scriviamo subito, con i tempi.`)}
      ${firma}`);
  }
  const tempo = durata(i.assegnati * MINUTI_PER_PROGETTO);
  return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${p(`le consegne sono chiuse e i progetti sono stati smistati. <strong>A lei ne abbiamo affidati ${i.assegnati}, circa ${tempo} in tutto</strong>, scelti soprattutto fra i temi che ha indicato. Ogni progetto è letto anche da un secondo giudice, in modo indipendente: il suo è uno dei due pareri, non l'unico.`)}
      ${riquadro(
        "In breve",
        elenco([
          `<strong>Scadenza:</strong> ${SCADENZA_GIUDICI_LABEL}. Può farlo in una o due sedute, quando le è più comodo.`,
          `<strong>Ogni progetto si legge in pochi minuti:</strong> sei risposte brevi, circa ${MINUTI_PER_PROGETTO} minuti con la scheda. Il link ai materiali lo apra solo se le serve per decidere.`,
          "<strong>Le schede sono aperte:</strong> una scheda conta quando la chiude, con tutti e sei i punteggi.",
          "<strong>Se riconosce una squadra</strong>, usi «Conosco questa squadra»: il progetto passa a un collega.",
          "<strong>Se finisce prima e ha tempo</strong>, «Ho tempo, me ne dia altri» le affida, se ce ne sono, da 5 a 20 progetti che hanno ancora bisogno di una lettura: sceglie lei quanti, non quali. È facoltativo.",
        ]),
      )}
      ${bottone(AREA_GIUDICE, "Apri i miei progetti")}
      ${p(`Come si compila una scheda lo mostra un <a href="${VIDEO}" style="color:#008F6B;font-weight:700;">video di due minuti</a>; i criteri, le fasce di punteggio e le scadenze sono nella <a href="${GUIDA}" style="color:#008F6B;font-weight:700;">guida per la Commissione</a>. Lunedì 30 novembre le mandiamo un promemoria con il punto della situazione. Per qualsiasi dubbio può rispondere a questa email.`)}
      ${firma}`);
}

export type ScuolaConsegne = {
  nome: string;
  istituto: string;
  consegnati: { squadra: string; titolo: string }[];
  nonConsegnati: number;
};

export const scuolaConsegneSubject = () => "Consegne chiuse: i progetti del suo istituto";

export function scuolaConsegneHtml(i: ScuolaConsegne): string {
  const progetti = i.consegnati.length
    ? riquadro(
        `Progetti consegnati: ${i.consegnati.length}`,
        elenco(i.consegnati.map((c) => `<strong>${esc(c.squadra)}</strong>: ${esc(c.titolo)}`)),
      )
    : p(`Dal suo istituto non sono arrivati progetti. Gli studenti restano comunque invitati all'evento finale di ${LICEI.dataLabel.toLowerCase()}.`);
  const mancanti = i.nonConsegnati
    ? p(`${plurale(i.nonConsegnati, "squadra non ha", "squadre non hanno")} consegnato in tempo: la loro bozza non va alla Commissione.`)
    : "";
  return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${p(`le consegne si sono chiuse ${CHIUSURA_CONSEGNE}. Ecco il riepilogo per ${esc(i.istituto)}.`)}
      ${progetti}
      ${mancanti}
      ${riquadro(
        "Che cosa succede adesso",
        elenco([
          `<strong>Fino a ${SCADENZA_GIUDICI_BREVE}</strong> la Commissione valuta: ogni progetto è letto da ${GIUDICI_PER_PROGETTO_LETTERE} giudici esperti dei temi scelti dalla squadra.`,
          `<strong>${maiuscola(ANNUNCIO_FINALISTI_LABEL)}</strong> annunciamo i ${LICEI.progettiSulPalco} finalisti, e scriviamo direttamente alle squadre e a lei.`,
          `<strong>${LICEI.dataLabel}</strong>, l'evento finale al ${LICEI.luogo}. Se non lo ha già fatto, le consigliamo di avviare ora l'organizzazione dell'uscita.`,
        ]),
      )}
      ${firma}`);
}

export type StudenteDopoConsegna = { nome: string; squadra: string; titolo: string };

export const studenteDopoConsegnaSubject = () => "Il vostro progetto è passato alla Commissione";

export function studenteDopoConsegnaHtml(i: StudenteDopoConsegna): string {
  return cornice(`
      ${titolo(saluto(i.nome, true))}
      ${p(`le consegne sono chiuse e il progetto della squadra <strong>${esc(i.squadra)}</strong>, «${esc(i.titolo)}», è passato alla Commissione. Lo leggono ${GIUDICI_PER_PROGETTO_LETTERE} giudici esperti dei temi che avete scelto.`)}
      ${riquadro(
        "Le prossime date",
        elenco([
          `<strong>${maiuscola(ANNUNCIO_FINALISTI_LABEL)}</strong>: l'elenco dei ${LICEI.progettiSulPalco} progetti finalisti. Se il vostro è fra questi, vi scriviamo noi.`,
          `<strong>${LICEI.dataLabel}</strong>: l'evento finale al ${LICEI.luogo}, aperto anche a chi non sale sul palco.`,
        ]),
      )}
      ${p("Grazie per il lavoro di queste settimane.")}
      ${firma}`);
}

/* ── 24 novembre: i giudici senza temi ────────────────────────────────── */

export type GiudiceTemi = {
  nome: string;
  /** E gia entrato nell'area: se no, anche il link per scegliere la password. */
  entrato: boolean;
};

export const giudiceTemiSubject = () => "Commissione: scelga i suoi temi entro mercoledì";

export function giudiceTemiHtml(i: GiudiceTemi): string {
  const password = i.entrato
    ? ""
    : p(
        `Non ha ancora scelto una password? <a href="${SITE_URL}/auth/forgot-password" style="color:#008F6B;font-weight:700;">La imposti da qui</a>: scriva il suo indirizzo email e le arriva un link.`,
        "0 0 22px",
      );
  return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${p(`giovedì 26 novembre le affidiamo i progetti da valutare. Per darle quelli più vicini al suo campo ci servono i suoi temi, che non risultano ancora indicati.`)}
      ${riquadro("I temi fra cui scegliere", elenco(TEMI_PROGETTO.map((t) => t.label)))}
      ${p(`Basta un minuto: nell'area della Commissione, un clic per ogni tema, e si salvano da soli. Lo può fare fino a <strong>mercoledì 25 novembre</strong>. Senza temi riceve comunque i progetti, ma assegnati senza tenere conto della sua competenza.`)}
      ${bottone(AREA_GIUDICE, "Scelga i suoi temi")}
      ${password}
      ${firma}`);
}

/* ── 30 novembre, 2 e 3 dicembre: i giudici ──────────────────────────── */

export type GiudiceMeta = { nome: string; assegnati: number; chiusi: number; nonIniziato: boolean };

export const giudiceMetaSubject = () => "Commissione: il punto a metà strada";

export function giudiceMetaHtml(i: GiudiceMeta): string {
  const mancano = i.assegnati - i.chiusi;
  const avviso = i.nonIniziato
    ? p(`Non risulta ancora nessuna scheda salvata. Se non riesce a iniziare entro <strong>martedì 1 dicembre</strong>, mercoledì mattina affidiamo i suoi progetti alla riserva interna, così nessuna squadra resta senza valutazione. Se preferisce lasciarli fin da ora, può semplicemente rispondere a questa email.`)
    : "";
  return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${p(`un breve punto della situazione: ha chiuso <strong>${i.chiusi} schede su ${i.assegnati}</strong>, ne mancano ${mancano}. La scadenza è ${SCADENZA_GIUDICI_LABEL}.`)}
      ${avviso}
      ${bottone(AREA_GIUDICE, "Apri i miei progetti")}
      ${firma}`);
}

export const giudiceTolteSubject = () => "Commissione: i suoi progetti affidati ad altri giudici";

export function giudiceTolteHtml({ nome, n }: { nome: string; n: number }): string {
  return cornice(`
      ${titolo(saluto(nome, false))}
      ${p(`come anticipato lunedì, per rispettare i tempi abbiamo affidato i suoi ${plurale(n, "progetto", "progetti")} ad altri giudici. Grazie comunque per la disponibilità.`)}
      ${p("Se dovessero servire altre letture, la avvisiamo.")}
      ${bottone(AREA_GIUDICE, "Apri la mia area")}
      ${firma}`);
}

export type GiudiceNuovi = {
  nome: string;
  n: number;
  /** Il termine da indicare: quello dei giudici, o quello della riserva il 4 dicembre. */
  entro: string;
};

export const giudiceNuoviSubject = () => "Commissione: nuovi progetti da valutare";

export function giudiceNuoviHtml(i: GiudiceNuovi): string {
  return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${p(`le abbiamo affidato <strong>${plurale(i.n, "progetto", "progetti")}</strong> da valutare: ${i.n === 1 ? "lo trova" : "li trova"} nella sua area, con le schede aperte.`)}
      ${p(`Le chiediamo di chiudere le schede entro <strong>${i.entro}</strong>. Grazie per l'aiuto.`)}
      ${bottone(AREA_GIUDICE, "Apri i miei progetti")}
      ${firma}`);
}

export const giudiceUltimoGiornoSubject = () => "Commissione: oggi è l'ultimo giorno";

export function giudiceUltimoGiornoHtml({ nome, mancano, assegnati }: { nome: string; mancano: number; assegnati: number }): string {
  return cornice(`
      ${titolo(saluto(nome, false))}
      ${p(`oggi è l'ultimo giorno per le schede: le mancano <strong>${plurale(mancano, "scheda", "schede")} su ${assegnati}</strong>, da chiudere entro le 23:59.`)}
      ${p(`Domani mattina i progetti con meno di ${SCHEDE_MINIME} schede chiuse passano alla riserva interna. Una scheda salvata ma non chiusa non conta: per chiuderla servono tutti e sei i punteggi.`)}
      ${bottone(AREA_GIUDICE, "Apri i miei progetti")}
      ${firma}`);
}

/* ── Dal 30 novembre: l'offerta di altri progetti a chi ha finito ────── */

/** Le quattro scelte, come pulsanti affiancati: ognuno apre l'area con il numero gia scelto. */
const scelte = (voci: { url: string; testo: string; nota: string }[]) => `
      <div style="margin:4px 0 22px;">${voci
        .map(
          (v) =>
            `<a href="${v.url}" style="display:inline-block;min-width:120px;margin:0 8px 10px 0;background:#00C896;color:#0A1628;text-decoration:none;padding:11px 14px;border-radius:8px;text-align:center;"><span style="display:block;font-weight:700;font-size:15px;">${v.testo}</span><span style="display:block;font-size:12px;">${v.nota}</span></a>`,
        )
        .join("")}</div>`;

export const giudiceAltriSubject = () => "Commissione: ha tempo per qualche progetto in più?";

export function giudiceAltriHtml(i: { nome: string; chiusi: number }): string {
  const grazie =
    i.chiusi === 1
      ? "ha chiuso la sua scheda: grazie, è un aiuto prezioso per le squadre e per la Commissione."
      : `ha chiuso tutte le sue ${i.chiusi} schede: grazie, è un aiuto prezioso per le squadre e per la Commissione.`;
  return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${p(grazie)}
      ${p("Alcuni progetti hanno ancora bisogno di una lettura, perché un collega non ha ancora potuto iniziare. Se ha tempo prima della scadenza, possiamo affidargliene altri. Scelga quanti al massimo:")}
      ${scelte(
        SCELTE_ALTRI.map((n) => ({
          url: `${AREA_GIUDICE}?altri=${n}#altri`,
          testo: `${n} progetti`,
          nota: `circa ${durata(n * MINUTI_PER_PROGETTO)}`,
        })),
      )}
      ${riquadro(
        "Come funziona",
        elenco([
          "Il pulsante apre la sua area, dove conferma la scelta: nessun progetto le viene affidato finché non conferma.",
          "Riceve fino al numero scelto, fra i progetti che hanno più bisogno di una lettura. Se in quel momento ce ne sono meno, le affidiamo quelli disponibili e lo vede subito.",
          "I progetti li assegna la regola dello smistamento, non si scelgono a mano: così nessuno sceglie le squadre. Non saranno tutti sui suoi temi.",
          "Se riconosce una squadra, usi «Conosco questa squadra»: il progetto passa a un collega.",
          `Si possono chiedere progetti fino a ${ALTRI_FINO_LABEL}. Le schede vanno chiuse entro ${SCADENZA_GIUDICI_LABEL}, come le altre.`,
        ]),
      )}
      ${p("È facoltativo: se non ha tempo, non deve fare nulla. Per qualsiasi dubbio può rispondere a questa email.")}
      ${firma}`);
}

export const ENTRO_GIUDICI = SCADENZA_GIUDICI_LABEL;
export const ENTRO_RISERVA = SCADENZA_RISERVA_LABEL;

/* ── 30 novembre e 2 dicembre: il questionario di fine percorso ──────── */

export type InvitoQuestionario = {
  nome: string;
  /** Il link personale: firmato, mai scritto nei log. */
  url: string;
  docente: boolean;
  promemoria: boolean;
};

/** "sabato": il giorno della chiusura, per gli oggetti brevi. */
const GIORNO_CHIUSURA = QUESTIONARIO_CHIUDE_LABEL.split(" ")[0];

export const questionarioSubject = (docente: boolean, promemoria: boolean) => {
  if (docente) {
    return promemoria
      ? `Il questionario sul percorso resta aperto fino a ${GIORNO_CHIUSURA}`
      : `Com'è andato il percorso? Un questionario anonimo di ${MINUTI_QUESTIONARIO.docente} minuti`;
  }
  return promemoria
    ? `Hai tempo fino a ${GIORNO_CHIUSURA} per dirci com'è andata`
    : `Com'è andato il percorso? Dicci la tua in ${MINUTI_QUESTIONARIO.studente} minuti`;
};

/**
 * L'invito al questionario e il suo promemoria, per studenti (tu) e docenti
 * (Lei). Il link e personale: chi lo inoltra fa rispondere un altro al suo
 * posto, e non potrebbe piu rispondere lui.
 */
export function questionarioHtml(i: InvitoQuestionario): string {
  const percorso = `«${esc(LICEI.titolo)}»`;
  const durata = (r: "studente" | "docente") =>
    `${quanteDomande(r)} domande, circa ${MINUTI_QUESTIONARIO[r]} minuti`;

  if (i.docente) {
    const apertura = i.promemoria
      ? p(`nei giorni scorsi le abbiamo chiesto un parere sul percorso ${percorso}. Se non ha ancora avuto modo di rispondere, il questionario resta aperto fino a ${QUESTIONARIO_CHIUDE_LABEL}.`)
      : p(`il percorso ${percorso} è arrivato alla fine e le chiediamo pochi minuti per dirci com'è andato per i suoi studenti e per lei: che cosa ha funzionato, che cosa migliorerebbe e se lo riproporrebbe.`);
    return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${apertura}
      ${p(`Sono ${durata("docente")}. Il questionario è <strong>anonimo</strong> e facoltativo: le risposte non sono collegate al suo nome.`)}
      ${bottone(i.url, "Risponda al questionario")}
      ${p(`${i.promemoria ? "" : `Può rispondere fino a ${QUESTIONARIO_CHIUDE_LABEL}. `}Il link è personale: la preghiamo di non inoltrare questa email.`)}
      ${i.promemoria ? "" : p("Le sue indicazioni ci servono per preparare la prossima edizione.")}
      ${firma}`);
  }

  const apertura = i.promemoria
    ? p(`qualche giorno fa ti abbiamo chiesto com'è andato il percorso ${percorso}. Se non hai ancora avuto tempo, il questionario resta aperto fino a ${QUESTIONARIO_CHIUDE_LABEL}.`)
    : p(`il percorso ${percorso} è arrivato alla fine e vorremmo sapere com'è andato per te: che cosa ti è piaciuto, che cosa cambieresti e che cosa ti aspetti dall'evento del 10 dicembre.`);
  return cornice(`
      ${titolo(saluto(i.nome, true))}
      ${apertura}
      ${p(`Sono ${durata("studente")}. Il questionario è <strong>anonimo</strong>: le risposte non sono collegate al tuo nome e i tuoi docenti non le vedono. È facoltativo e non ha alcun effetto sulla valutazione dei progetti.`)}
      ${bottone(i.url, "Rispondi al questionario")}
      ${p(`${i.promemoria ? "" : `Puoi rispondere fino a ${QUESTIONARIO_CHIUDE_LABEL}. `}Il link è personale: non inoltrare questa email.`)}
      ${i.promemoria ? "" : p("Le tue risposte ci aiutano a migliorare il percorso per chi verrà dopo di te.")}
      ${firma}`);
}

/**
 * Le scuse dopo la correzione del salvataggio (2 dicembre): a chi non ha
 * ancora risposto. Dice che fino a ora le risposte non si salvavano, per
 * un problema nostro, e chiede con garbo di rispondere adesso.
 */
export const questionarioRiaperturaSubject = (docente: boolean) =>
  docente
    ? "Questionario sul percorso: ci scusiamo, ora le risposte si salvano"
    : "Scusaci: il questionario non salvava le risposte, ora funziona";

export function questionarioRiaperturaHtml(i: { nome: string; url: string; docente: boolean }): string {
  const percorso = `«${esc(LICEI.titolo)}»`;
  const durata = (r: "studente" | "docente") =>
    `${quanteDomande(r)} domande, circa ${MINUTI_QUESTIONARIO[r]} minuti`;

  if (i.docente) {
    return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${p(`nei giorni scorsi le abbiamo inviato il questionario sul percorso ${percorso}. Per un problema tecnico, nostro, le risposte non venivano salvate: se ha provato a rispondere e ha visto un messaggio di errore, ci scusiamo per il disagio e per il tempo perso.`)}
      ${p(`Ora il problema è risolto. Se può, le chiediamo gentilmente di dedicargli ancora qualche minuto: il link è lo stesso e il questionario resta aperto fino a <strong>${esc(QUESTIONARIO_CHIUDE_LABEL)}</strong>. Sono ${durata("docente")}; è anonimo e facoltativo.`)}
      ${bottone(i.url, "Risponda al questionario")}
      ${p("Il link è personale: la preghiamo di non inoltrare questa email.")}
      ${firma}`);
  }
  return cornice(`
      ${titolo(saluto(i.nome, true))}
      ${p(`nei giorni scorsi ti abbiamo mandato il questionario sul percorso ${percorso}. Per un problema tecnico, nostro, le risposte non si salvavano: se hai provato e hai visto un messaggio di errore, non dipendeva da te. Ci scusiamo.`)}
      ${p(`Ora funziona. Se puoi, ti chiediamo di dedicargli ancora qualche minuto: il link è lo stesso e il questionario resta aperto fino a <strong>${esc(QUESTIONARIO_CHIUDE_LABEL)}</strong>. Sono ${durata("studente")}; è anonimo e facoltativo, e non ha alcun effetto sulla valutazione dei progetti.`)}
      ${p("Le tue risposte ci aiutano a migliorare il percorso per chi verrà dopo di te.")}
      ${bottone(i.url, "Rispondi al questionario")}
      ${p("Il link è personale: non inoltrare questa email.")}
      ${firma}`);
}

/* ── 7 e 9 dicembre: il sondaggio "Che cosa vorresti da noi?" ───────── */

/**
 * L'invito al sondaggio e il promemoria, agli studenti (tu). Il link e
 * personale e le risposte sono con il nome: chi lo inoltra fa rispondere un
 * altro al suo posto, e il sondaggio si compila una volta sola. I testi
 * sono quelli decisi dalla Fondazione: non si cambiano qui senza chiedere.
 */
export const sondaggioSubject = (promemoria: boolean) =>
  promemoria
    ? "Oggi alle 20 chiude: che cosa vorresti da noi?"
    : "Che cosa vorresti da noi? 3 minuti, entro mercoledì";

const grazieFondazione = p("Grazie!<br />Fondazione bioERGOtech", "0 0 8px");

export function sondaggioHtml(i: { nome: string; url: string; promemoria: boolean }): string {
  if (i.promemoria) {
    return cornice(`
      ${titolo(saluto(i.nome, true))}
      ${p("oggi alle 20 chiude il sondaggio su che cosa vorresti da noi dopo il percorso. Bastano 3 minuti, anche da telefono.")}
      ${bottone(i.url, "Rispondi")}
      ${grazieFondazione}`);
  }
  return cornice(`
      ${titolo(saluto(i.nome, true))}
      ${p("ti chiediamo 3 minuti, entro <strong>mercoledì 9 dicembre alle 20</strong>, per dirci che cosa vorresti da noi dopo il percorso «Vivere più a lungo».")}
      ${bottone(i.url, "Rispondi")}
      ${p("Il percorso non finisce con la premiazione: vorremmo creare nuove opportunità per chi ha partecipato, e le tue risposte ci dicono che cosa costruire per primo e a chi proporlo. Ti chiediamo anche che cosa ti piacerebbe ricevere se vincessi un premio. Il primo premio previsto dal bando resta valido, e le risposte non hanno alcun effetto sulla valutazione dei progetti.")}
      ${p("Il link è personale: per favore non inoltrarlo.")}
      ${grazieFondazione}`);
}

/** L'avviso per conoscenza ai docenti referenti, nello stesso passo dell'invito (Lei). */
export const sondaggioReferentiSubject = () => "Un sondaggio per i Suoi studenti, entro mercoledì";

export function sondaggioReferentiHtml(): string {
  return cornice(`
      ${titolo("Gentile Professoressa, Gentile Professore,")}
      ${p("oggi abbiamo inviato ai Suoi studenti iscritti al percorso «Vivere più a lungo» un breve sondaggio, ognuno con il suo link personale, per capire quali opportunità costruire dopo l'evento e che cosa vorrebbero ricevere come premio. Le risposte non hanno alcun effetto sulla valutazione dei progetti. Si risponde entro mercoledì 9 dicembre alle 20. Se ne ha l'occasione, Le saremmo grati se potesse ricordarlo ai ragazzi.")}
      ${p("Cordiali saluti,<br />Fondazione bioERGOtech", "0 0 8px")}`);
}

/* ── L'attestato di partecipazione: annuncio e rilascio ─────────────── */

const ORE = `${ORE_ATTESTATO}\u00a0ore`;

export const attestatoAnnuncioStudenteSubject = (completo: boolean) =>
  completo
    ? `Il tuo attestato di ${ORE}: lo potrai scaricare l'11 dicembre`
    : `Completa le lezioni entro il 10 dicembre per ricevere l'attestato di ${ORE}`;

/**
 * L'annuncio agli studenti della cui squadra c'e il progetto consegnato:
 * chi ha gia tutte le lezioni sa che l'attestato arriva, chi no sa quante
 * gliene mancano e che e ancora in tempo.
 */
export function attestatoAnnuncioStudenteHtml(i: { nome: string; mancanti: number }): string {
  const completo = i.mancanti <= 0;
  const corpo = completo
    ? `${p(`la tua squadra ha consegnato il progetto e hai completato tutte le lezioni del percorso: hai i requisiti per l'<strong>attestato di partecipazione di ${ORE}</strong>, rilasciato dalla Fondazione bioERGOtech con SafesPro, che potrai consegnare alla tua scuola.`)}
      ${p(`Lo potrai scaricare da <strong>${esc(ATTESTATO_DAL_LABEL)}</strong>: quel giorno ti scriveremo con il link, e lo troverai anche nella tua area.`)}`
    : `${p(`al termine del percorso la Fondazione bioERGOtech, con SafesPro, rilascia un <strong>attestato di partecipazione di ${ORE}</strong> a chi ha completato le lezioni del percorso e fa parte di una squadra che ha consegnato il progetto. La tua squadra l'ha consegnato: per l'attestato ti ${i.mancanti === 1 ? "manca una lezione" : `mancano ${i.mancanti} lezioni`}.`)}
      ${p(`Le lezioni sono ancora aperte: completale entro <strong>${esc(LEZIONI_ENTRO_LABEL)}</strong>, con la riflessione che chiude ognuna. Nella tua area vedi quali mancano.`)}`;
  return cornice(`
      ${titolo(saluto(i.nome, true))}
      ${corpo}
      ${bottone(AREA_STUDENTE, completo ? "Apri la tua area" : "Vedi le lezioni che mancano")}
      ${firma}`);
}

export const attestatoAnnuncioDocenteSubject = () => `L'attestato di ${ORE} per gli studenti del percorso`;

export function attestatoAnnuncioDocenteHtml(i: { nome: string }): string {
  return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${p(`al termine del percorso la Fondazione bioERGOtech, con SafesPro, rilascia agli studenti un <strong>attestato di partecipazione di ${ORE}</strong>, ai fini dell'eventuale riconoscimento delle ore da parte della scuola. Lo riceve chi ha completato le lezioni del percorso e fa parte di una squadra che ha consegnato il progetto.`)}
      ${p(`Da <strong>${esc(ATTESTATO_DAL_LABEL)}</strong> gli studenti lo scaricano dalla loro area, e nella sua area docenti trova l'elenco degli studenti del suo istituto con l'attestato, con il PDF di ciascuno.`)}
      ${p(`Le lezioni sono ancora aperte: gli studenti a cui ne manca qualcuna possono completarle entro ${esc(LEZIONI_ENTRO_LABEL)}.`)}
      ${bottone(AREA_DOCENTE, "Apra l'area docenti")}
      ${firma}`);
}

export const attestatoProntoStudenteSubject = () => "Il tuo attestato di partecipazione è pronto";

export function attestatoProntoStudenteHtml(i: { nome: string; url: string }): string {
  return cornice(`
      ${titolo(saluto(i.nome, true))}
      ${p(`il tuo attestato di partecipazione al percorso «${esc(LICEI.titolo)}», per ${ORE}, è pronto. Puoi scaricarlo in PDF dal pulsante qui sotto e consegnarlo alla tua scuola.`)}
      ${bottone(i.url, "Scarica l'attestato")}
      ${p("Lo trovi anche nella tua area. Scaricalo e conservalo: dopo la chiusura del percorso non sarà più disponibile sul sito. Il link è personale: non inoltrare questa email.")}
      ${firma}`);
}

export const attestatoProntoDocenteSubject = () => "Gli attestati degli studenti sono disponibili";

export function attestatoProntoDocenteHtml(i: { nome: string }): string {
  return cornice(`
      ${titolo(saluto(i.nome, false))}
      ${p(`da oggi gli studenti del percorso che hanno i requisiti possono scaricare il loro attestato di partecipazione di ${ORE}.`)}
      ${p("Nella sua area docenti trova l'elenco degli studenti del suo istituto con l'attestato, e può scaricare il PDF di ciascuno per gli atti della scuola. Le consigliamo di scaricare per tempo quelli che servono: con la chiusura del percorso l'area docenti non sarà più accessibile.")}
      ${bottone(AREA_DOCENTE, "Apra l'area docenti")}
      ${firma}`);
}

/* ── Allo staff ──────────────────────────────────────────────────────── */

export const staffRiepilogoSubject = (cosa: string) => `[Commissione licei] ${cosa}`;

/**
 * Il riepilogo per lo staff: un titolo e righe gia scritte, con l'escape
 * fatto qui. `scheda`: la scheda del pannello dove sta il dettaglio.
 */
export function staffRiepilogoHtml(cosa: string, righe: string[], scheda = "Commissione"): string {
  return cornice(`
      ${titolo(esc(cosa))}
      ${elenco(righe.map(esc))}
      ${p(`Il dettaglio è nel pannello dei licei, scheda «${esc(scheda)}».`, "18px 0 0")}`);
}
