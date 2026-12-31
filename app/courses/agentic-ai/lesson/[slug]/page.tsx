import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { COURSE_LESSONS } from "../../../course-data";
import LessonPageClient from "./LessonPageClient";
import { studenteLiceiConfermato } from "@/lib/eventi/licei-server";
import { candidatoUniversitaConfermato } from "@/lib/eventi/universita-server";
import {
  StudenteConsole,
  type SezioneStudente,
} from "@/app/eventi/vivere-piu-a-lungo/licei/studente/StudenteConsole";
import {
  StudenteUniversitaConsole,
  type SezioneStudenteUniversita,
} from "@/app/eventi/vivere-piu-a-lungo/universita/studente/StudenteUniversitaConsole";
import Link from "next/link";
import {
  LICEI,
  STUDENTE_PATH as LICEI_STUDENTE_PATH,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import {
  UNIVERSITA,
  STUDENTE_PATH as UNIVERSITA_STUDENTE_PATH,
} from "@/app/eventi/vivere-piu-a-lungo/universita/content";
import { JsonLd, breadcrumbs } from "@/components/json-ld";
import { lessonLd } from "../../course-ld";

interface Props {
  params: Promise<{ slug: string }>;
}

/**
 * Le due lezioni a cui il percorso licei attacca qualcosa di suo.
 *
 * La squadra sta alla 4.4 perche e la lezione che chiede di formarla, e la
 * consegna sta alla chiusura perche e l'ultima cosa che si fa. Metterle
 * altrove, o solo in una pagina a parte, significa chiedere a uno studente
 * di sedici anni di ricordarsi un indirizzo nel momento esatto in cui la
 * lezione gli dice di fare una cosa diversa.
 */
const LEZIONI_LICEI: Record<string, { sezione: SezioneStudente; titolo: string; sottotitolo: string }> = {
  "lesson-4-4": {
    sezione: "squadra",
    titolo: "La tua squadra",
    // Il Brief della lezione non si carica: degli studenti hanno cercato
    // dove allegarlo e non l'hanno trovato. I materiali del progetto sono un
    // link, non un file (README del percorso, "Il modulo di consegna").
    sottotitolo:
      "Questa lezione ti chiede di formare la squadra. Puoi farlo da qui, senza andare da nessuna parte. Il Brief non si carica come file: scrivetelo in un documento condiviso. È la base del progetto che consegnerete dalla vostra area, dove potrete aggiungere il link al documento.",
  },
  "course-closing": {
    sezione: "progetto",
    titolo: "Consegna il progetto",
    sottotitolo:
      // Senza "la Commissione leggera": vale anche per la scuola con la
      // consegna tardiva, il cui progetto non va ai giudici.
      "È l'ultimo passo del percorso. Quello che consegnate qui è il progetto della vostra squadra, e dopo non si tocca più.",
  },
};

/**
 * Le stesse due lezioni, per il percorso universitario.
 *
 * E' una mappa separata e non una colonna in piu su quella dei licei: le
 * sezioni sono di due console diverse, i testi si rivolgono a persone
 * diverse, e alla 4.4 l'universitario ha una cosa in piu da fare che il
 * liceale non ha, cioe cercarsi i compagni in bacheca. Fonderle
 * significherebbe un tipo con due meta facoltative e un ramo in ogni punto
 * che lo legge.
 *
 * Le due mappe non possono scattare insieme: nessuno e allo stesso tempo un
 * iscritto confermato dei licei e un candidato confermato universitario, e
 * se per un errore di dati lo fosse, l'ordine sotto decide, con i licei
 * prima.
 */
const LEZIONI_UNIVERSITA: Record<
  string,
  { sezione: SezioneStudenteUniversita[]; titolo: string; sottotitolo: string }
> = {
  "lesson-4-4": {
    // Due sezioni e non una: il sottotitolo qui sotto promette la bacheca, e
    // con la sola "squadra" restavano visibili le due strade che danno per
    // scontato di conoscere gia qualcuno. Chi arriva solo non e un caso
    // limite di questo percorso, e il caso normale.
    sezione: ["squadra", "board"],
    titolo: "La tua squadra",
    sottotitolo:
      "Questa lezione ti chiede di formare la squadra. Puoi farlo da qui: crea la tua e passa il codice a chi conosci, oppure cerca compagni in bacheca.",
  },
  "course-closing": {
    sezione: ["progetto"],
    titolo: "Consegna il progetto",
    sottotitolo:
      "È l'ultimo passo del percorso. Quello che consegnate qui è quello che la Commissione leggerà, e dopo non si tocca più.",
  },
};

export async function generateStaticParams() {
  return COURSE_LESSONS.filter((l) => l.slug !== "introduction").map((l) => ({
    slug: l.slug,
  }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const lesson = COURSE_LESSONS.find((l) => l.slug === slug);
  if (!lesson) return { title: "Lesson | bioERGOtech" };
  return {
    title: `${lesson.number}: ${lesson.title} | bioERGOtech`,
    // The lesson data already carries a written description. It was going to
    // waste while every lesson inherited the site default.
    description: lesson.description,
    alternates: { canonical: `/courses/agentic-ai/lesson/${lesson.slug}` },
    openGraph: {
      title: `${lesson.number}: ${lesson.title}`,
      description: lesson.description,
      url: `https://www.bioergotech.org/courses/agentic-ai/lesson/${lesson.slug}`,
    },
  };
}

/**
 * La riga sui mentor in fondo ai riquadri del percorso.
 *
 * La squadra e la consegna sono i due momenti in cui un parere serve davvero,
 * e i mentor stanno nell'area, non qui: la console incorporata mostra solo la
 * sezione che la lezione chiede. Il link porta dritto al riquadro (`#mentor`,
 * vedi `MentorElenco`). Non costa niente: chi vede il riquadro e gia stato
 * verificato come iscritto confermato.
 */
function RimandoMentor({ area }: { area: string }) {
  return (
    <p
      style={{
        fontSize: 13.5,
        color: "#5A6B85",
        lineHeight: 1.6,
        margin: "18px 0 0",
        paddingTop: 14,
        borderTop: "1px solid #E2E8F0",
      }}
    >
      Ti serve un parere sul progetto?{" "}
      <Link href={`${area}#mentor`} className="text-link" style={{ fontWeight: 700 }}>
        Chiedi a un mentor
      </Link>
      : l&apos;elenco con i contatti è nella tua area.
    </p>
  );
}

/**
 * Il riquadro del bando dentro la lezione.
 *
 * Si presenta per quello che e, invece di confondersi con il contenuto del
 * corso: il corso e in inglese e aperto a chiunque, questo pezzo e in
 * italiano e riguarda un bando a cui lo studente ha aderito tramite la sua
 * scuola. Fingere che siano la stessa cosa confonderebbe entrambi i pubblici.
 */
function RiquadroLicei({
  sezione,
  titolo,
  sottotitolo,
}: {
  sezione: SezioneStudente;
  titolo: string;
  sottotitolo: string;
}) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #E2E8F0",
        borderTop: "3px solid #2EC4B6",
        borderRadius: 14,
        padding: 24,
        marginTop: 24,
        boxShadow: "0 1px 3px rgba(16,24,40,0.06)",
      }}
    >
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "#1A2332",
          marginBottom: 8,
        }}
      >
        Percorso istituti superiori . {LICEI.titolo}
      </div>
      <h2
        style={{
          fontFamily: "var(--font-sans), sans-serif",
          fontSize: 20,
          fontWeight: 700,
          color: "#1A2B4A",
          margin: "0 0 6px",
        }}
      >
        {titolo}
      </h2>
      <p style={{ fontSize: 14, color: "#5A6B85", margin: "0 0 20px", lineHeight: 1.6 }}>
        {sottotitolo}
      </p>
      <StudenteConsole sezione={sezione} intestazione={false} />
      <RimandoMentor area={LICEI_STUDENTE_PATH} />
    </div>
  );
}

