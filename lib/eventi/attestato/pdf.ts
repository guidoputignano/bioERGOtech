/**
 * Il PDF dell'attestato di partecipazione dei licei, A4 orizzontale: quello
 * degli studenti e, con lo stesso modello, quello dei docenti.
 *
 * Riproduce il modello approvato dalla Fondazione il 26 novembre 2026:
 * cornice teal, loghi di bioERGOtech e SafesPro, il nome in grande, le 80
 * ore, una doppia elica chiara nel margine destro, le due firme. Tutte le
 * misure sono in millimetri.
 *
 * Solo server: font e loghi arrivano da `./asset` (base64), mai da
 * `public/`. Le firme scansionate non sono nel repository: chi chiama le
 * passa in `firme`, lette da un archivio privato. Il PDF si genera a ogni
 * richiesta e non si conserva.
 */

import { GState, jsPDF } from "jspdf";
import {
  LOGO_BIOERGOTECH_PNG,
  LOGO_SAFESPRO_PNG,
  POPPINS_400_TTF,
  POPPINS_500_TTF,
  POPPINS_600_TTF,
} from "./asset";
import { LUOGO_DATA_ATTESTATO, ORE_ATTESTATO } from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/regole";
import {
  NOTA_ATTESTATO_DOCENTE,
  RUOLO_ATTESTATO_DOCENTE,
  numeriAttestatoDocente,
  testoAttestatoDocente,
  type RuoloAttestatoDocente,
} from "@/app/eventi/vivere-piu-a-lungo/licei/attestato/docenti";

export type DatiAttestato = {
  /** Nome e cognome come li ha scritti lo studente. */
  nome: string;
  /** "Classe 4ª B" o la classe come scritta, gia pronta. */
  classe: string;
  /** "Liceo Scientifico «...», Taranto". */
  istituto: string;
  progetto: string;
  finalista: boolean;
  /**
   * Il progetto e stato valutato dalla Commissione. Falso per un progetto
   * consegnato dopo il termine del concorso: il testo non lo dice valutato.
   * Assente vale vero (anteprime e prove).
   */
  valutato?: boolean;
  /** Le lezioni del corso con riflessione (da 19 a 21). */
  lezioni: number;
  codice: string;
  /** Le firme scansionate (PNG, data URL). Senza, niente righe per firmare: la nota dice che e rilasciato in formato elettronico. */
  firme?: { putignano?: string | null; leone?: string | null };
};

