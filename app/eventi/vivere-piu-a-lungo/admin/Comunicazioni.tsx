"use client";

/**
 * Comunicazioni: le email a tutti. Alle squadre del percorso dei licei, il
 * 10 dicembre: ai capigruppo l'ingresso dalla zona VIP (a mano, fino alle
 * 8:00), poi alle 8:35 la sorpresa ai finalisti e il grazie alle altre
 * squadre (da sole, o a mano dalle 8:30). Agli iscritti il biglietto
 * aggiornato e il promemoria prima dell'evento; alle scuole il promemoria
 * alle classi (parte con quello degli iscritti, ma per conto suo) e l'invito
 * alle scuole del percorso dei licei che non hanno ancora prenotato una classe.
 *
 * Ogni scheda dice che cosa contiene l'email, a quante persone partirebbe
 * adesso, se è già partita (quando e con che esito) o se è programmata.
 * Prima di inviare si guarda l'anteprima, con una persona di esempio per
 * ogni caso, e ci si manda una prova. L'invio chiede conferma, ripetendo a
 * quante persone parte, e si fa una volta sola: la rotta prenota l'invio, e
 * un secondo clic, un collega o il cron ricevono "già inviata".
 *
 * Se il database non è a posto (manca una giornata) il pulsante resta spento
 * e la scheda dice perché e che cosa fare. Le iscrizioni rimaste senza
 * giornate non fermano l'invio: la scheda le elenca fra chi non riceverà
 * l'email, con il link per controllarle. Il lavoro vero è in
 * lib/eventi/evento-comunicazioni.ts.
 */

import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
// Solo i tipi: il modulo è del server.
import type {
  CampagnaId,
  EsitoCampagna,
  RispostaComunicazioni,
  TipoBlocco,
  VistaCampagna,
} from "@/lib/eventi/evento-comunicazioni";
import { LICEI } from "../licei/content";
import { PERCORSO_PANNELLO, inviaJson, leggiJson, messaggioErrore } from "./PannelloComune";

/* ── Formati ──────────────────────────────────────────────────────────── */

const numero = (n: number) => n.toLocaleString("it-IT");
const persone = (n: number) => `${numero(n)} ${n === 1 ? "persona" : "persone"}`;
const classi = (n: number) => `${numero(n)} ${n === 1 ? "classe" : "classi"}`;
const scuole = (n: number) => `${numero(n)} ${n === 1 ? "scuola" : "scuole"}`;
const squadre = (n: number) => `${numero(n)} ${n === 1 ? "squadra" : "squadre"}`;
const studenti = (n: number) => `${numero(n)} ${n === 1 ? "studente" : "studenti"}`;

/** I blocchi che sono un'attesa, non un problema: l'email è programmata. */
const IN_ATTESA: readonly TipoBlocco[] = ["troppo_presto", "attesa_finalisti"];
const inAttesa = (c: VistaCampagna) => c.tipoBlocco !== null && IN_ATTESA.includes(c.tipoBlocco);

const FINALISTI = LICEI.progettiSulPalco;

const FMT_QUANDO = new Intl.DateTimeFormat("it-IT", {
  timeZone: "Europe/Rome",
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function parti(iso: string | null | undefined): Record<string, string> | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const p: Record<string, string> = {};
  for (const x of FMT_QUANDO.formatToParts(d)) p[x.type] = x.value;
  return p;
}

/** "il 18 novembre alle 10:32", "l'8 dicembre alle 8:31", nel fuso di Roma. */
function quando(iso: string | null | undefined): string {
  const p = parti(iso);
  if (!p) return "";
  const art = /^(1|8|11)$/.test(p.day) ? "l'" : "il ";
  return `${art}${p.day} ${p.month} alle ${Number(p.hour)}:${p.minute}`;
}

/** "10:32", "8:31": l'ora come si scrive nel sito, nel fuso di Roma. */
function ora(iso: string | null | undefined): string {
  const p = parti(iso);
  return p ? `${Number(p.hour)}:${p.minute}` : "";
}

/** "342 email partite su 345, 3 non partite". */
function descriviEsito(e: EsitoCampagna): string {
  const base = `${numero(e.inviate)} ${e.inviate === 1 ? "email partita" : "email partite"} su ${numero(e.destinatari)}`;
  return e.errori > 0 ? `${base}, ${numero(e.errori)} non ${e.errori === 1 ? "partita" : "partite"}` : base;
}

/* ── Testi delle campagne ─────────────────────────────────────────────── */

type TestiCampagna = {
  icona: string;
  descrizione: string;
  invia: string;
  /** "342 persone", "34 classi", "9 scuole": a chi parte. */
  chi: (n: number) => string;
  /** La riga dei destinatari nei numeri: "persone la riceverebbero adesso". */
  riceverebbero: (n: number) => string;
  /** Che cosa riceve ognuno, nella domanda di conferma. */
  ognuno: (n: number, c: VistaCampagna) => string;
  /** La nota sotto l'anteprima. */
  anteprima: (codiceEsempio: string, codiceClasseEsempio: string) => string;
  /** Come avvisare chi ha l'indirizzo sbagliato. */
  altroModo: string;
  /** Dopo un invio con email non partite: dove trovarle nei log e come rimediare. */
  dopoErrori: string;
  /** A chi parte da sola, per le campagne programmate. */
  quellaMattina?: string;
  /**
   * Per le campagne con un giro solo, a un'ora precisa: che cosa fare se non
   * parte da sola, prima e dopo quell'ora. Prende il posto del "ci riprova
   * ogni mattina".
   */
  giroUnico?: { prima: string; dopo: string };
};

const TESTI_ANNUNCIO = {
  chi: studenti,
  riceverebbero: (n: number) => (n === 1 ? "studente la riceverebbe adesso" : "studenti la riceverebbero adesso"),
  altroModo: "a quegli studenti lo dice di persona il capogruppo o lo staff",
};

const NON_DUE_VOLTE = "Non parte due volte: se il sistema arriva dopo di te, la trova già inviata.";

const TESTI_ISCRITTI = {
  chi: persone,
  riceverebbero: (n: number) => (n === 1 ? "persona la riceverebbe adesso" : "persone la riceverebbero adesso"),
  ognuno: (n: number, c: VistaCampagna) =>
    `${n === 1 ? "Riceve il proprio biglietto" : "Ognuna riceve il proprio biglietto al proprio indirizzo"}${
      c.conInvito > 0
        ? n === 1
          ? ", con l'invito ad aggiungere una giornata"
          : `, e ${numero(c.conInvito)} anche l'invito ad aggiungere una giornata`
        : ""
    }.`,
  anteprima: (codice: string) =>
    `Un esempio con dati finti (Maria, codice ${codice}): ognuno riceve le proprie giornate e il proprio codice. L'invito ad aggiungere una giornata compare solo se ci sono posti liberi, come adesso.`,
  altroModo: "il telefono, se l'ha lasciato, è nella scheda Iscritti",
  dopoErrori:
    "Le email non partite sono nei log di Vercel, con il riferimento dell'iscrizione: a quelle persone puoi rimandare il biglietto dalla scheda Iscritti.",
};

