/**
 * Le foto dell'evento del 10 e 11 dicembre, a studenti e docenti del
 * percorso dei licei. Il ringraziamento dell'11 dicembre aveva promesso
 * «Nei prossimi giorni vi manderemo le foto delle due giornate con
 * un'email a parte»: questa è quell'email. Un avviso una tantum dal
 * pannello dello staff, come il ringraziamento (invio in
 * `lib/eventi/licei-avvisi.ts`, rotta in `app/api/eventi/licei/admin/route.ts`,
 * email in `lib/eventi/licei-email.ts`).
 *
 * Qui il testo, lo stesso nell'email e nell'anteprima del pannello, i link
 * predefiniti e la regola che li controlla. Niente rete, database o alias
 * di percorso: si prova da solo (tests/licei-foto.test.mjs).
 *
 * A chi: gli studenti con l'iscrizione confermata delle scuole del percorso
 * (gli stessi del ringraziamento e del questionario) e i loro docenti: i
 * referenti e i docenti del progetto attivi. Un'email
 * per indirizzo: chi è in tutti e due i gruppi la riceve una volta, contato
 * fra gli studenti.
 *
 * Le foto stanno in una cartella di Google Drive condivisa con chiunque
 * abbia il link, con una sottocartella per giornata. Chi ha il link vede
 * foto di minori: per questo i link NON sono nel codice (il repository è
 * pubblico) e non si salvano da nessuna parte. Lo staff li incolla nel
 * pannello, partono solo nell'email, e in `licei_config` (leggibile da
 * chiunque) restano solo la data dell'invio e i numeri dell'esito. Vanno
 * incollati i link delle sottocartelle delle due giornate, non quello della
 * cartella principale, che contiene anche le foto della cena: il pannello
 * lo ricorda prima dell'invio.
 */

/** Le due chiavi in `licei_config`: la data dell'invio (anche prenotazione) e l'esito in soli numeri. */
export const CHIAVE_AVVISO_FOTO = "avviso_foto_evento_inviato_at";
export const CHIAVE_ESITO_AVVISO_FOTO = "avviso_foto_evento_esito";

/** Le due giornate, come le chiamano i campi del pannello e i messaggi d'errore. */
export const GIORNI_FOTO = ["dieci", "undici"] as const;
export type GiornoFoto = (typeof GIORNI_FOTO)[number];
export const GIORNO_FOTO_LABEL: Record<GiornoFoto, string> = {
  dieci: "giovedì 10 dicembre (PalaMazzola)",
  undici: "venerdì 11 dicembre (Teatro Fusco)",
};

/** Caratteri invisibili che arrivano con il copia e incolla e che `trim()` non toglie. */
const INVISIBILI = /[\u200B-\u200D\u2060\uFEFF]/g;

/** Lunghezza massima di un link. */
export const FOTO_LINK_MAX = 500;

/** Gli unici host ammessi: Google Drive e Google Foto. */
export const FOTO_HOST_AMMESSI: readonly string[] = ["drive.google.com", "photos.google.com", "photos.app.goo.gl"];

/**
 * L'indirizzo per chiedere di togliere una foto: lo stesso di
 * `CONTATTO_PRIVACY` in `app/eventi/vivere-piu-a-lungo/informativa-immagini/content.ts`,
 * l'unico punto di contatto per richieste e revoche sulle immagini. Copiato
 * qui perché quel modulo importa con gli alias di percorso e il test non lo
 * potrebbe caricare; il test controlla che i due restino uguali.
 */
export const FOTO_CONTATTO = "info@bioergotech.org";

export const FOTO_OGGETTO = "«Vivere più a lungo»: le foto delle due giornate";

