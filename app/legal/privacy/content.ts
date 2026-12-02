/**
 * Testi dell'informativa privacy, in inglese e in italiano.
 *
 * Stanno in un modulo solo e non in due pagine perche due informative
 * mantenute a mano divergono, e un'informativa che dice due cose diverse in
 * due lingue e peggio di un'informativa in una lingua sola. Le due pagine
 * (`/legal/privacy` e `/legal/informativa-privacy`) rendono la stessa
 * struttura con testi diversi: se si aggiunge una sezione, il TypeScript
 * obbliga ad aggiungerla in entrambe.
 *
 * La versione italiana esiste perche i moduli che rimandano qui sono in
 * italiano e si rivolgono a scuole, a studenti in larga parte minorenni e
 * alle loro famiglie. Un consenso informato raccolto in italiano che rimanda
 * a un documento in inglese e informato solo a meta.
 */

export type Lingua = "en" | "it";

export type GruppoDati = { titolo: string; voci: string[] };
export type RigaFinalita = { finalita: string; base: string };

/**
 * Una categoria di dati e per quanto la si conserva.
 *
 * `periodo: null` non e una dimenticanza ed e reso in pagina in modo
 * esplicito: significa che il termine non e ancora stato deciso, e al suo
 * posto compare il criterio, che l'art. 13 GDPR accetta in alternativa al
 * periodo. Appena la Fondazione fissa i termini si scrive qui la stringa e
 * la pagina cambia da sola, in tutte e due le lingue.
 *
 * TODO: definire i termini di conservazione delle sette categorie che oggi
 * hanno `periodo: null`. Sono una decisione della Fondazione, non un
 * dettaglio tecnico, e non vanno inventati.
 */
export type RigaConservazione = { categoria: string; periodo: string | null };

export type Informativa = {
  titoloPagina: string;
  descrizionePagina: string;
  titolo: string;
  aggiornamento: string;
  /** Rimando all'altra lingua, in cima alla pagina. */
  altraLingua: { etichetta: string; href: string };

  titolare: { h: string; intro: string };
  raccolta: { h: string; intro: string; gruppi: GruppoDati[] };
  finalita: { h: string; colFinalita: string; colBase: string; righe: RigaFinalita[]; nota: string };
  conservazione: { h: string; intro: string; righe: RigaConservazione[]; senzaTermine: string };
  condivisione: { h: string; intro: string; voci: string[]; nota: string };
  trasferimenti: { h: string; testo: string };
  diritti: { h: string; intro: string; voci: { diritto: string; desc: string }[]; nota: string };
  sicurezza: { h: string; testo: string };
  minori: { h: string; paragrafi: string[] };
  aggiornamenti: { h: string; testo: string };
  autorita: { h: string; intro: string };
  cookie: string;
  cookieHref: string;
};

/* ── Inglese ──────────────────────────────────────────────────────────── */