const TESTI: Record<CampagnaId, TestiCampagna> = {
  capigruppo_ingresso: {
    icona: "fa-door-open",
    descrizione:
      "Prima dell'evento, al capogruppo di ogni squadra del percorso dei licei con il progetto consegnato, con il docente referente in copia: giovedì 10 dicembre entra dalla zona VIP di Via Venezia, dalle 7:45, e deve essere dentro entro le 8:00. Non dice niente dei finalisti. Una email per squadra, solo ai capigruppo confermati dal referente. Parte solo a mano, e si può inviare fino alle 8:00 del 10 dicembre.",
    invia: "Invia ai capigruppo di",
    chi: squadre,
    riceverebbero: (n) =>
      n === 1 ? "squadra: il capogruppo la riceverebbe adesso" : "squadre: i capigruppo la riceverebbero adesso",
    ognuno: (n) =>
      n === 1
        ? "Il capogruppo riceve l'email con il nome della squadra, e il docente referente la riceve in copia."
        : "Ogni capogruppo riceve la propria email, con il nome della sua squadra, e il docente referente la riceve in copia.",
    anteprima: () =>
      "Un esempio con dati finti (Maria, Squadra di esempio): ogni capogruppo riceve il proprio nome e quello della sua squadra. In fondo c'è la riga per il docente referente, che la riceve in copia.",
    altroModo: "avvisalo tramite il docente referente, i cui contatti sono nella console del percorso dei licei",
    dopoErrori:
      "Le email non partite sono nei log di Vercel, con il riferimento «iscrizione» di ogni capogruppo. Da qui non si può rimandare: avvisa quei capigruppo tramite il docente referente (i contatti sono nella console del percorso dei licei). All'ingresso lo staff ha comunque l'elenco dei capigruppo.",
  },
  annuncio_finalisti: {
    ...TESTI_ANNUNCIO,
    icona: "fa-trophy",
    descrizione: `Giovedì 10 dicembre alle 8:35, quando i ragazzi sono tutti dentro, a ogni componente confermato delle squadre finaliste: siete tra i ${FINALISTI} finalisti, il capogruppo è già nell'area riservata, chi è in platea resta al suo posto, e tutti scrivono subito un messaggio WhatsApp al numero della Fondazione per farsi rintracciare; il podio si annuncia alla fine della giornata. Parte da sola, e solo se i finalisti designati nella console dei licei sono esattamente ${FINALISTI}. Prima delle 8:30 non si può inviare, neanche a mano.`,
    invia: "Invia ora a",
    ognuno: (n) =>
      `${n === 1 ? "Riceve" : "Ognuno riceve"} la propria email, con il nome della sua squadra. Subito dopo si può inviare quella alle altre squadre.`,
    anteprima: () =>
      "Un esempio con dati finti (Squadra di esempio): il capogruppo riceve la versione che gli dice che è già nell'area riservata, gli altri quella che lo dice di lui. Nessuna dice la posizione in classifica.",
    dopoErrori:
      "Le email non partite sono nei log di Vercel, con il riferimento «iscrizione» di ogni studente: a loro lo dice di persona il capogruppo o lo staff.",
    quellaMattina: "a ogni componente delle squadre finaliste",
    giroUnico: {
      prima: `Se alle 8:37 qui non risulta inviata (premi «Aggiorna»), inviala tu con il pulsante, che si attiva alle 8:30. ${NON_DUE_VOLTE}`,
      dopo: `Il giro automatico delle 8:35 è passato: inviala tu con il pulsante. ${NON_DUE_VOLTE}`,
    },
  },
  annuncio_non_finalisti: {
    ...TESTI_ANNUNCIO,
    icona: "fa-hand-holding-heart",
    descrizione: `Giovedì 10 dicembre, subito dopo l'email ai finalisti, a ogni componente confermato delle altre squadre: il grazie per il lavoro fatto e l'invito a restare per la giornata. Parte da sola dopo quella ai finalisti, mai prima, e solo se i finalisti designati sono esattamente ${FINALISTI}.`,
    invia: "Invia ora a",
    ognuno: (n) => `${n === 1 ? "Riceve" : "Ognuno riceve"} la propria email, con il nome della sua squadra.`,
    anteprima: () => "Un esempio con dati finti (Maria, Squadra di esempio): ognuno riceve il proprio nome e quello della sua squadra.",
    dopoErrori:
      "Le email non partite sono nei log di Vercel, con il riferimento «iscrizione» di ogni studente.",
    quellaMattina: "a ogni componente delle altre squadre, subito dopo quella ai finalisti",
    giroUnico: {
      prima: `Se alle 8:37 qui non risulta inviata (premi «Aggiorna»), inviala tu con il pulsante, che si attiva appena risulta partita quella ai finalisti. ${NON_DUE_VOLTE}`,
      dopo: `Il giro automatico delle 8:35 è passato: inviala tu con il pulsante, che si attiva appena risulta partita quella ai finalisti. ${NON_DUE_VOLTE}`,
    },
  },
  biglietto_aggiornato: {
    ...TESTI_ISCRITTI,
    icona: "fa-ticket",
    descrizione:
      "Il biglietto di nuovo a ogni iscritto, con il QR che ora si vede anche in Gmail e, per ogni giornata, la data, il luogo e lo stato del posto. Il codice non cambia. Chi ha una giornata sola e può ancora aggiungere l'altra trova l'invito a farlo, con un pulsante.",
    invia: "Invia a",
  },
  promemoria: {
    ...TESTI_ISCRITTI,
    icona: "fa-bell",
    descrizione:
      "Pochi giorni prima dell'evento: dove e quando, con il biglietto da mostrare all'ingresso e il link per liberare il posto se non si può più venire. Chi è solo in lista d'attesa riceve una versione che glielo ricorda.",
    invia: "Invia ora a",
  },
  promemoria_classi: {
    icona: "fa-school",
    descrizione:
      "Pochi giorni prima dell'evento, al docente di ogni classe prenotata per una giornata che deve ancora iniziare: dove e quando, il QR della classe da mostrare all'ingresso, il settore se è assegnato e il link per cambiare i numeri. Una email per classe. Le classi solo in lista d'attesa ricevono una versione che glielo ricorda.",
    invia: "Invia ora ai docenti di",
    chi: classi,
    riceverebbero: (n) => (n === 1 ? "classe: il suo docente la riceverebbe adesso" : "classi: i loro docenti la riceverebbero adesso"),
    ognuno: (n) =>
      n === 1
        ? "Il docente riceve la prenotazione della classe con il QR."
        : "Ogni docente riceve la prenotazione della propria classe con il QR, una email per classe.",
    anteprima: (_codice, codiceClasse) =>
      `Un esempio con dati finti (la 4B del Liceo di esempio, codice ${codiceClasse}): ogni docente riceve la propria classe, le proprie giornate, il settore se c'è e il proprio QR.`,
    altroModo: "il telefono del docente è nella scheda Classi",
    dopoErrori:
      "Le email non partite sono nei log di Vercel, con il riferimento «prenotazione» di ogni classe: ai docenti di quelle classi puoi rimandare l'email dalla scheda Classi, con «Reinvia l'email».",
    quellaMattina: "ai docenti delle classi prenotate quella mattina",
  },
  invito_scuole: {
    icona: "fa-envelope-open-text",
    descrizione:
      "Una volta sola, al referente di ogni scuola del percorso dei licei con l'adesione confermata o attiva che non ha ancora prenotato una classe: il programma, come funziona la prenotazione per classe e il link al modulo con il nome della scuola già scritto, da inoltrare ai colleghi. Una email per scuola: chi è referente di due scuole riceve due inviti, ognuno con il suo link. Una scuola ha già prenotato se una classe è arrivata dal suo link, se una prenotazione ha lo stesso nome della scuola, o se ha prenotato il referente e segue solo quella scuola.",
    invia: "Invia a",
    chi: scuole,
    riceverebbero: (n) => (n === 1 ? "scuola: il referente la riceverebbe adesso" : "scuole: i referenti la riceverebbero adesso"),
    ognuno: (n) =>
      n === 1
        ? "Il referente riceve l'invito con il link che riempie il nome della scuola."
        : "Per ogni scuola il referente riceve un invito, con il link che riempie il nome di quella scuola: chi segue più scuole ne riceve uno per ciascuna.",
    anteprima: () =>
      "Un esempio con dati finti (Maria, Liceo di esempio): ogni scuola ha il proprio invito, con il suo nome e il suo link, che riempie il modulo con la scuola. Chi è referente di più scuole riceve un invito per ciascuna, con il nome della scuola anche nell'oggetto. Il link dell'esempio non riempie niente.",
    altroModo: "i contatti del referente sono nella console del percorso dei licei",
    dopoErrori:
      "Le email non partite sono nei log di Vercel, con il riferimento «adesione» di ogni scuola. Da qui l'invito non si può rimandare: i contatti dei referenti sono nella console del percorso dei licei, scheda Adesioni e iscrizioni, e puoi scrivere loro a mano con il link www.bioergotech.org/eventi/vivere-piu-a-lungo/classi?⁠scuola= seguito dal codice LIC della scuola (per esempio …/classi?⁠scuola=LIC-AB12CD34), che riempie il modulo.",
  },
};