/** Il testo dell'email, lo stesso dell'anteprima nel pannello. */
export const FOTO_TESTO = {
  /** Il testo che i client di posta mostrano accanto all'oggetto, prima di aprire. */
  anteprima: "Le foto delle due giornate di «Vivere più a lungo», al PalaMazzola e al Teatro Fusco.",
  saluto: "Buongiorno a tutte e a tutti,",
  intro:
    "ecco le foto delle due giornate di «Vivere più a lungo: sport e intelligenza artificiale». Le trovate su Google Drive, divise per giornata, e si aprono dal link anche senza un account Google.",
  bottoneDieci: "Giovedì 10 dicembre, PalaMazzola",
  bottoneUndici: "Venerdì 11 dicembre, Teatro Fusco",
  richiestaTitolo: "Una richiesta",
  richiesta:
    "Prima di pubblicare una foto sui social, assicuratevi che le persone riconoscibili siano d'accordo, soprattutto se sono minorenni.",
  rimozioneTitolo: "Se preferite che una foto venga tolta",
  /** Prima dell'indirizzo email. */
  rimozione: "Chi compare in una foto e preferisce che venga tolta può scriverci a",
  /** Dopo l'indirizzo email. */
  rimozioneDopo:
    "indicando la giornata e il nome del file. Per gli studenti minorenni può scriverci anche un genitore.",
  rimozioneOggetto: "Rimozione foto",
  saluti: "Grazie ancora, e a presto.",
  firma: "Fondazione bioERGOtech",
} as const;

/** I due link, controllati e in forma normalizzata. */
export type LinkFoto = { dieci: string; undici: string };

/**
 * Un link alle foto di una giornata: senza spazi ai lati, obbligatorio, al
 * più `FOTO_LINK_MAX` caratteri, `https:`, su uno degli host ammessi
 * (esattamente quello, non un sottodominio né un nome che lo contiene),
 * senza nome utente, password o porta. I caratteri invisibili del copia e
 * incolla si tolgono prima. Torna l'indirizzo normalizzato.
 */
export function leggiUnLinkFoto(valore: unknown, giorno: GiornoFoto): { link: string } | { errore: string } {
  const quale = `Il link alle foto di ${GIORNO_FOTO_LABEL[giorno]}`;
  const testo = typeof valore === "string" ? valore.replace(INVISIBILI, "").trim() : "";
  if (!testo) return { errore: `${quale} manca.` };
  if (testo.length > FOTO_LINK_MAX) return { errore: `${quale} è troppo lungo: al massimo ${FOTO_LINK_MAX} caratteri.` };

  let url: URL;
  try {
    url = new URL(testo);
  } catch {
    return { errore: `${quale} non è un indirizzo valido.` };
  }
  if (url.protocol !== "https:") return { errore: `${quale} deve iniziare con https://.` };
  if (url.username || url.password) return { errore: `${quale} non deve contenere nome utente o password.` };
  if (!FOTO_HOST_AMMESSI.includes(url.hostname) || url.port) {
    return { errore: `${quale} deve portare a Google Drive o Google Foto (${FOTO_HOST_AMMESSI.join(", ")}).` };
  }
  if (url.href.length > FOTO_LINK_MAX) return { errore: `${quale} è troppo lungo: al massimo ${FOTO_LINK_MAX} caratteri.` };
  return { link: url.href };
}

/**
 * I due link, dal pannello o dal corpo della richiesta: lo stesso controllo
 * nei due posti, perché la rotta non si fida del pannello. Il primo errore,
 * con la giornata. I due link possono anche coincidere.
 */
export function leggiLinkFoto(input: unknown): LinkFoto | { errore: string } {
  const grezzi = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const dieci = leggiUnLinkFoto(grezzi.dieci, "dieci");
  if ("errore" in dieci) return dieci;
  const undici = leggiUnLinkFoto(grezzi.undici, "undici");
  if ("errore" in undici) return undici;
  return { dieci: dieci.link, undici: undici.link };
}

/** Un destinatario, come in `licei-avvisi.ts`: `rif` è "iscrizione <id>", "adesione <id>" o "docente <id>". */
export type DestinatarioFoto = { rif: string; nome: string; email: string };

/** Uno studente? Le righe degli studenti hanno il riferimento all'iscrizione. */
export const eStudenteFoto = (d: Pick<DestinatarioFoto, "rif">): boolean => d.rif.startsWith("iscrizione ");

/**
 * Quanti studenti e quanti docenti fra i destinatari già senza doppioni
 * (`destinatariUnici` sulle righe degli studenti seguite da quelle dei
 * docenti): chi è in tutti e due i gruppi conta fra gli studenti, perché la
 * sua riga viene prima.
 */
export function contaDestinatariFoto(destinatari: readonly Pick<DestinatarioFoto, "rif">[]): {
  studenti: number;
  docenti: number;
  totale: number;
} {
  const studenti = destinatari.filter(eStudenteFoto).length;
  return { studenti, docenti: destinatari.length - studenti, totale: destinatari.length };
}
