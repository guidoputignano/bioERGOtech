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

const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>()"']+/gi;
// Indirizzi senza "www": instagram.com/nome, bit.ly/abc.
const DOMINIO_RE = /\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|it|org|net|io|ly|app|me|eu|edu|gov)\/[^\s<>()"']*/gi;
const EMAIL_RE = /[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
// Telefoni, solo nelle forme dei numeri italiani, cosi le cifre dei progetti
// ("300.000.000 persone", "1 000 000") restano come sono:
// con prefisso internazionale, cellulari (333 1234567, 333 123 4567,
// 3331234567) e fissi (099 1234567).
const TELEFONO_RE = [
  /\+\d{1,3}[\s.-]?\d(?:[\s.-]?\d){6,11}/g,
  /\b3\d{2}[\s.-]?\d{3}[\s.-]?\d{4}\b/g,
  /\b3\d{2}[\s.-]?\d{6,7}\b/g,
  /\b0\d{1,3}[\s.-]?\d{5,8}\b/g,
];
// Profili social: @nome.
const SOCIAL_RE = /(^|[\s(])@[A-Za-z0-9_.]{3,}/g;

/** Toglie da un testo link, email, telefoni e profili social. */
export function oscuraContatti(testo: string | null | undefined): string {
  let t = String(testo ?? "")
    .replace(EMAIL_RE, "[email tolta]")
    .replace(URL_RE, "[link tolto]")
    .replace(DOMINIO_RE, "[link tolto]");
  for (const re of TELEFONO_RE) t = t.replace(re, "[numero tolto]");
  return t.replace(SOCIAL_RE, "$1[profilo tolto]");
}
