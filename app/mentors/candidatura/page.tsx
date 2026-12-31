import { permanentRedirect } from "next/navigation";
import { MENTOR_CANDIDATURA_PATH } from "@/app/eventi/vivere-piu-a-lungo/universita/content";

/**
 * L'elenco dei mentor sta in /mentors, il modulo di candidatura e rimasto
 * sotto il percorso universitario. Chi lo cerca accanto all'elenco arriva
 * qui, e viene rimandato per sempre (308) al modulo.
 */
export default function MentorCandidaturaAliasPage() {
  permanentRedirect(MENTOR_CANDIDATURA_PATH);
}