const EN: Informativa = {
  titoloPagina: "Privacy Policy",
  descrizionePagina: "Privacy Policy for the bioERGOtech Foundation website.",
  titolo: "Privacy Policy",
  aggiornamento: "Last updated: December 2026",
  altraLingua: { etichetta: "Leggi questa informativa in italiano", href: "/legal/informativa-privacy" },

  titolare: {
    h: "1. Data Controller",
    intro: "The data controller responsible for your personal data is:",
  },

  raccolta: {
    h: "2. What Data We Collect",
    intro:
      "We collect the following categories of personal data depending on how you interact with our website:",
    gruppi: [
      {
        titolo: "Membership Applications",
        voci: [
          "Full name and job title",
          "Email address",
          "Organisation name, type, website",
          "Country and city",
          "Scientific areas of interest",
          "Statement of what you bring to and seek from the ecosystem",
        ],
      },
      {
        titolo: "Member Portal Accounts",
        voci: [
          "Email address and encrypted password",
          "Full name and organisation details",
          "Partnership level and access permissions",
          "Login timestamps and session data",
        ],
      },
      {
        titolo: "Schools Joining an Educational Programme",
        voci: [
          "Name of the institute, its ministerial code, town and province",
          "Institute email address and website, and the head teacher's name",
          "Referring teacher: name, surname, email, telephone and subject taught",
          "Number of students the institute expects to involve, by year of study, and the classes concerned",
          "Expected attendance at the closing event, and any notes the institute adds",
          "The commitments and declarations ticked when joining, recorded with their wording and timestamp",
        ],
      },
      {
        titolo: "Students Enrolled in an Educational Programme",
        voci: [
          "Name, surname and contact email",
          "Class and year of study",
          "The institute the student belongs to, and the team they join",
          "Reflections submitted at the end of each lesson, and the project the team submits",
          "The declaration of being at least 14 and the acceptance of the privacy notice and of the participation rules, recorded with their wording and timestamp",
        ],
      },
      {
        titolo: "Applications to Our Calls",
        voci: [
          "Contact person: name, surname, role, email and telephone",
          "The project or organisation described in the application, and any links to material the applicant chooses to share",
          "For the university call: university, degree course, level of study and areas of interest",
          "For the startup call: legal form, VAT number, incorporation date, country and city, and the funding and traction figures the applicant reports",
          "The declarations and consents given, recorded with their wording and timestamp",
        ],
      },
      {
        titolo: "Participants in the University Programme",
        voci: [
          "The account created when the application is submitted, which gives access to the course and to the programme area",
          "Reflections submitted at the end of each lesson, and therefore how far through the course the participant has got",
          "The team they join, the role they hold in it, and the join requests they send or receive",
          "The project the team submits, and the links to material they choose to share",
          "Registrations for the expert talks, linked to their account",
          "If they choose to appear on the board of participants looking for a team: name, surname, university, degree course, discipline and the note they write. The board is visible only to confirmed participants of the programme, it is not public and it is not indexed. This consent is optional and can be withdrawn at any time, and the email address never appears there",
          "The scores and notes the evaluation committee records on the submitted project",
        ],
      },
      {
        titolo: "Mentor Applications",
        voci: [
          "Name, surname, email and optional telephone number, which stays internal and is never published",
          "Role, university, institution or company, disciplines, profile, expertise and declared availability",
          "Any links to a personal website or a professional profile",
          "The outcome of the application and the teams the mentor is paired with, if any",
          "Consent to publish the profile on the public mentors page, which is optional and separate: one can be a mentor without appearing on the page, and the consent can be withdrawn at any time",
          "If the mentor provides one, a professional contact (email or contact page) for students. It is shown only to signed-in participants of the programme, from secondary schools and universities, and only after the mentor has accepted the mentor guidelines, together with the date and text of that acceptance. It never appears on the public page",
        ],
      },
      {
        titolo: "Volunteer Applications",
        voci: [
          "Name, surname, email address and an optional telephone number",
          "Who the applicant is (student, teacher, researcher or professional), their school, university or organisation if they give one, the areas they would like to help with, the time they could offer and a short note on why",
          "The declaration of being at least 18 years old, and the date and text of the consent given",
          "How the applicant reached the form (the event QR code, an email or the website) and the outcome of the application",
        ],
      },
      {
        titolo: "Registrations for Our Events",
        voci: [
          "Name, surname and email address, and an optional telephone number",
          "The days chosen, the category of participant and, where relevant, the school, class, institution, organisation or startup",
          "Any note the participant adds",
          "A unique registration code, the ticket with its QR code, and the check-in at the entrance (whether and when attendance was recorded)",
          "For each day, whether the place is confirmed or on the waiting list",
          "The acceptance of the privacy notice with its timestamp and, if given, the optional consent to receive news from the Foundation, recorded with its wording and timestamp",
        ],
      },
      {
        titolo: "Class Bookings for Our Events",
        voci: [
          "For the teacher who books: name, surname, email address and a telephone number to be reached on the day of the event",
          "The school, its municipality and the class, and the number of students and accompanying teachers. We collect no data about the students: only how many they are",
          "The days chosen and, for each day, whether the class is confirmed or on the waiting list, any seating area assigned by our staff, and how many people of the class were recorded at the entrance",
          "Any note the teacher adds",
          "A unique booking code with its QR code, which the teacher shows at the entrance",
          "For schools taking part in our secondary school programme, the link between the booking and the school's participation",
          "The acceptance of the privacy notice, with its wording and timestamp",
        ],
      },
      {
        titolo: "Website Usage",
        voci: [
          "IP address and browser type (anonymised where possible)",
          "Pages visited and time spent",
          "Referring website or search query",
          "Cookie preferences",
        ],
      },
    ],
  },

  finalita: {
    h: "3. How We Use Your Data",
    colFinalita: "Purpose",
    colBase: "Legal Basis",
    righe: [
      { finalita: "Processing membership applications", base: "Legitimate interest / Pre-contractual steps" },
      { finalita: "Providing Member Portal access", base: "Performance of a contract" },
      { finalita: "Sending application status updates", base: "Legitimate interest" },
      { finalita: "Assessing and confirming a school's participation", base: "Legitimate interest / Pre-contractual steps" },
      { finalita: "Enrolling students and giving them access to the course", base: "Consent, and performance of the programme the school has joined" },
      { finalita: "Recording course work, teams and project submissions, and assessing them", base: "Legitimate interest in running and judging the programme" },
      { finalita: "Registering finalists for the closing event", base: "Legitimate interest" },
      { finalita: "Processing applications to our calls", base: "Consent / Pre-contractual steps" },
      { finalita: "Creating the account that gives access to the course and the programme area", base: "Performance of the programme the applicant asked to join" },
      { finalita: "Showing who is looking for a team on the board, to other participants only", base: "Consent, optional and withdrawable" },
      { finalita: "Running teams, join requests and mentor pairing", base: "Legitimate interest in running the programme" },
      { finalita: "Collecting and assessing mentor applications", base: "Consent / Pre-contractual steps" },
      { finalita: "Publishing a mentor profile on the public page", base: "Consent, optional and withdrawable" },
      { finalita: "Collecting and assessing volunteer applications and contacting applicants", base: "Consent / Pre-contractual steps" },
      { finalita: "Managing registrations for our events: confirmation, waiting list, the ticket with QR code and check-in at the entrance", base: "Performance of the registration requested by the participant" },
      { finalita: "Sending service messages and reminders about an event the participant has registered for", base: "Performance of the registration requested by the participant / Legitimate interest" },
      { finalita: "Creating or linking the Member Portal account that comes with an event registration", base: "Performance of the registration requested by the participant" },
      { finalita: "Managing class bookings for our events: confirmation, waiting list, the class QR code and check-in at the entrance", base: "Performance of the booking requested by the teacher" },
      { finalita: "Sending the teacher service messages and reminders about the class booking", base: "Performance of the booking requested by the teacher / Legitimate interest" },
      { finalita: "Inviting the referring teachers of the schools in our secondary school programme to book their classes for the event", base: "Legitimate interest" },
      { finalita: "Sending news about the Foundation's initiatives to participants who ask for it when registering", base: "Consent, optional and withdrawable" },
      { finalita: "Sending platform notifications", base: "Consent / Legitimate interest" },
      { finalita: "Improving website performance", base: "Consent (analytics cookies)" },
      { finalita: "Complying with legal obligations", base: "Legal obligation" },
    ],
    nota:
      "Where processing is based on consent, you may withdraw it at any time, and withdrawal does not affect the lawfulness of processing carried out before it.",
  },

  conservazione: {
    h: "4. Data Retention",
    intro:
      "We retain your personal data only for as long as necessary for the purposes described in this policy:",
    righe: [
      { categoria: "Membership applications", periodo: "Retained for 2 years from the date of submission, or until you request deletion." },
      { categoria: "Member Portal accounts", periodo: "Retained for the duration of your membership plus 1 year after account closure." },
      { categoria: "Website analytics", periodo: "Aggregated data retained for up to 26 months." },
      { categoria: "Email communications", periodo: "Retained for up to 3 years for record-keeping purposes." },
      { categoria: "Records of schools joining a programme", periodo: null },
      { categoria: "Student enrolment records", periodo: null },
      { categoria: "Course work, teams and project submissions", periodo: null },
      { categoria: "Applications to our calls", periodo: null },
      { categoria: "Event registrations and check-in records", periodo: null },
      { categoria: "Class bookings for events and their check-in records", periodo: null },
      { categoria: "Volunteer applications", periodo: null },
    ],
    senzaTermine:
      "A fixed period is being defined. Until it is set, the data is kept only for as long as the purposes described above require, and is deleted on request.",
  },

  condivisione: {
    h: "5. Data Sharing",
    intro:
      "We do not sell your personal data. We share data only with trusted service providers who process it on our behalf:",
    voci: [
      "Supabase (Supabase Pte. Ltd.). Database and authentication hosting",
      "Vercel Inc. Website hosting and deployment",
      "Resend. Delivery of the transactional emails described in this policy",
      "Google Ireland Ltd and Google LLC. Google Analytics and Google Ads, only with your cookie consent (see the Cookie Policy); maps and productivity tools (Google for Nonprofits)",
    ],
    nota:
      "All third-party processors are bound by Data Processing Agreements and are required to process data only as instructed by us. The members of the assessment panel for our calls and programmes see the submitted projects in order to score them, and are bound to confidentiality. Students' names are not disclosed to them.",
  },

  trasferimenti: {
    h: "6. International Transfers",
    testo:
      "Some of our service providers are based outside the European Economic Area (EEA). Where data is transferred outside the EEA, we ensure appropriate safeguards are in place: the EU-US Data Privacy Framework for certified providers, or the Standard Contractual Clauses approved by the European Commission included in our providers' data processing agreements.",
  },

  diritti: {
    h: "7. Your Rights",
    intro: "Under GDPR and Italian data protection law, you have the following rights:",
    voci: [
      { diritto: "Right of Access", desc: "Request a copy of the personal data we hold about you." },
      { diritto: "Right to Rectification", desc: "Request correction of inaccurate or incomplete data." },
      { diritto: "Right to Erasure", desc: "Request deletion of your personal data ('right to be forgotten')." },
      { diritto: "Right to Restriction", desc: "Request that we limit how we use your data." },
      { diritto: "Right to Portability", desc: "Receive your data in a structured, machine-readable format." },
      { diritto: "Right to Object", desc: "Object to processing based on legitimate interests." },
      { diritto: "Right to Withdraw Consent", desc: "Withdraw consent at any time where processing is consent-based." },
      { diritto: "Right to Complain", desc: "Lodge a complaint with the Italian Data Protection Authority (Garante)." },
    ],
    nota: "To exercise any of these rights, contact us at info@bioergotech.org. We will respond within 30 days.",
  },

  sicurezza: {
    h: "8. Security",
    testo:
      "We implement appropriate technical and organisational measures to protect your personal data against unauthorised access, alteration, disclosure, or destruction. These include encrypted data transmission (HTTPS), password hashing, and role-based access controls within the Member Portal and the programme consoles.",
  },

  minori: {
    h: "9. Minors",
    paragrafi: [
      "Our website and services are not directed at children under the age of 14, and we do not knowingly collect their personal data. If you believe a child under 14 has provided us with personal data, please contact us and we will delete it promptly.",
      "Some of our educational programmes are addressed to secondary school students, who may be minors aged 14 or over. Students aged 14 or over enrol and consent themselves, as Italian law allows for online services (Art. 2-quinquies of the Italian Data Protection Code); their school appoints a referring teacher who confirms the enrolment, and does not collect consents on our behalf. In those cases we process only what the programme needs: the school code, name, surname, class, year of study and contact email. We do not collect dates of birth, tax codes, identity documents or parents' contact details. Before a student appears in photographs or recordings of our events, a separate choice is always requested on a form kept by the school and signed by a parent for students under 18. Full details are in the programme's own privacy notices for students and for schools. Parents and guardians may exercise the rights described above on behalf of their child by writing to the address at the end of this policy.",
      "Taking part in the programme also means following an online course, which requires an account. Alongside the data listed above we therefore keep the work the student submits during the course: the reflection that closes each lesson, the team they belong to and the project the team submits. The teachers of the school who follow the programme see how far their own students have got and read the reflections and questions they submit in the lessons, so that the school can follow them. The assessment panel sees the projects without the names of the students who wrote them.",
    ],
  },

  aggiornamenti: {
    h: "10. Updates to This Policy",
    testo:
      "We may update this Privacy Policy from time to time. The date at the top of this page indicates when it was last revised. We will notify registered members of any significant changes by email.",
  },

  autorita: {
    h: "11. Supervisory Authority",
    intro: "You have the right to lodge a complaint with the Italian Data Protection Authority:",
  },

  cookie: "View our Cookie Policy",
  cookieHref: "/cookie-policy",
};

