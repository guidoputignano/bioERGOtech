import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import { EditorialPage } from "@/components/site/editorial-page";
import s from "@/components/site/editorial.module.css";
import { MentorForm } from "../MentorForm";
import { EVENT } from "../../../content";
import {
  CONTATTI_UNIVERSITA,
  EVENT_SLUG,
  MENTOR,
  MENTOR_CANDIDATURA_PATH,
  MENTOR_COSA_CHIEDIAMO,
  MENTOR_NOTA_APPROVAZIONE,
  MENTOR_PATH,
  SITE_URL,
  UNIVERSITA,
  UNIVERSITA_PATH,
} from "../../content";
import { LINEE_GUIDA_MENTOR_PATH } from "../../../linee-guida-mentor/content";
import m from "../modulo.module.css";

/**
 * Il modulo di candidatura a mentor, su una pagina sua.
 *
 * Sta fuori dall'elenco e non in fondo a quella pagina perche i due lettori
 * sono diversi: chi apre l'elenco sta guardando chi c'e, chi apre questa ha
 * gia deciso di proporsi. Una pagina sola costringerebbe il secondo a
 * scorrere venti schede per arrivare al modulo, e darebbe al primo un modulo
 * che non ha chiesto.
 *
 * La pagina e statica di proposito, a differenza dell'elenco. Non legge
 * l'elenco dei mentor e non dipende dalle fasi del percorso: la rotta che
 * riceve la candidatura non ha nessun cancello, perche l'art. 4 fissa una
 * finestra per gli studenti mentre l'art. 5 mette il mentoring lungo tutto il
 * percorso, e un ricercatore che scopre l'iniziativa a fase avanzata resta
 * utile. Se un giorno il cancello arrivasse sulla rotta, questa pagina
 * dovrebbe chiudersi di conseguenza e tornare dinamica.
 */

export const metadata: Metadata = {
  title: `Candidarsi come mentor . Percorso universitario . Fondazione bioERGOtech`,
  description:
    "Il modulo per proporsi come mentor del percorso universitario su biotecnologie e intelligenza artificiale. Aperto a ricercatori, docenti, clinici, professionisti e persone che lavorano nell'innovazione.",
  alternates: { canonical: MENTOR_CANDIDATURA_PATH },
  openGraph: {
    title: "Candidarsi come mentor . Percorso universitario",
    description: MENTOR.sottotitolo,
    url: `${SITE_URL}${MENTOR_CANDIDATURA_PATH}`,
    images: [{ url: EVENT.ogImage }],
    type: "website",
  },
};

export default function CandidaturaMentorPage() {
  return (
    <EditorialPage>
      {/* La stessa briciola dell'elenco con un anello in piu. Anche qui
          nessun nodo Person: questa pagina non descrive nessuno, raccoglie
          soltanto. */}
      <JsonLd
        data={breadcrumbs([
          { name: EVENT.titolo, path: `/eventi/${EVENT_SLUG}` },
          { name: UNIVERSITA.titolo, path: UNIVERSITA_PATH },
          { name: MENTOR.titolo, path: MENTOR_PATH },
          { name: "Candidarsi come mentor", path: MENTOR_CANDIDATURA_PATH },
        ])}
      />

      <section className={`${s.bandSoft} ${m.pagina}`} lang="it">
        <div className={`${s.wrap} ${m.colonne}`}>
          <div className={m.intro}>
            <p className={`${s.eyebrow} ${s.eyebrowRule}`}>{MENTOR.occhiello}</p>
            <h1 className={m.titolo}>Candidarsi come mentor</h1>
            <p className={s.lead}>{MENTOR.sottotitolo}</p>

            {/* Le quattro cose che chiediamo, in forma corta e prima del
                modulo: servono a far decidere in dieci secondi se vale la
                pena compilare, non a essere lette una per una. */}
            <ul className={m.patti}>
              {MENTOR_COSA_CHIEDIAMO.map((c) => (
                <li key={c.titolo}>{c.titolo}</li>
              ))}
            </ul>

            <p className={m.testo}>
              Il percorso lo prevede il bando: l&apos;art. 3 affida le attività al supporto di
              ricercatori, docenti, esperti e professionisti, e l&apos;art. 5 mette il mentoring fra
              le cose che il progetto offre ai team. I mentor sono a disposizione di tutto il
              percorso, studenti dei licei e studenti universitari, e accettano le{" "}
              <Link href={LINEE_GUIDA_MENTOR_PATH} className={s.link}>
                linee guida per i mentor
              </Link>
              . Compilare richiede qualche minuto.{" "}
              <Link href={MENTOR_PATH} className={s.link}>
                Chi c&apos;è già è in elenco qui
              </Link>
              .
            </p>
          </div>

          <div>
            <MentorForm />

            {/* L'avviso sull'approvazione sta dopo il modulo e non prima: e
                la cosa giusta da sapere una volta inviato, e in cima
                scoraggerebbe proprio chi non sa di essere il profilo che
                serve. */}
            <p className={m.nota}>{MENTOR_NOTA_APPROVAZIONE}</p>

            <p className={m.testo}>
              È uno studente e cerca il percorso?{" "}
              <Link href={UNIVERSITA_PATH} className={s.link}>
                Il bando è qui
              </Link>
              . Per qualsiasi dubbio: {CONTATTI_UNIVERSITA.fondazione.email}
            </p>
          </div>
        </div>
      </section>
    </EditorialPage>
  );
}