/* ── Stile proprio della scheda (il resto è in PannelloStile) ─────────── */

const STILE = `
.evc-testa { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 12px; }
.evc-aggiornato { font-size: 12.5px; color: var(--text-mid); }
.evc-campagna { display: grid; gap: 16px; grid-template-columns: minmax(0, 1fr); }
.evc-campagna-testa { display: flex; gap: 14px; align-items: flex-start; }
.evc-icona { width: 48px; height: 48px; border-radius: 14px; font-size: 19px; }
.evc-icona i { color: var(--eva-teal-ink); }
.evc-titoli { flex: 1; min-width: 0; }
.evc-titoli-riga { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 10px; }
.evc-titoli-riga h3:focus:not(:focus-visible) { outline: none; }
.evc-descrizione { font-size: 14px; color: var(--text-mid); line-height: 1.6; margin: 6px 0 0; }
@media (max-width: 520px) {
  .evc-campagna-testa { gap: 12px; }
  .evc-icona { width: 40px; height: 40px; border-radius: 12px; font-size: 16px; }
}

.evc-stats > :first-child { grid-column: 1 / -1; }
@media (min-width: 640px) {
  .evc-stats { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .evc-stats > :first-child { grid-column: auto; }
}

.evc-elenco { margin: 8px 0 0; padding-left: 18px; list-style: disc; font-size: 13.5px; line-height: 1.6; overflow-wrap: anywhere; }
.evc-elenco li + li { margin-top: 2px; }
.evc-avviso-azione { margin-top: 10px; }
.evc-avviso-azione .eva-btn { background: #fff; }
.evc-dettagli summary { cursor: pointer; font-weight: 600; min-height: 44px; display: inline-flex; align-items: center; }

.evc-comandi { display: grid; gap: 8px; }
.evc-comandi .eva-azioni { align-items: center; }
@media (max-width: 520px) {
  .evc-comandi .eva-azioni > .eva-btn { flex: 1 1 100%; }
}

.evc-anteprima { display: grid; gap: 14px; border-top: 1px solid var(--eva-linea); padding-top: 16px; }
.evc-anteprima-barra { display: flex; flex-wrap: wrap; gap: 12px 24px; align-items: flex-end; justify-content: space-between; }
.evc-scelta { border: 0; padding: 0; margin: 0; min-width: 0; }
.evc-scelta legend { font-size: 12.5px; font-weight: 600; color: var(--text-mid); margin-bottom: 6px; padding: 0; }
.evc-segmenti { display: flex; flex-wrap: wrap; gap: 6px; }
.evc-seg { position: relative; display: inline-flex; }
.evc-seg input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; pointer-events: none; }
.evc-seg span {
  display: inline-flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 14px;
  border-radius: 999px; border: 1.5px solid var(--border-color); background: #fff;
  color: var(--text-mid); font-size: 13.5px; font-weight: 600; cursor: pointer; white-space: nowrap;
  transition: border-color .15s ease, background .15s ease, color .15s ease;
}
.evc-seg span:hover { border-color: var(--primary); color: var(--text-dark); }
.evc-seg input:checked + span { background: var(--primary-light); border-color: var(--primary); color: var(--eva-teal-ink); }
.evc-seg input:focus-visible + span { outline: 3px solid var(--primary); outline-offset: 2px; }
.evc-oggetto {
  margin: 0; font-size: 14.5px; font-weight: 600; color: var(--text-dark); line-height: 1.45;
  background: var(--bg-light); border-radius: 10px; padding: 10px 14px; overflow-wrap: anywhere;
}
.evc-oggetto span {
  display: block; font-size: 11.5px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase;
  color: var(--text-mid); margin-bottom: 2px;
}
.evc-cornice { background: var(--bg-light); border: 1px solid var(--border-color); border-radius: 14px; padding: 12px; }
.evc-cornice iframe {
  display: block; width: 100%; margin: 0 auto; border: 0; border-radius: 8px; background: #fff;
}
.evc-cornice[data-vista="telefono"] iframe { max-width: 390px; box-shadow: 0 0 0 1px var(--border-color); }
@media (max-width: 639px) {
  .evc-vista { display: none; }
  .evc-cornice { padding: 6px; }
}
`;

