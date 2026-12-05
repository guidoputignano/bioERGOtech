import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { liceiAdminClient } from "@/lib/eventi/licei-server";
import { Navbar } from "@/components/navbar";
import { idsFascicolo, ordineFascicolo } from "@/lib/eventi/licei-fascicolo";
import { CAMPI_PROGETTO } from "../../content";
import { ADMIN_PATH, FascicoloDocumento, type ProgettoFascicolo } from "./FascicoloDocumento";

/**
 * Il fascicolo anonimo per una seconda lettura dei progetti.
 *
 * Lo staff sceglie i progetti nel pannello («Squadre e progetti») e apre
 * questa pagina, che li impagina per la stampa o per un PDF: chi li legge
 * riceve il documento, non un accesso al sito. Niente nomi di studenti,
 * squadre e scuole, niente link ai materiali; dai testi si tolgono link,
 * email e telefoni (lib/eventi/licei-fascicolo.ts). L'ordine e casuale e
 * stabile, scollegato dalla classifica, e i punteggi dei giudici non ci sono:
 * una seconda lettura vale se e indipendente.
 */

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Seconda lettura dei progetti",
  robots: { index: false, follow: false },
};

function Riservato({ messaggio }: { messaggio: string }) {
  return (
    <>
      <Navbar />
      <div style={{ paddingTop: "110px", minHeight: "70vh" }} className="bg-light-gray">
        <div className="container mx-auto px-6 py-16">
          <div className="card max-w-md mx-auto text-center">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">Fascicolo non disponibile</h1>
            <p className="text-gray-600 mb-6">{messaggio}</p>
            <Link href={ADMIN_PATH} className="btn-primary inline-block">
              Torna al pannello
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

export default async function FascicoloPage({
  searchParams,
}: {
  searchParams: Promise<{ p?: string | string[] }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  let isAdmin = false;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("partnership_level")
      .eq("id", user.id)
      .maybeSingle();
    isAdmin = profile?.partnership_level === "admin";
  }
  if (!isAdmin) {
    return <Riservato messaggio="Questa pagina è riservata allo staff della Fondazione. Accedi con un account admin." />;
  }

  const ids = idsFascicolo((await searchParams).p);
  if (ids.length === 0) {
    return <Riservato messaggio="Nessun progetto scelto. Scegli i progetti dal pannello, in «Squadre e progetti»." />;
  }

  const client = liceiAdminClient();
  if (!client) return <Riservato messaggio="Il database non è raggiungibile in questo momento. Riprova più tardi." />;

  const colonne = ["id", "titolo", "ambito", ...CAMPI_PROGETTO.map((c) => c.campo)].join(", ");
  const { data, error } = await client
    .from("licei_progetti")
    .select(colonne)
    .in("id", ids)
    .eq("stato", "consegnato");
  if (error) return <Riservato messaggio="I progetti non si leggono in questo momento. Riprova più tardi." />;

  const progetti = ordineFascicolo((data ?? []) as unknown as ProgettoFascicolo[]);
  const mancanti = ids.length - progetti.length;
  const oggi = new Date().toLocaleDateString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Europe/Rome",
  });
  return <FascicoloDocumento progetti={progetti} mancanti={mancanti} oggi={oggi} />;
}