/**
 * Il riquadro del percorso universitario dentro la lezione.
 *
 * Stesso ragionamento del gemello dei licei: si presenta per quello che e,
 * invece di confondersi con il contenuto del corso. Il corso e in inglese e
 * aperto a chiunque, questo pezzo e in italiano e riguarda un percorso a cui
 * la persona si e candidata.
 */
function RiquadroUniversita({
  sezione,
  titolo,
  sottotitolo,
}: {
  sezione: SezioneStudenteUniversita[];
  titolo: string;
  sottotitolo: string;
}) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #E2E8F0",
        borderTop: "3px solid #2EC4B6",
        borderRadius: 14,
        padding: 24,
        marginTop: 24,
        boxShadow: "0 1px 3px rgba(16,24,40,0.06)",
      }}
    >
      <div
        style={{
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          color: "#1A2332",
          marginBottom: 8,
        }}
      >
        Percorso universitario . {UNIVERSITA.titolo}
      </div>
      <h2
        style={{
          fontFamily: "var(--font-sans), sans-serif",
          fontSize: 20,
          fontWeight: 700,
          color: "#1A2B4A",
          margin: "0 0 6px",
        }}
      >
        {titolo}
      </h2>
      <p style={{ fontSize: 14, color: "#5A6B85", margin: "0 0 20px", lineHeight: 1.6 }}>
        {sottotitolo}
      </p>
      <StudenteUniversitaConsole sezione={sezione} intestazione={false} />
      <RimandoMentor area={UNIVERSITA_STUDENTE_PATH} />
    </div>
  );
}

