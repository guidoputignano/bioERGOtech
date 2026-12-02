/**
 * La classifica licei vista dallo staff: le schede che contano e il
 * punteggio normalizzato (lib/eventi/licei-normalizza.ts).
 *
 * Solo lato server, solo dalle rotte dello staff (requireAdmin). Il
 * normalizzato si calcola a ogni richiesta e non si salva da nessuna parte:
 * dentro c'e il metro di ciascun giudice, che i giudici non devono vedere
 * (si vota senza conoscere i voti altrui) e che non deve arrivare a
 * studenti e docenti, che leggono le righe di licei_progetti.
 *
 * Le schede sono le stesse della funzione SQL licei_classifica(): chiuse,
 * di commissari attivi con diritto di voto, su progetti consegnati.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { normalizzaPunteggi, PRUDENZA_NORMALIZZAZIONE, type EsitoNormalizzazione } from "./licei-normalizza";

export type SchedaChiusa = {
  progetto_id: string;
  commissario_id: string;
  totale: number;
};

const PAGINA = 1000;

/** Le schede chiuse che entrano in classifica, per i progetti indicati. */
export async function schedeInClassifica(
  client: SupabaseClient,
  progetti: Set<string>,
): Promise<{ schede: SchedaChiusa[]; error: string | null }> {
  const schede: SchedaChiusa[] = [];
  for (let da = 0; ; da += PAGINA) {
    const { data, error } = await client
      .from("licei_valutazioni")
      .select("id, progetto_id, commissario_id, totale, licei_commissari!inner(diritto_voto, attivo)")
      .eq("chiusa", true)
      .eq("licei_commissari.diritto_voto", true)
      .eq("licei_commissari.attivo", true)
      .order("id", { ascending: true })
      .range(da, da + PAGINA - 1);
    if (error) return { schede: [], error: error.message };
    const righe = (data ?? []) as unknown as { progetto_id: string; commissario_id: string; totale: number | string | null }[];
    for (const r of righe) {
      const totale = r.totale === null ? Number.NaN : Number(r.totale);
      if (progetti.has(r.progetto_id) && Number.isFinite(totale)) {
        schede.push({ progetto_id: r.progetto_id, commissario_id: r.commissario_id, totale });
      }
    }
    if (righe.length < PAGINA) break;
  }
  return { schede, error: null };
}

/** Il normalizzato per progetto e lo scostamento per giudice, dalle schede in classifica. */
export function normalizzaClassifica(schede: SchedaChiusa[]): EsitoNormalizzazione {
  return normalizzaPunteggi(
    schede.map((s) => ({ progetto: s.progetto_id, giudice: s.commissario_id, totale: s.totale })),
    { prudenza: PRUDENZA_NORMALIZZAZIONE },
  );
}

/** Due decimali, come la media della classifica. */
export const arrotonda2 = (n: number) => Math.round(n * 100) / 100;