/* ── Italiano ─────────────────────────────────────────────────────────── */

const IT: Informativa = {
  titoloPagina: "Informativa sulla privacy",
  descrizionePagina: "Informativa sul trattamento dei dati personali del sito della Fondazione bioERGOtech.",
  titolo: "Informativa sulla privacy",
  aggiornamento: "Ultimo aggiornamento: dicembre 2026",
  altraLingua: { etichetta: "Read this policy in English", href: "/legal/privacy" },

  titolare: {
    h: "1. Titolare del trattamento",
    intro: "Il titolare del trattamento dei suoi dati personali è:",
  },

  raccolta: {
    h: "2. Quali dati raccogliamo",
    intro:
      "Raccogliamo le seguenti categorie di dati personali, a seconda di come lei interagisce con il nostro sito:",
    gruppi: [
      {
        titolo: "Domande di adesione alla Fondazione",
        voci: [
          "Nome, cognome e ruolo",
          "Indirizzo email",
          "Nome, tipo e sito dell'organizzazione",
          "Paese e città",
          "Aree scientifiche di interesse",
          "Descrizione di ciò che si porta e si cerca nell'ecosistema",
        ],
      },
      {
        titolo: "Account dell'area riservata",
        voci: [
          "Indirizzo email e password cifrata",
          "Nome, cognome e dati dell'organizzazione",
          "Livello di partnership e permessi di accesso",
          "Data e ora degli accessi e dati di sessione",
        ],
      },
      {
        titolo: "Istituti che aderiscono a un percorso formativo",
        voci: [
          "Denominazione dell'istituto, codice meccanografico, comune e provincia",
          "Email e sito dell'istituto, e nome del dirigente scolastico",
          "Docente referente: nome, cognome, email, telefono e materia insegnata",
          "Numero di studenti che l'istituto prevede di coinvolgere, per anno di corso, e classi interessate",
          "Presenze previste all'evento finale, ed eventuali note dell'istituto",
          "Gli impegni e le dichiarazioni spuntati al momento dell'adesione, registrati con il loro testo e la data",
        ],
      },
      {
        titolo: "Studenti iscritti a un percorso formativo",
        voci: [
          "Nome, cognome ed email di contatto",
          "Classe e anno di corso",
          "L'istituto di appartenenza e la squadra di cui entra a far parte",
          "Le riflessioni consegnate al termine di ogni lezione e il progetto consegnato dalla squadra",
          "La dichiarazione di avere almeno 14 anni e l'accettazione dell'informativa privacy e del regolamento, registrate con il loro testo e la data",
        ],
      },
      {
        titolo: "Candidature ai nostri bandi",
        voci: [
          "Referente: nome, cognome, ruolo, email e telefono",
          "Il progetto o l'organizzazione descritti nella candidatura, e gli eventuali link ai materiali che il candidato sceglie di condividere",
          "Per il bando universitario: università, corso di studi, livello e aree di interesse",
          "Per il bando startup: forma giuridica, partita IVA, data di costituzione, paese e città, e i dati su raccolte e ricavi dichiarati dal candidato",
          "Le dichiarazioni e i consensi prestati, registrati con il loro testo e la data",
        ],
      },
      {
        titolo: "Partecipanti al percorso universitario",
        voci: [
          "L'account creato al momento della candidatura, che dà accesso al corso e all'area del percorso",
          "Le riflessioni consegnate al termine di ogni lezione, e quindi il punto del corso a cui il partecipante è arrivato",
          "La squadra di cui entra a far parte, il ruolo che vi ricopre e le richieste di ingresso inviate o ricevute",
          "Il progetto consegnato dalla squadra e i link ai materiali che sceglie di condividere",
          "Le iscrizioni ai talk con gli esperti, collegate al suo account",
          "Se sceglie di comparire nella bacheca dei partecipanti che cercano una squadra: nome, cognome, università, corso di studi, area disciplinare e la nota che scrive. La bacheca è visibile ai soli partecipanti confermati del percorso, non è pubblica e non è indicizzata. Il consenso è facoltativo e revocabile in qualsiasi momento, e l'indirizzo email non vi compare mai",
          "I punteggi e le note della Commissione di valutazione sul progetto consegnato",
        ],
      },
      {
        titolo: "Candidature a mentor",
        voci: [
          "Nome, cognome, email ed eventuale telefono, che resta a uso interno e non viene pubblicato",
          "Ruolo, università, ente o azienda di appartenenza, aree disciplinari, profilo, competenze e disponibilità dichiarata",
          "Gli eventuali link a un sito personale o a un profilo professionale",
          "L'esito della candidatura e le squadre a cui il mentor viene eventualmente abbinato",
          "Il consenso alla pubblicazione del profilo nella pagina pubblica dei mentor, che è facoltativo e separato: si può essere mentor senza comparire in pagina, e il consenso è revocabile in qualsiasi momento",
          "Se il mentor lo indica, un contatto professionale (email o pagina di contatto) per gli studenti. È visibile solo ai partecipanti del percorso, licei e università, dopo l'accesso, e solo dopo che il mentor ha accettato le linee guida per i mentor, di cui si registrano data e testo. Non compare mai nella pagina pubblica",
        ],
      },
      {
        titolo: "Candidature come volontari",
        voci: [
          "Nome, cognome, indirizzo email ed eventuale numero di telefono",
          "Chi è il candidato (studente, docente, ricercatore o professionista), l'eventuale scuola, università o organizzazione, gli ambiti in cui vorrebbe aiutare, il tempo che può dedicare e una breve motivazione",
          "La dichiarazione di avere almeno 18 anni, con data e testo del consenso prestato",
          "Da dove arriva la candidatura (il QR dell'evento, un'email o il sito) e il suo esito",
        ],
      },
      {
        titolo: "Iscrizioni ai nostri eventi",
        voci: [
          "Nome, cognome, indirizzo email ed eventuale numero di telefono",
          "Le giornate scelte, la categoria di partecipante e, se pertinenti, la scuola, la classe, l'ente, l'organizzazione o la startup",
          "L'eventuale nota aggiunta da chi si iscrive",
          "Un codice di iscrizione univoco, il biglietto con il QR code e la registrazione dell'ingresso (se e quando la presenza è stata registrata al check-in)",
          "Per ciascuna giornata, se il posto è confermato o in lista d'attesa",
          "L'accettazione dell'informativa, con la data, e l'eventuale consenso facoltativo a ricevere comunicazioni della Fondazione, registrato con il suo testo e la data",
        ],
      },
      {
        titolo: "Prenotazioni per classe ai nostri eventi",
        voci: [
          "Per il docente che prenota: nome, cognome, indirizzo email e un numero di telefono a cui raggiungerlo il giorno dell'evento",
          "La scuola, il suo comune e la classe, e il numero di studenti e di docenti accompagnatori. Non raccogliamo alcun dato degli studenti: solo quanti sono",
          "Le giornate scelte e, per ciascuna, se la classe è confermata o in lista d'attesa, l'eventuale settore assegnato dal nostro staff e quante persone della classe sono state registrate all'ingresso",
          "L'eventuale nota aggiunta dal docente",
          "Un codice di prenotazione univoco con il suo QR code, che il docente mostra all'ingresso",
          "Per le scuole che partecipano al nostro percorso per le scuole superiori, il collegamento fra la prenotazione e l'adesione dell'istituto",
          "L'accettazione dell'informativa, con il suo testo e la data",
        ],
      },
      {
        titolo: "Navigazione del sito",
        voci: [
          "Indirizzo IP e tipo di browser (anonimizzati dove possibile)",
          "Pagine visitate e tempo di permanenza",
          "Sito di provenienza o query di ricerca",
          "Preferenze sui cookie",
        ],
      },
    ],
  },

  finalita: {
    h: "3. Come usiamo i suoi dati",
    colFinalita: "Finalità",
    colBase: "Base giuridica",
    righe: [
      { finalita: "Gestire le domande di adesione alla Fondazione", base: "Legittimo interesse e misure precontrattuali" },
      { finalita: "Dare accesso all'area riservata", base: "Esecuzione di un contratto" },
      { finalita: "Comunicare lo stato di una domanda", base: "Legittimo interesse" },
      { finalita: "Verificare e confermare l'adesione di un istituto", base: "Legittimo interesse e misure precontrattuali" },
      { finalita: "Iscrivere gli studenti e dare loro accesso al corso", base: "Consenso, ed esecuzione del percorso a cui la scuola ha aderito" },
      { finalita: "Registrare e valutare lavori, squadre e progetti consegnati", base: "Legittimo interesse a gestire e giudicare il percorso" },
      { finalita: "Iscrivere i finalisti all'evento conclusivo", base: "Legittimo interesse" },
      { finalita: "Gestire le candidature ai nostri bandi", base: "Consenso e misure precontrattuali" },
      { finalita: "Creare l'account che dà accesso al corso e all'area del percorso", base: "Esecuzione del percorso a cui il candidato ha chiesto di partecipare" },
      { finalita: "Mostrare in bacheca chi cerca una squadra, ai soli altri partecipanti", base: "Consenso, facoltativo e revocabile" },
      { finalita: "Gestire squadre, richieste di ingresso e abbinamento con i mentor", base: "Legittimo interesse a gestire il percorso" },
      { finalita: "Raccogliere e valutare le candidature a mentor", base: "Consenso e misure precontrattuali" },
      { finalita: "Pubblicare il profilo di un mentor nella pagina pubblica", base: "Consenso, facoltativo e revocabile" },
      { finalita: "Raccogliere e valutare le candidature come volontari e ricontattare chi si candida", base: "Consenso e misure precontrattuali" },
      { finalita: "Gestire le iscrizioni ai nostri eventi: conferma, lista d'attesa, biglietto con QR code e check-in all'ingresso", base: "Esecuzione dell'iscrizione richiesta dal partecipante" },
      { finalita: "Inviare comunicazioni di servizio e promemoria sull'evento a cui ci si è iscritti", base: "Esecuzione dell'iscrizione richiesta dal partecipante e legittimo interesse" },
      { finalita: "Creare o collegare l'account dell'area riservata (Member Portal) che accompagna l'iscrizione a un evento", base: "Esecuzione dell'iscrizione richiesta dal partecipante" },
      { finalita: "Gestire le prenotazioni per classe ai nostri eventi: conferma, lista d'attesa, QR code della classe e check-in all'ingresso", base: "Esecuzione della prenotazione richiesta dal docente" },
      { finalita: "Inviare al docente comunicazioni di servizio e promemoria sulla prenotazione della classe", base: "Esecuzione della prenotazione richiesta dal docente e legittimo interesse" },
      { finalita: "Invitare i docenti referenti delle scuole del nostro percorso a prenotare le loro classi per l'evento", base: "Legittimo interesse" },
      { finalita: "Inviare notizie sulle iniziative della Fondazione a chi le chiede al momento dell'iscrizione", base: "Consenso, facoltativo e revocabile" },
      { finalita: "Inviare comunicazioni di servizio", base: "Consenso e legittimo interesse" },
      { finalita: "Migliorare le prestazioni del sito", base: "Consenso (cookie analitici)" },
      { finalita: "Adempiere a obblighi di legge", base: "Obbligo legale" },
    ],
    nota:
      "Dove il trattamento si fonda sul consenso, lei può revocarlo in qualsiasi momento, e la revoca non pregiudica la liceità del trattamento svolto prima di essa.",
  },

  conservazione: {
    h: "4. Per quanto tempo conserviamo i dati",
    intro:
      "Conserviamo i suoi dati personali solo per il tempo necessario alle finalità descritte in questa informativa:",
    righe: [
      { categoria: "Domande di adesione alla Fondazione", periodo: "Conservate per 2 anni dalla data di invio, o fino a richiesta di cancellazione." },
      { categoria: "Account dell'area riservata", periodo: "Conservati per la durata dell'adesione più 1 anno dalla chiusura dell'account." },
      { categoria: "Analytics del sito", periodo: "Dati aggregati conservati fino a 26 mesi." },
      { categoria: "Comunicazioni email", periodo: "Conservate fino a 3 anni per finalità di archivio." },
      { categoria: "Adesioni degli istituti a un percorso", periodo: null },
      { categoria: "Iscrizioni degli studenti", periodo: null },
      { categoria: "Lavori del corso, squadre e progetti consegnati", periodo: null },
      { categoria: "Candidature ai nostri bandi", periodo: null },
      { categoria: "Iscrizioni agli eventi e registrazioni degli ingressi", periodo: null },
      { categoria: "Prenotazioni per classe agli eventi e relative registrazioni degli ingressi", periodo: null },
      { categoria: "Candidature come volontari", periodo: null },
    ],
    senzaTermine:
      "Il termine è in corso di definizione. Fino ad allora i dati sono conservati per il solo tempo richiesto dalle finalità sopra descritte, e cancellati su richiesta.",
  },

  condivisione: {
    h: "5. Con chi condividiamo i dati",
    intro:
      "Non vendiamo i suoi dati personali. Li condividiamo solo con fornitori di fiducia che li trattano per nostro conto:",
    voci: [
      "Supabase (Supabase Pte. Ltd.). Database e autenticazione",
      "Vercel Inc. Hosting e pubblicazione del sito",
      "Resend. Invio delle email di servizio descritte in questa informativa",
      "Google Ireland Ltd e Google LLC. Google Analytics e Google Ads, solo con il consenso ai cookie (vedi la cookie policy); mappe e strumenti di produttività (Google for Nonprofits)",
    ],
    nota:
      "Tutti i responsabili esterni sono vincolati da accordi sul trattamento dei dati e possono trattarli solo secondo le nostre istruzioni. I membri delle commissioni di valutazione dei nostri bandi e percorsi vedono i progetti consegnati per poterli valutare, e sono tenuti alla riservatezza. I nomi degli studenti non vengono loro comunicati.",
  },

  trasferimenti: {
    h: "6. Trasferimenti fuori dall'Unione Europea",
    testo:
      "Alcuni dei nostri fornitori hanno sede fuori dallo Spazio Economico Europeo. Quando i dati vengono trasferiti fuori dallo Spazio Economico Europeo, adottiamo garanzie adeguate: il Data Privacy Framework UE-USA per i fornitori certificati, oppure le Clausole Contrattuali Standard approvate dalla Commissione Europea, comprese negli accordi sul trattamento dei dati dei nostri fornitori.",
  },

  diritti: {
    h: "7. I suoi diritti",
    intro: "Ai sensi del GDPR e della normativa italiana sulla protezione dei dati, lei ha i seguenti diritti:",
    voci: [
      { diritto: "Accesso", desc: "Chiedere una copia dei dati personali che la riguardano." },
      { diritto: "Rettifica", desc: "Chiedere la correzione di dati inesatti o incompleti." },
      { diritto: "Cancellazione", desc: "Chiedere la cancellazione dei suoi dati personali (diritto all'oblio)." },
      { diritto: "Limitazione", desc: "Chiedere che limitiamo l'uso dei suoi dati." },
      { diritto: "Portabilità", desc: "Ricevere i suoi dati in un formato strutturato e leggibile da un dispositivo automatico." },
      { diritto: "Opposizione", desc: "Opporsi ai trattamenti fondati sul legittimo interesse." },
      { diritto: "Revoca del consenso", desc: "Revocare il consenso in qualsiasi momento, dove il trattamento si fonda su di esso." },
      { diritto: "Reclamo", desc: "Presentare un reclamo al Garante per la protezione dei dati personali." },
    ],
    nota:
      "Per esercitare uno di questi diritti ci scriva a info@bioergotech.org. Le risponderemo entro 30 giorni.",
  },

  sicurezza: {
    h: "8. Sicurezza",
    testo:
      "Adottiamo misure tecniche e organizzative adeguate a proteggere i suoi dati personali da accessi non autorizzati, alterazioni, divulgazioni o distruzione. Fra queste: trasmissione cifrata dei dati (HTTPS), hashing delle password e controlli di accesso basati sul ruolo nell'area riservata e nelle console dei percorsi.",
  },

  minori: {
    h: "9. Minori",
    paragrafi: [
      "Il nostro sito e i nostri servizi non si rivolgono a bambini di età inferiore ai 14 anni, e non raccogliamo consapevolmente i loro dati personali. Se ritiene che un minore di 14 anni ci abbia fornito dati personali, ci contatti e li cancelleremo tempestivamente.",
      "Alcuni dei nostri percorsi formativi si rivolgono a studenti delle scuole secondarie di secondo grado, che possono essere minorenni di almeno 14 anni. Gli studenti di almeno 14 anni si iscrivono e acconsentono da sé, come la legge consente per i servizi online (art. 2-quinquies del Codice privacy); la loro scuola nomina un docente referente che conferma l'iscrizione, e non raccoglie consensi per nostro conto. In quei casi trattiamo solo ciò che serve al percorso: codice dell'istituto, nome, cognome, classe, anno di corso ed email di contatto. Non raccogliamo date di nascita, codici fiscali, documenti di identità né contatti dei genitori. Prima che uno studente compaia in fotografie o riprese dei nostri eventi viene sempre richiesta una scelta a parte, su un modulo conservato dalla scuola e firmato da un genitore per gli studenti minorenni. I dettagli sono nelle informative del percorso per gli studenti e per le scuole. I genitori e chi esercita la responsabilità genitoriale possono esercitare i diritti sopra descritti per conto del minore scrivendo all'indirizzo indicato in fondo a questa informativa.",
      "Partecipare al percorso significa anche seguire un corso online, che richiede un account. Accanto ai dati sopra elencati conserviamo quindi il lavoro che lo studente consegna durante il corso: la riflessione che chiude ogni lezione, la squadra di cui fa parte e il progetto consegnato dalla squadra. I docenti dell'istituto che seguono il percorso vedono a che punto sono arrivati i propri studenti e leggono le riflessioni e le domande che consegnano nelle lezioni, così che la scuola possa seguirli. La commissione di valutazione vede i progetti senza i nomi di chi li ha scritti.",
    ],
  },

  aggiornamenti: {
    h: "10. Modifiche a questa informativa",
    testo:
      "Possiamo aggiornare questa informativa di tanto in tanto. La data in cima alla pagina indica l'ultima revisione. Comunicheremo via email agli iscritti ogni modifica significativa.",
  },

  autorita: {
    h: "11. Autorità di controllo",
    intro: "Lei ha il diritto di presentare un reclamo al Garante per la protezione dei dati personali:",
  },

  cookie: "Leggi la cookie policy",
  cookieHref: "/cookie-policy/it",
};

export const INFORMATIVA: Record<Lingua, Informativa> = { en: EN, it: IT };
