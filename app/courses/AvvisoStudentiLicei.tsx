import Link from "next/link";
import { ISCRIZIONE_PATH } from "@/app/eventi/vivere-piu-a-lungo/licei/content";

/**
 * Per gli studenti dei licei che arrivano senza il link del loro professore.
 *
 * Un account basta per seguire le lezioni, ma senza il codice della scuola il
 * professore non li vede nell'elenco, e loro non possono entrare in una
 * squadra ne iscriversi ai talk. E successo. L'avviso, in italiano perche
 * parla a loro, dice che la registrazione e una sola e che il codice viene
 * subito dopo. `registering`: siamo gia nella pagina di registrazione.
 */
export function AvvisoStudentiLicei({ registering = false }: { registering?: boolean }) {
  return (
    <div
      lang="it"
      style={{
        background: "#E1F5EE",
        borderRadius: 10,
        padding: "12px 14px",
        fontSize: 14,
        color: "#1A2332",
        lineHeight: 1.6,
        textAlign: "left",
      }}
    >
      <strong>Studente di un liceo del percorso «Biotecnologie e Intelligenza Artificiale»?</strong>{" "}
      {registering ? (
        <>
          Registrati qui: subito dopo inserisci il codice della tua scuola, così il tuo professore ti trova
          nel suo elenco.
        </>
      ) : (
        <>
          Dopo la registrazione inserisci il codice della tua scuola, così il tuo professore ti trova nel suo
          elenco.{" "}
          <Link href={ISCRIZIONE_PATH} style={{ color: "#1A2332", fontWeight: 600, textDecoration: "underline" }}>
            Registrati e aggiungi il codice
          </Link>
          .
        </>
      )}{" "}
      Se ti sei già iscritto, accedi con la stessa email.
    </div>
  );
}
