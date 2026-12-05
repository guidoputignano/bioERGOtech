import type { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { leggiChiusuraPercorso, liceiAdminClient } from "@/lib/eventi/licei-server";
import { leggiFirmaSondaggio, leggiInvitoSondaggio } from "@/lib/eventi/licei-sondaggio";
import { STILE_MODULO } from "../../modulo-utils";
import { STILE_QUESTIONARIO } from "../questionario/stile";
import { SONDAGGIO_CHIUDE_LABEL, sondaggioAperto } from "./regole";
import { SondaggioForm } from "./SondaggioForm";
import { STILE_SONDAGGIO } from "./stile";

/**
 * Il sondaggio "Che cosa vorresti da noi?", dal link personale dell'email
 * (`?t=<token firmato>`): nessun accesso. Il server controlla la firma e
 * l'invito, legge dal database se la squadra ha un progetto consegnato e
 * passa al modulo solo il nome di battesimo, quella risposta e il seme per
 * l'ordine delle opzioni (l'id dell'invito, che il link porta gia).
 *
 * Il token e nell'indirizzo: la pagina non va indicizzata, non passa
 * l'indirizzo ai siti esterni ed e esclusa da Analytics e Ads
 * (components/cookie-banner.tsx).
 *
 * `?anteprima=progetto` o `?anteprima=1`: le domande come le vede chi
 * risponde, con o senza la sezione "Il tuo progetto", senza salvare niente.
 * Per lo staff, dal pannello.
 */

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Che cosa vorresti da noi? . Percorso licei",
  description: "Il sondaggio per gli studenti del percorso licei: che cosa vorresti dalla Fondazione dopo il percorso.",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
  referrer: "same-origin",
};

type Stato =
  | { tipo: "modulo"; nome: string; conProgetto: boolean; seme: string; token: string | null; anteprima: boolean }
  | { tipo: "non_valido" }
  | { tipo: "gia_risposto"; nome: string }
  | { tipo: "chiuso" }
  | { tipo: "errore" };

async function carica(token: string | null): Promise<Stato> {
  if (!sondaggioAperto()) return { tipo: "chiuso" };
  const id = leggiFirmaSondaggio(token);
  if (!id || !token) return { tipo: "non_valido" };
  const db = liceiAdminClient();
  if (!db) return { tipo: "errore" };
  try {
    const letto = await leggiInvitoSondaggio(db, id);
    if (!letto.presente) return { tipo: "errore" };
    const invito = letto.invito;
    if (!invito) return { tipo: "non_valido" };
    if (invito.risposto) return { tipo: "gia_risposto", nome: invito.nome };
    if ((await leggiChiusuraPercorso(db)).chiusoAt) return { tipo: "chiuso" };
    return { tipo: "modulo", nome: invito.nome, conProgetto: invito.conProgetto, seme: invito.id, token: token.trim(), anteprima: false };
  } catch (err) {
    console.error("Sondaggio licei: invito non letto:", err instanceof Error ? err.message : String(err));
    return { tipo: "errore" };
  }
}

export default async function SondaggioPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  const anteprima = q.anteprima === "progetto" || q.anteprima === "1" ? q.anteprima : null;
  const stato: Stato = anteprima
    ? { tipo: "modulo", nome: "", conProgetto: anteprima === "progetto", seme: "anteprima", token: null, anteprima: true }
    : await carica(typeof q.t === "string" ? q.t : null);

  return (
    <>
      <Navbar />
      <main className="vpq-pagina" translate="no">
        <style>{STILE_MODULO}</style>
        <style>{STILE_QUESTIONARIO}</style>
        <style>{STILE_SONDAGGIO}</style>
        <div className="vpq-contenitore">
          {stato.tipo === "modulo" ? (
            <SondaggioForm
              nome={stato.nome}
              conProgetto={stato.conProgetto}
              seme={stato.seme}
              token={stato.token}
              anteprima={stato.anteprima}
            />
          ) : (
            <Avviso stato={stato} />
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

const CONTATTO = <a href="mailto:info@bioergotech.org">info@bioergotech.org</a>;

function Avviso({ stato }: { stato: Exclude<Stato, { tipo: "modulo" }> }) {
  let icona = "fa-link-slash";
  let titolo = "Il link non è valido";
  let testo: React.ReactNode = (
    <>
      Il sondaggio si apre dal pulsante dell&apos;email che hai ricevuto, con il link completo. Se il problema resta, scrivi a{" "}
      {CONTATTO}.
    </>
  );
  if (stato.tipo === "gia_risposto") {
    icona = "fa-check";
    titolo = stato.nome ? `Grazie, ${stato.nome}!` : "Grazie!";
    testo =
      "Le tue risposte sono già arrivate: il sondaggio si compila una volta sola. Ti terremo aggiornato sulle opportunità che costruiremo.";
  } else if (stato.tipo === "chiuso") {
    icona = "fa-lock";
    titolo = "Il sondaggio è chiuso";
    testo = `Il sondaggio si è chiuso ${SONDAGGIO_CHIUDE_LABEL}. Grazie a chi ha risposto.`;
  } else if (stato.tipo === "errore") {
    icona = "fa-triangle-exclamation";
    titolo = "Non riusciamo ad aprire il sondaggio";
    testo = <>Riprova tra qualche minuto con lo stesso link. Se il problema resta, scrivi a {CONTATTO}.</>;
  }
  return (
    <div className="vpq-avviso">
      <span className="icon-circle icon-circle-primary" aria-hidden="true">
        <i className={`fas ${icona}`} />
      </span>
      <h1 className="vpq-avviso-titolo">{titolo}</h1>
      <p className="vpq-avviso-testo">{testo}</p>
    </div>
  );
}
