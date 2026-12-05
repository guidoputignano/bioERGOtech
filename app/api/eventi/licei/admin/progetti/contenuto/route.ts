import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/admin";
import { erroreSchemaMancante } from "@/lib/eventi/licei-server";
import { arrotonda2, normalizzaClassifica, schedeInClassifica } from "@/lib/eventi/licei-classifica";
import { CRITERI_LICEI, consegnaFuoriConcorso, ruoloCommissioneLabel } from "@/app/eventi/vivere-piu-a-lungo/licei/content";

/**
 * Un progetto consegnato letto dallo staff, per scegliere i finalisti:
 * i testi come li legge la Commissione, il link ai materiali e le schede
 * chiuse dei giudici, con il punteggio di ciascuno corretto del suo metro.
 *
 * Solo progetti consegnati: la bozza resta della squadra, come le promette
 * la pagina del progetto. Solo schede chiuse: la bozza di una scheda e un
 * appunto del giudice. I nomi degli studenti non servono qui e non ci sono
 * (lo staff li vede gia nella vista Squadre).
 */

const CAMPI =
  "id, titolo, ambito, problema, soluzione, tecnologie, impatto, etica, metodo, link_materiali, consegnato_at, licei_squadre(nome), licei_adesioni(istituto_denominazione)";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(request: Request) {
  const guard = await requireAdmin();
  if (guard.error !== null) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }
  const { client } = guard;

  const id = new URL(request.url).searchParams.get("id") ?? "";
  if (!UUID.test(id)) return NextResponse.json({ error: "Progetto non valido." }, { status: 400 });

  const leggi = (campi: string) =>
    client.from("licei_progetti").select(campi).eq("id", id).eq("stato", "consegnato").maybeSingle();
  let letto = await leggi(`${CAMPI}, temi`);
  if (letto.error && erroreSchemaMancante(letto.error)) letto = await leggi(CAMPI);
  if (letto.error) return NextResponse.json({ error: letto.error.message }, { status: 500 });
  if (!letto.data) {
    return NextResponse.json({ error: "Progetto non trovato, oppure non ancora consegnato." }, { status: 404 });
  }

  const criteri = CRITERI_LICEI.map((c) => c.campo).join(", ");
  const [{ data: valutazioni, error: erroreValutazioni }, { data: consegnati, error: erroreConsegnati }] =
    await Promise.all([
      client
        .from("licei_valutazioni")
        .select(`commissario_id, totale, nota, chiusa_at, ${criteri}, licei_commissari(nome, cognome, ruolo, diritto_voto, attivo)`)
        .eq("progetto_id", id)
        .eq("chiusa", true)
        .order("totale", { ascending: false }),
      client.from("licei_progetti").select("id, consegnato_at").eq("stato", "consegnato"),
    ]);
  if (erroreValutazioni) return NextResponse.json({ error: erroreValutazioni.message }, { status: 500 });

  // Il metro di ogni giudice si stima su tutte le schede in classifica: dei
  // soli progetti in concorso, come nella classifica del pannello.
  let scostamenti: Map<string, { schede: number; scostamento: number }> | null = null;
  if (!erroreConsegnati) {
    const { schede, error } = await schedeInClassifica(
      client,
      new Set(
        ((consegnati ?? []) as { id: string; consegnato_at: string | null }[])
          .filter((p) => !consegnaFuoriConcorso(p.consegnato_at))
          .map((p) => p.id),
      ),
    );
    if (!error) scostamenti = normalizzaClassifica(schede).giudici;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const schede = ((valutazioni ?? []) as any[]).map((v) => {
    const c = Array.isArray(v.licei_commissari) ? v.licei_commissari[0] : v.licei_commissari;
    const conta = !!c?.diritto_voto && !!c?.attivo;
    const metro = conta ? scostamenti?.get(v.commissario_id) : undefined;
    const totale = v.totale === null ? null : Number(v.totale);
    return {
      giudice: c ? `${c.nome ?? ""} ${c.cognome ?? ""}`.trim() : "Commissario",
      ruolo: c?.ruolo ? ruoloCommissioneLabel(c.ruolo) : "",
      conta,
      motivo: conta ? null : c?.diritto_voto ? "commissario non più attivo" : "senza diritto di voto",
      totale,
      scostamento: metro ? arrotonda2(metro.scostamento) : null,
      schede_del_giudice: metro ? metro.schede : null,
      corretto: metro && totale !== null ? arrotonda2(totale - metro.scostamento) : null,
      criteri: Object.fromEntries(CRITERI_LICEI.map((k) => [k.campo, v[k.campo] === null ? null : Number(v[k.campo])])),
      nota: v.nota ?? "",
      chiusa_at: v.chiusa_at ?? null,
    };
  });

  return NextResponse.json({
    progetto: letto.data,
    schede,
    normalizzazione: scostamenti !== null,
    fuori_concorso: consegnaFuoriConcorso((letto.data as { consegnato_at?: string | null }).consegnato_at),
  });
}
