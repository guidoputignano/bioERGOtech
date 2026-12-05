/**
 * Il fascicolo anonimo per una seconda lettura dei progetti.
 *
 * Lo staff sceglie alcuni progetti dal pannello e ne fa un documento da
 * stampare o salvare in PDF, per una persona di fiducia che li legge fuori
 * dal sito: niente accesso, niente nomi. Qui solo le regole, senza
 * dipendenze, cosi si provano con `node --test`.
 *
 * - L'ordine e casuale ma stabile: dipende solo dagli id, non dalla
 *   classifica. Chi legge non deve poter indovinare chi e primo, e lo stesso
 *   fascicolo riaperto deve avere gli stessi codici (P1, P2, ...).
 * - Dai testi si tolgono link, email e numeri di telefono: sono il modo piu
 *   comune in cui un nome o una scuola restano attaccati al progetto.
 */

/** Al massimo quanti progetti in un fascicolo: e una seconda lettura, non la classifica. */
export const FASCICOLO_MAX = 15;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Gli id dal parametro dell'indirizzo: solo UUID validi, senza doppioni, al massimo FASCICOLO_MAX. */
export function idsFascicolo(valore: string | string[] | null | undefined): string[] {
  const grezzo = Array.isArray(valore) ? valore.join(",") : String(valore ?? "");
  const visti = new Set<string>();
  for (const pezzo of grezzo.split(/[\s,;]+/)) {
    const id = pezzo.trim().toLowerCase();
    if (UUID_RE.test(id)) visti.add(id);
    if (visti.size >= FASCICOLO_MAX) break;
  }
  return [...visti];
}

/** FNV-1a a 32 bit: un ordine che non dipende da niente se non dall'id. */
function impronta(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/** Mescola gli elementi in un ordine stabile, ricavato dai loro id. */
export function ordineFascicolo<T extends { id: string }>(progetti: readonly T[]): T[] {
  return [...progetti].sort((a, b) => impronta(`fascicolo:${a.id}`) - impronta(`fascicolo:${b.id}`) || a.id.localeCompare(b.id));
}

/** Il codice con cui il progetto compare nel fascicolo: P1, P2, ... */
export const codiceFascicolo = (indice: number) => `P${indice + 1}`;

// Un link non finisce mai con la punteggiatura della frase: "www.esempio.it." lascia il punto.
const FINE = `[^\\s<>()"'.,;:!?]`;
const URL_RE = new RegExp(`\\b(?:https?:\\/\\/|www\\.)[^\\s<>()"']*${FINE}`, "gi");
// Indirizzi senza "www" ma con un percorso: instagram.com/nome, youtu.be/abc, forms.gle/xyz.
const DOMINIO_RE = new RegExp(
  `\\b[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.(?:com|it|org|net|io|ly|app|me|eu|edu|gov|be|ee|gle|gl|co|tv|site|page|dev|info|link|to)\\/(?:[^\\s<>()"']*${FINE})?`,
  "gi",
);
// Indirizzi nudi con almeno due nomi prima della fine: liceo.edu.it, squadra.altervista.org.
// Uno solo ("istat.it", "Amazon.com") resta: di solito e una fonte, non un contatto.
const DOMINIO_NUDO_RE = /\b[a-z0-9-]+(?:\.[a-z0-9-]+)+\.(?:com|it|org|net|eu|edu|gov|info)\b/gi;
const EMAIL_RE = /[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
// Telefoni, solo nelle forme dei numeri italiani, cosi le cifre dei progetti
// ("300.000.000 persone", "300000000", "+10.000.000 di anziani", "1 000 000")
// restano come sono.
const TELEFONO_RE = [
  // Con prefisso internazionale (+39 ...), ma non una cifra con segno come "+12.000.000".
  /\+(?!\d{1,3}(?:\.\d{3})+(?!\.?\d))\d{1,3}[\s.-]?\d(?:[\s.-]?\d){6,11}/g,
  // Cellulari di 10 cifre, con qualsiasi separatore: 333 1234567, 333/1234567,
  // 347.123.45.67, 347 12 34 567. Non un numero tondo come "3500000000".
  /\b3\d{2}(?!(?:[\s./-]?0){7}\b)(?:[\s./-]?\d){7}\b/g,
  // Vecchi cellulari di 9 cifre, solo con il separatore: "335 123456" (ma non "320000000").
  /\b3\d{2}[\s./-](?!0{6}\b)\d{6}\b/g,
  // Fissi: 099 1234567, 099/4567890. Non dentro un ISBN, non una data come 05/11/2026.
  /(?<![\d-])\b0\d{1,3}[\s./-]?\d{5,8}\b/g,
];
// Profili social: @nome anche dopo la punteggiatura ("IG:@squadra"). Le email
// sono gia state tolte, quindi una @ dopo una lettera o un punto non e un profilo.
const SOCIAL_RE = /(^|[^\w@.])@[A-Za-z0-9_.]{2,}[A-Za-z0-9_]/g;
// "Instagram: nome_squadra" senza @: serve una lettera e anche un "_", una cifra o un
// punto interno, cosi "Facebook: 350 milioni" e "YouTube: tutorial." restano.
const SOCIAL_NOME_RE =
  /\b(instagram|insta|ig|tiktok|facebook|fb|telegram|youtube|twitter|threads)(\s*:\s*)(?=[A-Za-z0-9_.]*[A-Za-z])(?=[A-Za-z0-9_.]*(?:_|\d|\.[A-Za-z0-9_]))[A-Za-z0-9_.]*[A-Za-z0-9_](?![A-Za-z0-9_])/gi;

/** Toglie da un testo link, email, telefoni e profili social. */
export function oscuraContatti(testo: string | null | undefined): string {
  let t = String(testo ?? "")
    .replace(EMAIL_RE, "[email tolta]")
    .replace(URL_RE, "[link tolto]")
    .replace(DOMINIO_RE, "[link tolto]")
    .replace(DOMINIO_NUDO_RE, "[link tolto]");
  for (const re of TELEFONO_RE) t = t.replace(re, "[numero tolto]");
  return t.replace(SOCIAL_RE, "$1[profilo tolto]").replace(SOCIAL_NOME_RE, "$1$2[profilo tolto]");
}