/* ── Una campagna ─────────────────────────────────────────────────────── */

type Messaggio = { tipo: "ok" | "errore" | "attenzione"; testo: string };
type RispostaPost = {
  ok?: boolean;
  error?: string;
  email?: string;
  esempio?: string;
  inviato_at?: string | null;
  esito?: EsitoCampagna;
};

/** Nell'anteprima i link si aprono in una nuova scheda, non dentro la cornice. */
const conLinkEsterni = (html: string) => html.replace("<head>", '<head><base target="_blank">');

function PillStato({ c }: { c: VistaCampagna }) {
  if (c.inviato_at) {
    return c.esito?.completato ? (
      <span className="eva-pill eva-pill-ok">
        <i className="fas fa-check" aria-hidden="true" />{" "}
        Inviata
      </span>
    ) : (
      <span className="eva-pill eva-pill-attesa">
        <i className="fas fa-hourglass-half" aria-hidden="true" />{" "}
        Invio da verificare
      </span>
    );
  }
  if (c.tipoBlocco === "evento_concluso") return <span className="eva-pill eva-pill-neutro">Non più necessaria</span>;
  if (inAttesa(c) && !c.programmata) {
    return (
      <span className="eva-pill eva-pill-attesa">
        <i className="fas fa-hourglass-start" aria-hidden="true" />{" "}
        In attesa
      </span>
    );
  }
  if (c.bloccata && !inAttesa(c)) {
    return (
      <span className="eva-pill eva-pill-errore">
        <i className="fas fa-lock" aria-hidden="true" />{" "}
        Bloccata
      </span>
    );
  }
  if (c.programmata) {
    return (
      <span className="eva-pill eva-pill-teal">
        <i className="fas fa-calendar-check" aria-hidden="true" />{" "}
        Programmata
      </span>
    );
  }
  return <span className="eva-pill eva-pill-neutro">Non ancora inviata</span>;
}

