import { permanentRedirect } from "next/navigation";
import { MENTOR_PATH } from "../content";

/**
 * L'elenco dei mentor stava qui, ed e a questo indirizzo che lo trovano i
 * motori, le email gia mandate e i link delle scuole. Ora ha una pagina sua,
 * fuori dall'evento (`app/mentors/page.tsx`): questa rimanda per sempre (308).
 * Il modulo di candidatura non si e mosso, e in `candidatura/`.
 */
export default function MentorElencoSpostatoPage() {
  permanentRedirect(MENTOR_PATH);
}
