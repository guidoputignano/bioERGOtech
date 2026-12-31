import Link from "next/link";
import { ISCRIZIONE_PATH } from "@/app/eventi/vivere-piu-a-lungo/licei/content";

/**
 * Per gli studenti dei licei che arrivano senza il link del loro professore.
 *
 * Un account basta per seguire le lezioni, ma senza il codice della scuola il
 * professore non li vede nell'elenco, e loro non possono entrare in una
 * squadra ne iscriversi ai talk. E successo. L'avviso, in italiano perche
 * parla a loro, dice che la registrazione e una sola e dove va il codice.
 * `registering`: siamo gia nella pagina di registrazione, e dopo si arriva al
 * passo del codice ("step") oppure a My space o al corso ("space").
 */
export function AvvisoStudentiLicei({ registering }: { registering?: "step" | "space" }) {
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
          {registering === "step"
            ? "Registrati qui: subito dopo inserisci il codice della tua scuola"
            : "Registrati qui, poi inserisci il codice della tua scuola in My space, alla voce «Have a school code?»"}
          , così il tuo professore ti trova nel suo elenco.
        </>
      ) : (
        <>
          Dopo la registrazione inserisci il codice della tua scuola, così il tuo professore ti trova nel suo
          elenco.{" "}
          <Link href={ISCRIZIONE_PATH} className="text-link" style={{ fontWeight: 600 }}>
            Registrati e aggiungi il codice
          </Link>
          .
        </>
      )}{" "}
      Se ti sei già iscritto, accedi con la stessa email.
    </div>
  );
}