/** Chi non riceverà l'email: indirizzi scritti male, iscrizioni senza giornate, squadre senza nessuno confermato. */
function NonInviabili({ c }: { c: VistaCampagna }) {
  const testi = TESTI[c.id];
  const senza = c.senzaGiornata;
  const vuote = c.squadreSenzaDestinatario;
  const indirizzi = c.nonInviabiliTotale - senza - vuote;
  const parti: string[] = [];
  if (indirizzi > 0) {
    parti.push(indirizzi === 1 ? "1 indirizzo è scritto male" : `${numero(indirizzi)} indirizzi sono scritti male`);
  }
  if (senza > 0) {
    parti.push(senza === 1 ? "1 iscrizione non ha nessuna giornata" : `${numero(senza)} iscrizioni non hanno nessuna giornata`);
  }
  // Ai capigruppo manca il capogruppo confermato; alle altre email, chiunque.
  const soloCapo = c.id === "capigruppo_ingresso";
  if (vuote > 0) {
    parti.push(
      soloCapo
        ? vuote === 1
          ? "1 squadra non ha un capogruppo confermato"
          : `${numero(vuote)} squadre non hanno un capogruppo confermato`
        : vuote === 1
          ? "1 squadra non ha nessun componente confermato"
          : `${numero(vuote)} squadre non hanno nessun componente confermato`,
    );
  }
  const titolo = `${parti.join(" e ")}: ${
    vuote > 0 && indirizzi === 0 && senza === 0
      ? vuote === 1
        ? "questa squadra non riceverà"
        : "queste squadre non riceveranno"
      : c.nonInviabiliTotale === 1
        ? "questa persona non riceverà"
        : "queste persone non riceveranno"
  } l'email.`;
  return (
    <div className="eva-avviso eva-avviso-attenzione">
      <i className={`fas ${indirizzi > 0 ? "fa-at" : "fa-user-slash"}`} aria-hidden="true" />
      <div style={{ minWidth: 0 }}>
        <strong>{titolo}</strong>{" "}
        {indirizzi > 0 && (
          <>
            {`${indirizzi === 1 ? "L'indirizzo sbagliato conta" : "Gli indirizzi sbagliati contano"} fra le email non partite. Conviene avvisare chi ha l'indirizzo sbagliato in un altro modo: ${testi.altroModo}.`}{" "}
          </>
        )}
        {vuote > 0 && (
          <>
            {`Il docente referente non ha confermato ${soloCapo ? "il capogruppo" : "nessun componente"} ${
              vuote === 1 ? "di quella squadra" : "di quelle squadre"
            } nella console del percorso dei licei, quindi non c'è nessuno a cui scrivere: non conta fra le email non partite. Se è un errore, si conferma dalla console, poi qui si preme «Aggiorna».`}{" "}
          </>
        )}
        {senza > 0 && (
          <>
            Un&apos;iscrizione senza giornate non ha un posto, all&apos;ingresso non risulta e non conta fra le email
            non partite: controllala nella scheda Iscritti, poi elimina l&apos;iscrizione oppure aggiungi la giornata
            giusta dal biglietto della persona.
          </>
        )}
        <details className="evc-dettagli">
          <summary>Vedi chi</summary>
          <ul className="evc-elenco">
            {c.nonInviabili.map((x) => (
              <li key={x.rif}>
                <strong>{x.nome || "Senza nome"}</strong>
                {x.email ? `, ${x.email}` : ""}: {x.motivo}.
              </li>
            ))}
            {c.nonInviabiliTotale > c.nonInviabili.length && (
              <li>e altri {numero(c.nonInviabiliTotale - c.nonInviabili.length)}.</li>
            )}
          </ul>
        </details>
        {senza > 0 && (
          <div className="evc-avviso-azione">
            <a className="eva-btn" href={`${PERCORSO_PANNELLO}?tab=iscritti&stato=senza`}>
              <i className="fas fa-list" aria-hidden="true" />{" "}
              Vedi le iscrizioni senza giornata
            </a>
          </div>
        )}
      </div>
    </div>
  );
}

