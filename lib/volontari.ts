/**
 * La candidatura come volontario della Fondazione: campi, testi dei
 * consensi e regole, uguali per la pagina e per il server.
 *
 * Il contesto: il 10 dicembre 2026 il Presidente annuncia dal palco di
 * "Vivere più a lungo" che la Fondazione cerca fino a 8 volontari per
 * continuare a costruire. Il modulo e per i maggiorenni (dichiarazione, non
 * data di nascita: si raccoglie solo il necessario); con i piu giovani si
 * parla di persona. "Fino a 8" e una scelta dello staff, non un tetto del
 * modulo.
 *
 * Niente codice solo server qui: lo importa anche il browser.
 */

import { ERRORE_CARATTERI_COGNOME, ERRORE_CARATTERI_NOME, nomeDiPersonaValido } from "@/lib/eventi/registration";

export const VOLONTARI_PATH = "/volontari";
export const VOLONTARI_URL = "https://www.bioergotech.org/volontari";
/** Quante persone al massimo: un numero interno, che pagina ed email non mostrano. */
export const VOLONTARI_MAX = 8;
/** L'elenco per lo staff (CSV, con l'accesso da amministratore). */
export const VOLONTARI_EXPORT_URL = "https://www.bioergotech.org/api/volontari/admin/export";

export const PROFILI_VOLONTARIO = [
  { value: "studente_superiori", label: "Studente di scuola superiore (maggiorenne)" },
  { value: "universitario", label: "Studente universitario" },
  { value: "docente", label: "Docente" },
  { value: "professionista", label: "Lavoro o faccio ricerca" },
  { value: "altro", label: "Altro" },
] as const;

export const AREE_VOLONTARIO = [
  { value: "agenti_ai", label: "Agenti di intelligenza artificiale e sviluppo" },
  { value: "ricerca", label: "Ricerca in biotecnologie e salute" },
  { value: "scuole", label: "Percorsi con le scuole" },
  { value: "eventi", label: "Eventi e organizzazione" },
  { value: "comunicazione", label: "Comunicazione e social" },
  { value: "altro", label: "Altro" },
] as const;

export const TEMPO_VOLONTARIO = [
  { value: "fino_2", label: "Fino a 2 ore a settimana" },
  { value: "da_3_a_5", label: "Da 3 a 5 ore a settimana" },
  { value: "oltre_5", label: "Più di 5 ore a settimana" },
] as const;

export const MOTIVAZIONE_MAX = 800;
export const ORGANIZZAZIONE_MAX = 160;

export const DICHIARAZIONE_MAGGIORENNE = "Dichiaro di avere almeno 18 anni.";
export const CONSENSO_PRIVACY_VOLONTARI =
  "Ho letto l'informativa e acconsento al trattamento dei miei dati per valutare la mia candidatura come volontario della Fondazione e per essere ricontattato.";

/** Da dove arriva la candidatura: il QR della slide, l'email dell'attestato, il sito. */
export const ORIGINI_VOLONTARIO = ["qr", "attestato", "email", "sito"] as const;
export type OrigineVolontario = (typeof ORIGINI_VOLONTARIO)[number];
export const origineValida = (v: unknown): OrigineVolontario =>
  (ORIGINI_VOLONTARIO as readonly string[]).includes(String(v)) ? (v as OrigineVolontario) : "sito";

export type CandidaturaVolontario = {
  nome: string;
  cognome: string;
  email: string;
  telefono: string;
  profilo: string;
  organizzazione: string;
  aree: string[];
  tempo: string;
  motivazione: string;
  maggiorenne: boolean;
  privacy: boolean;
};

export type EsitoValidazione =
  | { ok: true; dati: CandidaturaVolontario }
  | { ok: false; errori: Partial<Record<keyof CandidaturaVolontario, string>> };

// Stretta di proposito: niente punti in fila o in coda, niente virgole o
// simboli. Un indirizzo sbagliato si corregge nel modulo, prima di salvare.
const EMAIL_RE = /^[A-Za-z0-9._%+'-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const TELEFONO_RE = /^[+0-9 ().]{6,20}$/;

/** Caratteri come li conta il database (char_length): un'emoji vale uno. */
const caratteri = (s: string) => [...s].length;

const testo = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const testoLungo = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
/** Il nome: l'apostrofo curvo che l'iPhone mette da solo (D’Amico) diventa quello dritto. */
const nomeProprio = (v: unknown) => testo(typeof v === "string" ? v.replace(/[‘’ʼ`´]/g, "'") : v, 60);
/** Nome e cognome: 2 a 60 caratteri, solo lettere, spazi, apostrofi, trattini; niente indirizzi web. */
const nomeOk = (s: string) => caratteri(s) >= 2 && caratteri(s) <= 60 && nomeDiPersonaValido(s);

export function validaCandidatura(input: unknown): EsitoValidazione {
  const b = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const dati: CandidaturaVolontario = {
    nome: nomeProprio(b.nome),
    cognome: nomeProprio(b.cognome),
    email: testo(b.email, 200).toLowerCase(),
    telefono: testo(b.telefono, 20),
    profilo: testo(b.profilo, 40),
    organizzazione: testo(b.organizzazione, ORGANIZZAZIONE_MAX),
    aree: Array.isArray(b.aree)
      ? [...new Set(b.aree.map((a) => String(a)))].filter((a) => AREE_VOLONTARIO.some((x) => x.value === a))
      : [],
    tempo: testo(b.tempo, 20),
    motivazione: testoLungo(b.motivazione, MOTIVAZIONE_MAX + 50),
    maggiorenne: b.maggiorenne === true,
    privacy: b.privacy === true,
  };

  const errori: Partial<Record<keyof CandidaturaVolontario, string>> = {};
  if (caratteri(dati.nome) < 2) errori.nome = "Scrivi il tuo nome.";
  else if (!nomeOk(dati.nome)) errori.nome = ERRORE_CARATTERI_NOME;
  if (caratteri(dati.cognome) < 2) errori.cognome = "Scrivi il tuo cognome.";
  else if (!nomeOk(dati.cognome)) errori.cognome = ERRORE_CARATTERI_COGNOME;
  if (!EMAIL_RE.test(dati.email)) errori.email = "Controlla l'indirizzo email.";
  if (dati.telefono && !TELEFONO_RE.test(dati.telefono)) errori.telefono = "Controlla il numero, oppure lascialo vuoto.";
  if (!PROFILI_VOLONTARIO.some((p) => p.value === dati.profilo)) errori.profilo = "Scegli chi sei.";
  if (dati.aree.length === 0) errori.aree = "Scegli almeno un ambito.";
  if (!TEMPO_VOLONTARIO.some((t) => t.value === dati.tempo)) errori.tempo = "Indica quanto tempo potresti dedicarci.";
  if (caratteri(dati.motivazione) < 20) errori.motivazione = "Raccontaci in due righe perché vorresti unirti a noi.";
  else if (caratteri(dati.motivazione) > MOTIVAZIONE_MAX) errori.motivazione = `Al massimo ${MOTIVAZIONE_MAX} caratteri.`;
  if (!dati.maggiorenne) errori.maggiorenne = "Il modulo è per chi ha almeno 18 anni.";
  if (!dati.privacy) errori.privacy = "Per inviare la candidatura serve il consenso al trattamento dei dati.";

  return Object.keys(errori).length ? { ok: false, errori } : { ok: true, dati };
}

export const etichetta = (lista: readonly { value: string; label: string }[], v: string) =>
  lista.find((x) => x.value === v)?.label ?? v;
