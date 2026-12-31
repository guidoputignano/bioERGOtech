import { redirect } from "next/navigation";
import { joinPath } from "@/lib/auth/join";

export const dynamic = "force-dynamic";

/**
 * Il vecchio modulo di iscrizione con il codice della scuola. Ora ci si
 * registra come tutti e chi arriva con il codice lo trova subito dopo, in `app/auth/join`: qui
 * resta l'indirizzo, che e su circolari, email e QR gia in giro, con
 * ?codice=LIC-XXXXXXXX o ?code=. Iscrizioni chiuse e anteprima dello staff le
 * gestisce la pagina di arrivo.
 */
export default async function IscrizionePage({
  searchParams,
}: {
  searchParams: Promise<{ codice?: string | string[]; code?: string | string[] }>;
}) {
  const { codice, code } = await searchParams;
  const valore = codice ?? code;
  redirect(joinPath(Array.isArray(valore) ? valore[0] : valore));
}