function SchedaCampagna({
  c,
  emailProva,
  codiceEsempio,
  codiceClasseEsempio,
  onAggiorna,
}: {
  c: VistaCampagna;
  emailProva: string | null;
  codiceEsempio: string;
  codiceClasseEsempio: string;
  onAggiorna: () => Promise<void>;
}) {
  const id = useId();
  const testi = TESTI[c.id];
  const [esempio, setEsempio] = useState(c.esempi[0]?.id ?? "");
  const [anteprima, setAnteprima] = useState(false);
  const [vista, setVista] = useState<"computer" | "telefono">("computer");
  const [altezza, setAltezza] = useState(900);
  const [conferma, setConferma] = useState(false);
  const [inCorso, setInCorso] = useState<"prova" | "invia" | null>(null);
  const [messaggio, setMessaggio] = useState<Messaggio | null>(null);
  const bottoneInvia = useRef<HTMLButtonElement>(null);
  const riquadroConferma = useRef<HTMLDivElement>(null);
  const titolo = useRef<HTMLHeadingElement>(null);

  const corrente = c.esempi.find((e) => e.id === esempio) ?? c.esempi[0];
  const inviata = Boolean(c.inviato_at);
  const completa = Boolean(c.esito?.completato);
  const n = c.destinatari;
  const puoInviare = !inviata && !c.bloccata && n > 0;

  useEffect(() => {
    if (conferma) riquadroConferma.current?.focus();
  }, [conferma]);

  const chiudiConferma = () => {
    setConferma(false);
    bottoneInvia.current?.focus();
  };

  const prova = async () => {
    setInCorso("prova");
    setMessaggio(null);
    const r = await inviaJson<RispostaPost>("/api/eventi/admin/comunicazioni", {
      campagna: c.id,
      azione: "prova",
      esempio,
    });
    setInCorso(null);
    if (r.ok) {
      setMessaggio({
        tipo: "ok",
        testo: `Prova inviata a ${r.dati?.email ?? emailProva ?? "te"} (esempio: ${(r.dati?.esempio ?? corrente?.etichetta ?? "").toLowerCase()}). Arriva in un minuto circa; se non la vedi, guarda nello spam.`,
      });
    } else {
      setMessaggio({ tipo: "errore", testo: messaggioErrore(r.status, r.dati) });
    }
  };

  const invia = async () => {
    setConferma(false);
    setInCorso("invia");
    setMessaggio(null);
    const r = await inviaJson<RispostaPost>("/api/eventi/admin/comunicazioni", { campagna: c.id, azione: "invia" });
    setInCorso(null);
    if (r.ok && r.dati?.esito) {
      const e = r.dati.esito;
      setMessaggio({
        tipo: e.errori > 0 ? "attenzione" : "ok",
        testo: `Inviata: ${descriviEsito(e)}.${e.errori > 0 ? " I dettagli delle email non partite sono nei log di Vercel." : ""}`,
      });
    } else if (r.status === 0 || (r.status >= 500 && !r.dati?.error)) {
      // La risposta non è arrivata (rete, tempo scaduto), ma l'invio può
      // essere partito lo stesso: non si dice "non inviata" senza saperlo.
      setMessaggio({
        tipo: "attenzione",
        testo:
          "La risposta del server non è arrivata: l'invio potrebbe essere partito comunque. Aggiorna fra qualche minuto per vedere lo stato, prima di riprovare.",
      });
    } else {
      setMessaggio({ tipo: "errore", testo: messaggioErrore(r.status, r.dati) });
    }
    await onAggiorna();
    // Il riquadro di conferma non c'è più: il fuoco torna in cima alla scheda.
    titolo.current?.focus();
  };

  const tastiConferma = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      chiudiConferma();
    }
  };

  const idTitolo = `${id}-titolo`;
  const idBlocco = `${id}-blocco`;
  const idAnteprima = `${id}-anteprima`;
  const idDomanda = `${id}-domanda`;
  const idNotaProva = `${id}-nota-prova`;

  const etichettaInvia = `${testi.invia} ${testi.chi(n)}`;
  const automatico = c.automatico;
  /** Un blocco vero, non un'attesa e non la fine dell'evento: va risolto. */
  const bloccataDavvero = Boolean(c.bloccata) && c.tipoBlocco !== "evento_concluso" && !inAttesa(c);

  return (
    <article className="eva-box evc-campagna" aria-labelledby={idTitolo}>
      <div className="evc-campagna-testa">
        <span className="icon-circle icon-circle-primary evc-icona" aria-hidden="true">
          <i className={`fas ${testi.icona}`} />
        </span>
        <div className="evc-titoli">
          <div className="evc-titoli-riga">
            <h3 id={idTitolo} ref={titolo} tabIndex={-1} className="eva-h2">
              {c.nome}
            </h3>
            <PillStato c={c} />
          </div>
          <p className="evc-descrizione">{testi.descrizione}</p>
        </div>
      </div>

      {/* Lo stato: inviata, bloccata, programmata. */}
      {inviata &&
        (completa && c.esito ? (
          <div className="eva-avviso eva-avviso-ok">
            <i className="fas fa-circle-check" aria-hidden="true" />
            <div>
              <strong>Inviata {quando(c.inviato_at)}.</strong> {descriviEsito(c.esito)}.{" "}
              {c.esito.errori > 0 && testi.dopoErrori}
            </div>
          </div>
        ) : (
          <div className="eva-avviso eva-avviso-attenzione">
            <i className="fas fa-hourglass-half" aria-hidden="true" />
            <div>
              <strong>Invio avviato {quando(c.inviato_at)}.</strong>{" "}
              {c.esito ? `Finora: ${descriviEsito(c.esito)}.` : "L'esito non è ancora registrato."}{" "}Se l&apos;invio
              è in corso, aggiorna fra qualche minuto. Se resta così, si è interrotto: controlla i log di Vercel prima
              di fare altro. Non si può rimandare a tutti.
            </div>
          </div>
        ))}

      {!inviata && c.bloccata && (
        <div
          id={idBlocco}
          className={`eva-avviso ${
            c.tipoBlocco === "evento_concluso" || inAttesa(c) ? "eva-avviso-info" : "eva-avviso-errore"
          }`}
        >
          <i
            className={`fas ${
              c.tipoBlocco === "evento_concluso" ? "fa-flag-checkered" : inAttesa(c) ? "fa-hourglass-start" : "fa-lock"
            }`}
            aria-hidden="true"
          />
          <div>
            {c.tipoBlocco !== "evento_concluso" && <strong>Per ora non si può inviare. </strong>}
            {c.bloccata}
          </div>
        </div>
      )}

      {/* Le squadre finaliste, da controllare prima che parta. */}
      {!inviata && c.elenco && c.tipoBlocco !== "evento_concluso" && c.tipoBlocco !== "lettura" && (
        <div className="eva-avviso eva-avviso-info">
          <i className="fas fa-list-check" aria-hidden="true" />
          <div style={{ minWidth: 0 }}>
            <strong>{c.elenco.titolo}</strong>
            {c.elenco.voci.length > 0 ? (
              <ol className="evc-elenco" style={{ listStyle: "decimal" }}>
                {c.elenco.voci.map((v, i) => (
                  <li key={`${i}-${v}`}>{v}</li>
                ))}
              </ol>
            ) : (
              <> Per ora nessuna.</>
            )}
          </div>
        </div>
      )}

      {!inviata && automatico && automatico.fase === "prima" && (
        <div className="eva-avviso eva-avviso-info">
          <i className="fas fa-calendar-check" aria-hidden="true" />
          <div>
            <strong>
              Programmata per {automatico.etichetta}, verso le {automatico.ora}.
            </strong>{" "}
            {bloccataDavvero ? (
              <>Ma finché c&apos;è il blocco qui sopra non parte, neanche da sola: va risolto prima.</>
            ) : (
              <>
                Parte da sola, {testi.quellaMattina ?? "a chi è iscritto quella mattina"}.{" "}
                {testi.giroUnico?.prima ?? "Se la invii prima a mano, quel giorno non riparte."}
              </>
            )}
          </div>
        </div>
      )}
      {!inviata && automatico && automatico.fase === "in_corso" && (
        <div className="eva-avviso eva-avviso-attenzione">
          <i className="fas fa-clock" aria-hidden="true" />
          <div>
            <strong>Non risulta ancora inviata.</strong>{" "}
            {testi.giroUnico ? (
              bloccataDavvero ? (
                <>Va risolto il blocco qui sopra, poi inviala tu con il pulsante: il giro automatico è già passato.</>
              ) : (
                testi.giroUnico.dopo
              )
            ) : (
              <>
                Il sistema prova a mandarla ogni mattina alle {automatico.ora} fino al 10 dicembre. Se il pulsante è
                attivo, puoi inviarla ora.
              </>
            )}
          </div>
        </div>
      )}

      {/* Chi la riceve. */}
      {!inviata && c.tipoBlocco !== "evento_concluso" && c.tipoBlocco !== "lettura" && (
        <div className="eva-stats evc-stats">
          <div className="eva-stat">
            <div className="eva-stat-n">{numero(n)}</div>
            <div className="eva-stat-l">
              <span className="eva-dot" style={{ background: "var(--primary)" }} aria-hidden="true" />
              {testi.riceverebbero(n)}
            </div>
          </div>
          {c.statistiche.map((x) => (
            <div key={x.etichetta} className="eva-stat">
              <div className="eva-stat-n">{numero(x.valore)}</div>
              <div className="eva-stat-l">{x.etichetta}</div>
            </div>
          ))}
        </div>
      )}

      {!inviata && c.nonInviabiliTotale > 0 && c.tipoBlocco !== "evento_concluso" && (
        <NonInviabili c={c} />
      )}

      {/* I comandi. */}
      <div className="evc-comandi">
        <div className="eva-azioni">
          {!inviata && c.tipoBlocco !== "evento_concluso" && (
            <button
              ref={bottoneInvia}
              type="button"
              className="eva-btn eva-btn-primario"
              disabled={!puoInviare || inCorso !== null}
              aria-describedby={c.bloccata ? idBlocco : undefined}
              onClick={() => {
                setMessaggio(null);
                setConferma(true);
              }}
            >
              <i className="fas fa-paper-plane" aria-hidden="true" />
              {etichettaInvia}
            </button>
          )}
          <button
            type="button"
            className="eva-btn"
            disabled={inCorso !== null || !emailProva}
            aria-describedby={idNotaProva}
            onClick={prova}
          >
            <i
              className={`fas ${inCorso === "prova" ? "fa-circle-notch fa-spin" : "fa-envelope-open-text"}`}
              aria-hidden="true"
            />
            {inCorso === "prova" ? "Invio della prova…" : "Mandami una prova"}
          </button>
          <button
            type="button"
            className="eva-btn-link"
            aria-expanded={anteprima}
            aria-controls={idAnteprima}
            onClick={() => setAnteprima((v) => !v)}
          >
            <i className={`fas ${anteprima ? "fa-eye-slash" : "fa-eye"}`} aria-hidden="true" />
            {anteprima ? "Nascondi l'anteprima" : "Mostra l'anteprima"}
          </button>
        </div>
        <p id={idNotaProva} className="eva-nota" style={{ margin: 0 }}>
          {emailProva ? (
            <>
              La prova arriva a <strong>{emailProva}</strong>{" "}con l&apos;esempio scelto nell&apos;anteprima e un codice
              finto. Non conta come invio.
            </>
          ) : (
            "Il tuo account non ha un indirizzo email: la prova non ha dove arrivare."
          )}
        </p>
      </div>

      {conferma && (
        <div
          ref={riquadroConferma}
          className="eva-chiedi eva-chiedi-normale"
          role="group"
          aria-labelledby={idDomanda}
          tabIndex={-1}
          onKeyDown={tastiConferma}
          style={{ marginTop: 0 }}
        >
          <p id={idDomanda}>
            <strong>
              Inviare «{c.nome}» a {testi.chi(n)}?
            </strong>{" "}
            {testi.ognuno(n, c)}{" "}
            <strong>Si può inviare una volta sola</strong>: dopo, non si potrà rimandare a tutti.{" "}
            {automatico?.fase === "prima" &&
              `${automatico.etichetta.charAt(0).toUpperCase()}${automatico.etichetta.slice(1)} non ripartirà da sola.`}
          </p>
          <div className="eva-azioni">
            <button type="button" className="eva-btn eva-btn-primario" onClick={invia}>
              <i className="fas fa-paper-plane" aria-hidden="true" />{" "}
              Sì, invia a {testi.chi(n)}
            </button>
            <button type="button" className="eva-btn" onClick={chiudiConferma}>
              Annulla
            </button>
          </div>
        </div>
      )}

      {/* Lo stato delle azioni, letto anche dagli screen reader. */}
      <div aria-live="polite" aria-atomic="true">
        {inCorso === "invia" && (
          <p className="eva-esito" style={{ margin: 0, color: "var(--text-dark)" }}>
            <i className="fas fa-circle-notch fa-spin" aria-hidden="true" style={{ color: "var(--eva-teal-ink)" }} />
            <span>
              Invio in corso a {testi.chi(n)}. Può richiedere qualche minuto: tieni aperta questa pagina.
            </span>
          </p>
        )}
        {messaggio && (
          <p className={`eva-esito eva-esito-${messaggio.tipo}`} style={{ margin: 0 }}>
            <i
              className={`fas ${
                messaggio.tipo === "ok"
                  ? "fa-circle-check"
                  : messaggio.tipo === "errore"
                    ? "fa-circle-exclamation"
                    : "fa-triangle-exclamation"
              }`}
              aria-hidden="true"
            />
            <span>{messaggio.testo}</span>
          </p>
        )}
      </div>

      {/* L'anteprima: l'email vera, con una persona di esempio. */}
      <div id={idAnteprima} hidden={!anteprima}>
        {anteprima && corrente && (
          <div className="evc-anteprima">
            <div className="evc-anteprima-barra">
              <fieldset className="evc-scelta">
                <legend>Esempio</legend>
                <div className="evc-segmenti">
                  {c.esempi.map((e) => (
                    <label key={e.id} className="evc-seg">
                      <input
                        type="radio"
                        name={`${id}-esempio`}
                        value={e.id}
                        checked={e.id === corrente.id}
                        onChange={() => setEsempio(e.id)}
                      />
                      <span>{e.etichetta}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset className="evc-scelta evc-vista">
                <legend>Vista</legend>
                <div className="evc-segmenti">
                  {(
                    [
                      ["computer", "Computer", "fa-desktop"],
                      ["telefono", "Telefono", "fa-mobile-screen"],
                    ] as const
                  ).map(([valore, etichetta, icona]) => (
                    <label key={valore} className="evc-seg">
                      <input
                        type="radio"
                        name={`${id}-vista`}
                        value={valore}
                        checked={vista === valore}
                        onChange={() => setVista(valore)}
                      />
                      <span>
                        <i className={`fas ${icona}`} aria-hidden="true" />
                        {etichetta}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <p className="evc-oggetto">
              <span>Oggetto</span>
              {corrente.subject}
            </p>

            <div className="evc-cornice" data-vista={vista}>
              <iframe
                // Ricaricata a ogni cambio, così l'altezza si rimisura.
                key={`${corrente.id}-${vista}`}
                title={`Anteprima dell'email «${c.nome}», esempio: ${corrente.etichetta.toLowerCase()}`}
                srcDoc={conLinkEsterni(corrente.html)}
                // Niente script; lo stesso origine serve solo a misurare l'altezza.
                sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
                style={{ height: altezza }}
                onLoad={(e) => {
                  const corpo = e.currentTarget.contentDocument?.body;
                  if (corpo) setAltezza(Math.min(Math.max(corpo.scrollHeight + 4, 320), 4000));
                }}
              />
            </div>
            <p className="eva-nota" style={{ margin: 0 }}>
              {testi.anteprima(codiceEsempio, codiceClasseEsempio)}
            </p>
          </div>
        )}
      </div>
    </article>
  );
}

/* ── La scheda ────────────────────────────────────────────────────────── */

function Scheletro() {
  return (
    <div className="eva-griglia" aria-hidden="true">
      <div className="eva-scheletro" style={{ height: 330 }} />
      <div className="eva-scheletro" style={{ height: 330 }} />
    </div>
  );
}

export function Comunicazioni() {
  const [dati, setDati] = useState<RispostaComunicazioni | null>(null);
  const [errore, setErrore] = useState<string | null>(null);
  const [caricando, setCaricando] = useState(true);

  const carica = useCallback(async () => {
    setCaricando(true);
    const r = await leggiJson<RispostaComunicazioni>("/api/eventi/admin/comunicazioni");
    if (r.ok && r.dati && Array.isArray(r.dati.campagne)) {
      setDati(r.dati);
      setErrore(null);
    } else {
      setErrore(messaggioErrore(r.status, r.dati));
    }
    setCaricando(false);
  }, []);

  useEffect(() => {
    void carica();
  }, [carica]);

  return (
    <div className="eva-griglia" aria-busy={caricando}>
      <style>{STILE}</style>

      <div className="evc-testa">
        <div style={{ maxWidth: 680 }}>
          <h2 className="eva-h2">Email alle squadre, agli iscritti e alle scuole</h2>
          <p className="eva-sub">
            Ogni comunicazione si invia una volta sola. Prima di inviare guarda l&apos;anteprima e manda una prova a
            te.
          </p>
        </div>
        <div className="eva-azioni" style={{ alignItems: "center" }}>
          {dati && <span className="evc-aggiornato">Aggiornato alle {ora(dati.generato_at)}</span>}
          <button type="button" className="eva-btn" onClick={() => void carica()} disabled={caricando}>
            <i className={`fas fa-rotate${caricando ? " fa-spin" : ""}`} aria-hidden="true" />{" "}
            Aggiorna
          </button>
        </div>
      </div>

      {errore && (
        <div className="eva-avviso eva-avviso-errore" role="alert">
          <i className="fas fa-triangle-exclamation" aria-hidden="true" />
          <div>
            {dati ? (
              <>
                <strong>Aggiornamento non riuscito.</strong> {errore} Quello che vedi risale alle{" "}
                {ora(dati.generato_at)}.
              </>
            ) : (
              <>
                <strong>Non riesco a caricare le comunicazioni.</strong> {errore}
              </>
            )}
          </div>
        </div>
      )}

      {!dati && caricando && <Scheletro />}

      {dati?.campagne.map((c) => (
        <SchedaCampagna
          key={c.id}
          c={c}
          emailProva={dati.emailProva}
          codiceEsempio={dati.codiceEsempio}
          codiceClasseEsempio={dati.codiceClasseEsempio ?? ""}
          onAggiorna={carica}
        />
      ))}
    </div>
  );
}