/** Larghezza e altezza di un PNG, dall'intestazione IHDR. */
function dimensioniPng(dataUrl: string): [number, number] | null {
  const m = /^data:image\/png;base64,(.+)$/.exec(dataUrl);
  if (!m) return null;
  const b = Buffer.from(m[1].slice(0, 64), "base64");
  if (b.length < 24 || b.toString("ascii", 1, 4) !== "PNG") return null;
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

type RGB = [number, number, number];
const TEAL: RGB = [46, 196, 182];
const TEAL_SCURO: RGB = [26, 158, 146];
const TEAL_TESTO: RGB = [15, 127, 117];
const TEAL_FILO: RGB = [205, 239, 234];
const SCURO: RGB = [26, 35, 50];
const MEDIO: RGB = [74, 85, 104];
const CHIARO: RGB = [102, 118, 138];
const LINEA: RGB = [232, 237, 243];
const RIGA_FIRMA: RGB = [184, 194, 206];

const W = 297;
const H = 210;
const CX = W / 2;
/** Il testo sta fra 38 e 259 mm (cornice a 8, margine interno di 30). */
const SX = 38;
const DX = W - 38;
const PT = 25.4 / 72;

const F = "Poppins";

function nuovoDocumento(): jsPDF {
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
  doc.addFileToVFS("Poppins-400.ttf", POPPINS_400_TTF);
  doc.addFont("Poppins-400.ttf", F, "normal");
  doc.addFileToVFS("Poppins-500.ttf", POPPINS_500_TTF);
  doc.addFont("Poppins-500.ttf", F, "medium");
  doc.addFileToVFS("Poppins-600.ttf", POPPINS_600_TTF);
  doc.addFont("Poppins-600.ttf", F, "semibold");
  doc.setFont(F, "normal");
  // jsPDF non solleva errori se il font non si registra: ripiega in silenzio.
  if (doc.getFont().fontName !== F) throw new Error("Attestato: font Poppins non registrato.");
  return doc;
}

/** Il nome non si puo stampare con il carattere dell'attestato (per esempio un alfabeto non latino). */
export class ErroreStampaAttestato extends Error {}

/**
 * Toglie gli accenti ai soli caratteri che il font non ha (altrimenti
 * sparirebbero). Con `rigido`, se resta un carattere che non si stampa
 * (cirillico, greco, emoji) solleva: un nome mancante su un attestato e
 * peggio di nessun attestato. Senza, quei caratteri si tolgono.
 */
function sicuro(doc: jsPDF, s: string, rigido = false): string {
  const meta = (doc.getFont() as unknown as { metadata?: { characterToGlyph?: (c: number) => number } }).metadata;
  const haGlifo = (ch: string) => !meta?.characterToGlyph || (ch.length === 1 && meta.characterToGlyph(ch.charCodeAt(0)) > 0);
  const fuori: string[] = [];
  const t = [...s.normalize("NFC")]
    .map((ch) => {
      if (/\s/.test(ch) || haGlifo(ch)) return ch;
      const base = ch.normalize("NFD").replace(/\p{M}/gu, "");
      if (base && [...base].every(haGlifo)) return base;
      fuori.push(ch);
      return "";
    })
    .join("")
    .replace(/'/g, "’")
    .replace(/\s+/g, " ")
    .trim();
  if (rigido && (fuori.length > 0 || !t)) throw new ErroreStampaAttestato("Caratteri non stampabili nel nome.");
  return t;
}

function stile(doc: jsPDF, peso: "normal" | "medium" | "semibold", pt: number, colore: RGB) {
  doc.setFont(F, peso);
  doc.setFontSize(pt);
  doc.setTextColor(...colore);
}

/** Testo centrato con spaziatura fra le lettere (l'allineamento di jsPDF la sbaglia). */
function spaziato(doc: jsPDF, t: string, cx: number, y: number, spazio: number) {
  const w = doc.getTextWidth(t) + spazio * (t.length - 1);
  doc.text(t, cx - w / 2, y, { charSpace: spazio });
}

/** La dimensione con cui `t` entra in `max` mm, fra `da` e `min` punti. */
function adatta(doc: jsPDF, t: string, max: number, da: number, min: number): number {
  doc.setFontSize(da);
  const w = doc.getTextWidth(t);
  const pt = w > max ? Math.max(min, (da * max) / w) : da;
  doc.setFontSize(pt);
  return pt;
}

type Pezzo = { t: string; grassetto?: boolean };

/**
 * Un paragrafo centrato con parti in grassetto, a capo parola per parola.
 * Le parti senza spazio fra loro (il titolo e la virgola) restano unite.
 * Torna la y sotto l'ultima riga.
 */
function paragrafo(doc: jsPDF, pezzi: Pezzo[], o: { y: number; max: number; pt: number; interlinea: number }): number {
  type P = { t: string; g: boolean };
  const parole: P[][] = [];
  let corrente: P[] = [];
  for (const p of pezzi) {
    // Solo spazi veri: lo spazio unificatore (80\u00a0ore) tiene unite le parole.
    for (const parte of p.t.split(/([ \t\n]+)/)) {
      if (!parte) continue;
      if (/^[ \t\n]+$/.test(parte)) {
        if (corrente.length) parole.push(corrente);
        corrente = [];
        continue;
      }
      corrente.push({ t: parte, g: !!p.grassetto });
    }
  }
  if (corrente.length) parole.push(corrente);

  doc.setFontSize(o.pt);
  const larghezza = (ps: P[]) =>
    ps.reduce((s, p) => {
      doc.setFont(F, p.g ? "semibold" : "normal");
      return s + doc.getTextWidth(p.t);
    }, 0);
  doc.setFont(F, "normal");
  const spazio = doc.getTextWidth(" ");

  const righe: { parole: P[][]; w: number }[] = [];
  let riga: P[][] = [];
  let lw = 0;
  for (const parola of parole) {
    const pw = larghezza(parola);
    if (riga.length && lw + spazio + pw > o.max) {
      righe.push({ parole: riga, w: lw });
      riga = [parola];
      lw = pw;
    } else {
      lw += (riga.length ? spazio : 0) + pw;
      riga.push(parola);
    }
  }
  if (riga.length) righe.push({ parole: riga, w: lw });

  let y = o.y;
  for (const r of righe) {
    let x = CX - r.w / 2;
    r.parole.forEach((parola, i) => {
      if (i) x += spazio;
      for (const p of parola) {
        doc.setFont(F, p.g ? "semibold" : "normal");
        doc.setTextColor(...(p.g ? SCURO : MEDIO));
        doc.text(p.t, x, y);
        x += doc.getTextWidth(p.t);
      }
    });
    y += o.interlinea;
  }
  return y - o.interlinea;
}

/** La doppia elica nel margine destro, a meta fra testo e cornice. */
function elica(doc: jsPDF) {
  const x0 = W - 17 - 14;
  const y0 = 20;
  const alt = 170;
  const amp = 5.2;
  const passo = 34;
  const cx = x0 + 7;
  const punto = (y: number, fase: number): [number, number] => [cx + amp * Math.sin((2 * Math.PI * y) / passo + fase), y0 + y];

  const filo = (fase: number, opacita: number) => {
    doc.saveGraphicsState();
    doc.setGState(new GState({ "stroke-opacity": opacita }));
    doc.setDrawColor(...TEAL);
    doc.setLineWidth(0.42);
    doc.setLineCap("round");
    const [sx, sy] = punto(0, fase);
    const seg: number[][] = [];
    let [px, py] = [sx, sy];
    for (let y = 0.5; y <= alt + 1e-6; y += 0.5) {
      const [nx, ny] = punto(y, fase);
      seg.push([nx - px, ny - py]);
      [px, py] = [nx, ny];
    }
    doc.lines(seg, sx, sy, [1, 1], "S", false);
    doc.restoreGraphicsState();
  };
  filo(0, 0.45);
  filo(Math.PI, 0.34);

  doc.saveGraphicsState();
  doc.setGState(new GState({ "stroke-opacity": 0.32, opacity: 0.45 }));
  doc.setDrawColor(...TEAL);
  doc.setFillColor(...TEAL);
  doc.setLineWidth(0.28);
  for (let y = passo / 8; y < alt; y += passo / 8) {
    const [ax] = punto(y, 0);
    const [bx] = punto(y, Math.PI);
    if (Math.abs(ax - bx) <= 2.2) continue;
    doc.line(ax, y0 + y, bx, y0 + y);
    doc.circle(ax, y0 + y, 0.62, "F");
    doc.circle(bx, y0 + y, 0.62, "F");
  }
  doc.restoreGraphicsState();
}

function firma(doc: jsPDF, img: string | null | undefined, cx: number, yRiga: number) {
  if (!img) return;
  const px = dimensioniPng(img);
  if (!px || !px[0] || !px[1]) return;
  // Dentro uno spazio di 50 x 12 mm, appoggiata sulla riga.
  const r = px[0] / px[1];
  let h = 12;
  let w = h * r;
  if (w > 50) {
    w = 50;
    h = w / r;
  }
  doc.addImage(img, "PNG", cx - w / 2, yRiga - h + 1.5, w, h, undefined, "FAST");
}

/** Cornice, elica, loghi, occhiello e titolo: uguali per studenti e docenti. */
function intestazione(doc: jsPDF, nome: string, codice: string) {
  doc.setProperties({
    title: `Attestato di partecipazione . ${nome}`,
    subject: "Percorso «Biotecnologie e Intelligenza Artificiale»",
    author: "Fondazione bioERGOtech ETS",
    creator: "bioergotech.org",
    keywords: codice,
  });
  doc.setLanguage("it");

  // Cornice
  doc.setDrawColor(...TEAL);
  doc.setLineWidth(0.6);
  doc.roundedRect(8, 8, W - 16, H - 16, 3, 3, "S");
  doc.setDrawColor(...TEAL_FILO);
  doc.setLineWidth(0.25);
  doc.roundedRect(9.6, 9.6, W - 19.2, H - 19.2, 2, 2, "S");
  elica(doc);

  // Testata: i loghi alle misure del modello
  doc.addImage(LOGO_BIOERGOTECH_PNG, "PNG", SX, 21, 12 * (578 / 141), 12, undefined, "FAST");
  const wSafes = 6 * (377 / 70);
  doc.addImage(LOGO_SAFESPRO_PNG, "PNG", DX - wSafes, 24, wSafes, 6, undefined, "FAST");
  stile(doc, "medium", 7, CHIARO);
  const con = "IN COLLABORAZIONE CON";
  const spCon = 0.7 * PT;
  const wCon = doc.getTextWidth(con) + spCon * (con.length - 1);
  doc.text(con, DX - wSafes - 3 - wCon, 28.1, { charSpace: spCon });

  // Occhiello e titolo
  stile(doc, "semibold", 8, TEAL_TESTO);
  spaziato(doc, "PERCORSO DI FORMAZIONE E ORIENTAMENTO", CX, 46.2, 1.76 * PT);
  stile(doc, "semibold", 24, SCURO);
  doc.text("Attestato di partecipazione", CX, 57.6, { align: "center" });
}

/** «Si attesta che», il nome in grande, il tratto teal e la riga sotto (classe o ruolo, e istituto). */
function persona(doc: jsPDF, nomeGrezzo: string, sotto: string) {
  // Il nome si impagina prima, perche su due righe sale verso l'alto e porta
  // con se «Si attesta che»: il tratto teal resta sotto il nome.
  stile(doc, "semibold", 34, SCURO);
  const nome = sicuro(doc, nomeGrezzo, true);
  let ptNome = adatta(doc, nome, 190, 34, 22);
  // Un margine sull'arrotondamento: un nome che entra per un soffio resta su una riga.
  let righe = doc.getTextWidth(nome) <= 190.5 ? [nome] : (doc.splitTextToSize(nome, 190) as string[]);
  while (righe.length > 2 && ptNome > 18) {
    ptNome -= 1;
    doc.setFontSize(ptNome);
    righe = doc.splitTextToSize(nome, 190) as string[];
  }
  if (righe.length > 2) throw new ErroreStampaAttestato("Nome troppo lungo per l'attestato.");
  // L'ultima riga sulla stessa linea di base della riga singola.
  const interlinea = ptNome * 1.1 * PT;
  const primaBase = 84.2 - interlinea * (righe.length - 1);
  // Fra «Si attesta che» e la cima delle maiuscole del nome, lo stesso spazio della riga singola.
  const cimaNome = primaBase - ptNome * 0.75 * PT;
  const yAttesta = Math.min(70.6, cimaNome - (84.2 - 34 * 0.75 * PT - 70.6));

  stile(doc, "normal", 10.5, MEDIO);
  doc.text("Si attesta che", CX, yAttesta, { align: "center" });
  stile(doc, "semibold", ptNome, SCURO);
  doc.text(righe, CX, primaBase, { align: "center", lineHeightFactor: 1.1 });
  doc.setFillColor(...TEAL);
  doc.roundedRect(CX - 17, 88.4, 34, 0.8, 0.4, 0.4, "F");

  stile(doc, "normal", 10.5, MEDIO);
  const riga = sicuro(doc, sotto);
  adatta(doc, riga, DX - SX, 10.5, 8);
  doc.text(riga, CX, 97.4, { align: "center" });
}

/** Il corpo del testo, centrato sotto la riga della persona. Torna la y dell'ultima riga. */
const corpo = (doc: jsPDF, pezzi: Pezzo[]) => paragrafo(doc, pezzi, { y: 109.6, max: 214, pt: 11, interlinea: 11 * 1.6 * PT });

type Colonna = { grande: string; piccolo?: string; etichetta: string };

/** I numeri in grande con l'etichetta sotto: due colonne divise da un filo, o una sola al centro. */
function numeri(doc: jsPDF, colonne: Colonna[], yNum: number) {
  let yFondo = yNum;
  colonne.forEach((c, i) => {
    const cx = colonne.length === 1 ? CX : CX + (i === 0 ? -32 : 32);
    stile(doc, "semibold", 22, TEAL_SCURO);
    const wG = doc.getTextWidth(c.grande);
    let wP = 0;
    if (c.piccolo) {
      doc.setFontSize(11);
      wP = doc.getTextWidth(c.piccolo) + 1;
      doc.setFontSize(22);
    }
    const x = cx - (wG + wP) / 2;
    doc.text(c.grande, x, yNum);
    if (c.piccolo) {
      doc.setFontSize(11);
      doc.text(c.piccolo, x + wG + 1, yNum);
    }
    stile(doc, "normal", 8, MEDIO);
    const righe = doc.splitTextToSize(c.etichetta, 54) as string[];
    doc.text(righe, cx, yNum + 5.6, { align: "center", lineHeightFactor: 1.4 });
    yFondo = Math.max(yFondo, yNum + 5.6 + (righe.length - 1) * 8 * 1.4 * PT + 1.6);
  });
  if (colonne.length < 2) return;
  doc.setDrawColor(...LINEA);
  doc.setLineWidth(0.3);
  doc.line(CX, yNum - 8.2, CX, yFondo);
}

/** Data, firme, nota e riga legale. */
function piede(doc: jsPDF, firmeImg: DatiAttestato["firme"], nota: { conFirme: string; senzaFirme: string }, codiceAttestato: string) {
  const yRiga = 175.7;
  const firme: { img: string | null | undefined; cx: number; chi: string; ruolo: [string, string] }[] = [
    { img: firmeImg?.putignano, cx: 129 + 29, chi: "Dott. Guido Putignano", ruolo: ["Presidente", "Fondazione bioERGOtech ETS"] },
    { img: firmeImg?.leone, cx: 201 + 29, chi: "Avv. Domenica Leone", ruolo: ["Direttore", "SafesPro, Scuola di Alta Formazione"] },
  ];
  // Senza firme scansionate niente righe vuote, che sembrerebbero una bozza
  // non firmata: i nomi e i ruoli dei responsabili, e la nota lo dice.
  const conFirme = firme.some((f) => !!f.img);
  for (const f of firme) {
    if (conFirme) {
      firma(doc, f.img, f.cx, yRiga);
      doc.setDrawColor(...RIGA_FIRMA);
      doc.setLineWidth(0.3);
      doc.line(f.cx - 29, yRiga, f.cx + 29, yRiga);
    }
    stile(doc, "semibold", 9, SCURO);
    doc.text(f.chi, f.cx, yRiga + 5.0, { align: "center" });
    stile(doc, "normal", 8, CHIARO);
    doc.text(f.ruolo[0], f.cx, yRiga + 9.0, { align: "center" });
    doc.text(f.ruolo[1], f.cx, yRiga + 12.8, { align: "center" });
  }
  stile(doc, "normal", 9.5, MEDIO);
  doc.text(LUOGO_DATA_ATTESTATO, SX, yRiga + 5.0);
  stile(doc, "normal", 7, CHIARO);
  const righeNota = doc.splitTextToSize(conFirme ? nota.conFirme : nota.senzaFirme, 84) as string[];
  doc.text(righeNota, SX, yRiga + 10.4, { lineHeightFactor: 1.45 });

  // Riga legale
  const codice = `Attestato n. ${codiceAttestato}`;
  const resto = " · Fondazione bioERGOtech ETS · Via Ciro Giovinazzi 70, 74123 Taranto · C.F. 90287640735 · bioergotech.org";
  doc.setFontSize(7);
  doc.setFont(F, "semibold");
  const w1 = doc.getTextWidth(codice);
  doc.setFont(F, "normal");
  const w2 = doc.getTextWidth(resto);
  const x1 = CX - (w1 + w2) / 2;
  stile(doc, "semibold", 7, MEDIO);
  doc.text(codice, x1, 195.2);
  stile(doc, "normal", 7, CHIARO);
  doc.text(resto, x1 + w1, 195.2);
}

export function generaAttestatoPdf(d: DatiAttestato): Uint8Array {
  const doc = nuovoDocumento();
  intestazione(doc, d.nome, d.codice);
  persona(doc, d.nome, `${d.classe} · ${d.istituto}`);

  // Il testo che la scuola registra: percorso, ente, anno, ore, progetto
  const pezzi: Pezzo[] = [
    { t: "ha partecipato al percorso online " },
    { t: "«Biotecnologie e Intelligenza Artificiale»", grassetto: true },
    {
      t: ", promosso dalla Fondazione bioERGOtech ETS e organizzato da SafesPro nell’anno scolastico 2026/2027, per una durata complessiva di ",
    },
    { t: `${ORE_ATTESTATO} ore`, grassetto: true },
    { t: ", e ha contribuito al progetto di squadra " },
    { t: `«${sicuro(doc, d.progetto)}»`, grassetto: true },
    {
      t: d.finalista
        ? ", selezionato dalla Commissione fra i dieci finalisti e presentato il 10 dicembre 2026 al PalaMazzola di Taranto."
        : d.valutato === false
          ? ", realizzato e consegnato nell’ambito del percorso."
          : ", valutato dalla Commissione del percorso.",
    },
  ];
  const fineTesto = corpo(doc, pezzi);

  numeri(
    doc,
    [
      { grande: String(ORE_ATTESTATO), piccolo: "ore", etichetta: "complessive, tra lezioni, riflessioni scritte e progetto di squadra" },
      { grande: String(d.lezioni), etichetta: "lezioni online completate, ciascuna con una riflessione scritta" },
    ],
    fineTesto + 15.4,
  );

  piede(
    doc,
    d.firme,
    {
      conFirme: "Attestato rilasciato ai fini dell’eventuale riconoscimento delle ore da parte dell’istituto scolastico di appartenenza.",
      senzaFirme: "Rilasciato in formato elettronico, ai fini dell’eventuale riconoscimento delle ore da parte dell’istituto scolastico.",
    },
    d.codice,
  );

  return new Uint8Array(doc.output("arraybuffer"));
}

export type DatiAttestatoDocente = {
  /** Nome e cognome come risultano dall'adesione o dall'invito. */
  nome: string;
  ruolo: RuoloAttestatoDocente;
  /** "Liceo Scientifico «...», Taranto". */
  istituto: string;
  /** Gli studenti dell'istituto con l'iscrizione confermata. */
  studenti: number;
  /** I progetti di squadra consegnati dagli studenti dell'istituto. */
  progetti: number;
  codice: string;
  /** Come per gli studenti: senza, niente righe per firmare. */
  firme?: DatiAttestato["firme"];
};

/**
 * L'attestato di partecipazione di un docente del percorso: lo stesso
 * modello di quello degli studenti, con il ruolo sotto il nome, il testo del
 * ruolo e i numeri dell'istituto al posto di ore e lezioni. Senza ore: vedi
 * app/eventi/vivere-piu-a-lungo/licei/attestato/docenti.ts.
 */
export function generaAttestatoDocentePdf(d: DatiAttestatoDocente): Uint8Array {
  const doc = nuovoDocumento();
  intestazione(doc, d.nome, d.codice);
  persona(doc, d.nome, `${RUOLO_ATTESTATO_DOCENTE[d.ruolo]} · ${d.istituto}`);
  const fineTesto = corpo(doc, testoAttestatoDocente(d.ruolo));
  numeri(doc, numeriAttestatoDocente(d), fineTesto + 15.4);
  piede(doc, d.firme, NOTA_ATTESTATO_DOCENTE, d.codice);
  return new Uint8Array(doc.output("arraybuffer"));
}