/**
 * The markup for one lesson, emitted on every branch.
 *
 * It has to go on the logged out branch too. That branch is the one a crawler
 * actually gets, and it is the one where the sign-in gate needs declaring.
 */
function LessonSchema({ lesson }: { lesson: (typeof COURSE_LESSONS)[number] }) {
  return (
    <>
      <JsonLd data={lessonLd(lesson)} />
      <JsonLd
        data={breadcrumbs([
          // The trail starts at the course, not at /courses. /courses is only
          // a redirect, and a crumb pointing at a redirect sends a crawler
          // one hop for nothing.
          { name: "Agentic AI Course", path: "/courses/agentic-ai" },
          {
            name: `${lesson.number}: ${lesson.title}`,
            path: `/courses/agentic-ai/lesson/${lesson.slug}`,
          },
        ])}
      />
    </>
  );
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;

  const lesson = COURSE_LESSONS.find((l) => l.slug === slug);
  if (!lesson) redirect("/courses/agentic-ai");

  // Free lessons are publicly accessible
  if (lesson.free) {
    return (
      <>
        <LessonSchema lesson={lesson} />
        <LessonPageClient lesson={lesson} isAuthenticated={false} />
      </>
    );
  }

  // Gated lessons: check Supabase session server-side
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    // Not logged in: render lesson with gate modal open
    return (
      <>
        <LessonSchema lesson={lesson} />
        <LessonPageClient lesson={lesson} isAuthenticated={false} gateOpen />
      </>
    );
  }

  // Il riquadro del bando compare solo sulle due lezioni interessate e solo a
  // chi e iscritto e confermato. Il controllo si fa qui, lato server, cosi a
  // chi segue il corso per conto suo non compare e sparisce niente.
  //
  // I due percorsi si interrogano solo se la lezione ha davvero qualcosa da
  // attaccare, e l'universitario solo se il liceale non ha gia risposto di
  // si: sono due query in piu su ogni lezione, e su una pagina che legge
  // chiunque non si pagano per un riquadro che non comparira.
  const licei = LEZIONI_LICEI[slug];
  const universita = LEZIONI_UNIVERSITA[slug];
  const mostraLicei = licei ? await studenteLiceiConfermato() : false;
  const mostraUniversita =
    !mostraLicei && universita ? await candidatoUniversitaConfermato() : false;

  return (
    <>
      <LessonSchema lesson={lesson} />
      <LessonPageClient
        lesson={lesson}
        isAuthenticated={true}
        extra={
          mostraLicei && licei ? (
            <RiquadroLicei
              sezione={licei.sezione}
              titolo={licei.titolo}
              sottotitolo={licei.sottotitolo}
            />
          ) : mostraUniversita && universita ? (
            <RiquadroUniversita
              sezione={universita.sezione}
              titolo={universita.titolo}
              sottotitolo={universita.sottotitolo}
            />
          ) : undefined
        }
      />
    </>
  );
}
