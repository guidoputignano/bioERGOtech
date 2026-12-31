/**
 * Le versioni dei due documenti che lo studente accetta creando l'account.
 *
 * Con il consenso (`profiles.consensi`) e con ogni iscrizione a una scuola
 * (`dichiarazioni_testo`) si salvano la frase della casella, per intero, e la
 * versione dell'informativa e del regolamento in quel momento (`versioni`). I testi in vigore sono in `documenti.ts`,
 * quelli dell'edizione 2026 in `documenti-2026.ts`, con una pagina ciascuno
 * sotto `/licei/documenti/archivio`.
 */

import { ARCHIVIO_2026 } from "./documenti-2026";
import { DOCUMENTI_PATH } from "./content";
import { INFORMATIVA_STUDENTI, REGOLAMENTO, versioneDi, type Documento } from "./documenti";

export type DocumentoStudente = "informativa-studenti" | "regolamento";

export type VersioneArchiviata = {
  documento: DocumentoStudente;
  /** Nell'indirizzo: la data, con un numero se quel giorno i testi sono stati piu d'uno. */
  id: string;
  /** Il valore in `dichiarazioni_testo.versioni`, o null se allora non si salvava. */
  registrata: string | null;
  /** Da quando era sul sito, ISO 8601. */
  dal: string;
  commit: string;
  testo: Omit<Documento, "aggiornato"> & { aggiornato?: string };
};

export const NOME_DOCUMENTO: Record<DocumentoStudente, string> = {
  "informativa-studenti": "Informativa privacy per studenti",
  regolamento: "Regolamento di partecipazione",
};

const IN_VIGORE: Record<DocumentoStudente, Documento> = {
  "informativa-studenti": INFORMATIVA_STUDENTI,
  regolamento: REGOLAMENTO,
};

/** Quello che si salva con ogni nuovo consenso. */
export const versioniInVigore = () => ({
  informativa_studenti: versioneDi(INFORMATIVA_STUDENTI),
  regolamento: versioneDi(REGOLAMENTO),
});

export const archivioDi = (documento: DocumentoStudente): VersioneArchiviata[] =>
  ARCHIVIO_2026.filter((v) => v.documento === documento);

export const trovaVersione = (documento: string, id: string): VersioneArchiviata | undefined =>
  ARCHIVIO_2026.find((v) => v.documento === documento && v.id === id);

export const percorsoVersione = (v: Pick<VersioneArchiviata, "documento" | "id">): string =>
  `${DOCUMENTI_PATH}/archivio/${v.documento}/${v.id}`;

/**
 * Il testo che uno studente ha accettato, da quello che dice la sua iscrizione:
 * la versione salvata e l'ora (`ts`). Null se non c'e: prima dell'8 ottobre
 * 2026 questi due documenti non esistevano.
 */
export function versioneAccettata(
  documento: DocumentoStudente,
  versione: string | null | undefined,
  ts: string,
): Documento | VersioneArchiviata["testo"] | null {
  if (versione === versioneDi(IN_VIGORE[documento])) return IN_VIGORE[documento];
  const ora = Date.parse(ts);
  return (
    archivioDi(documento)
      .filter((v) => v.registrata === (versione ?? null) && Date.parse(v.dal) <= ora)
      .at(-1)?.testo ?? null
  );
}
