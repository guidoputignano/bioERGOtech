/**
 * Punto UNICO di configurazione del bando licei "Biotecnologie e
 * Intelligenza Artificiale".
 *
 * Percorso formativo gratuito per gli studenti del triennio delle scuole
 * secondarie di secondo grado di Taranto e provincia, che si chiude con la
 * presentazione dei dieci progetti migliori il 10 dicembre 2026 al
 * PalaMazzola, nella prima giornata dell'evento "Vivere più a lungo".
 *
 * Differenza di fondo rispetto al bando startup, che vive nella cartella
 * accanto: qui chi aderisce è l'ISTITUTO, tramite un docente referente
 * (art. 4). Lo studente non si candida a un bando, si iscrive a un percorso
 * a cui la sua scuola ha aderito.
 *
 * Le SCADENZE non stanno qui. L'art. 4 e l'art. 10 le rimandano al referente
 * del consorzio degli istituti superiori, quindi arrivano da un terzo con preavviso ignoto:
 * vivono nella tabella `licei_config`, modificabile dal pannello staff senza
 * un rilascio del sito. Qui restano solo le date certe, cioè l'evento.
 */

import { ARCHIVE_MODE, EVENT_SLUG, SITE_URL } from "../content";

export { ARCHIVE_MODE, EVENT_SLUG, SITE_URL };

/** Slug della sotto rotta pubblica: /eventi/vivere-piu-a-lungo/licei */
export const LICEI_SLUG = "licei";

export const LICEI_PATH = `/eventi/${EVENT_SLUG}/${LICEI_SLUG}`;

export const LICEI = {
  occhiello: "Fondazione bioERGOtech e SafesPro",
  titolo: "Biotecnologie e Intelligenza Artificiale",
  sottotitolo:
    "Percorso gratuito online su biotecnologie e intelligenza artificiale per gli studenti del triennio, con mentor dalla ricerca e dall'impresa.",
  /** L'evento finale, art. 6. È la sola data certa del bando. */
  dataLabel: "Giovedì 10 dicembre 2026",
  luogo: "PalaMazzola, Taranto",
  /** Progetti che salgono sul palco (art. 6). */
  progettiSulPalco: 10,
  /** Punteggio massimo complessivo (art. 7). */
  punteggioMassimo: 100,
  emanato: "Taranto, 30 luglio 2026",
} as const;

/**
 * L'indice della pagina, come nel bando startup. Gli `id` sono quelli delle
 * sezioni: cambiarne uno qui senza cambiarlo nel markup rompe l'ancora.
 */
export const SEZIONI_LICEI = [
  { id: "premessa", label: "Il percorso" },
  { id: "destinatari", label: "Chi partecipa" },
  { id: "corso", label: "Come funziona" },
  { id: "scuole", label: "Cosa offre" },
  { id: "premi", label: "Premi" },
  { id: "criteri", label: "Criteri" },
  { id: "adesione", label: "Aderisci" },
  { id: "regole", label: "Commissione" },
  { id: "faq", label: "Domande" },
] as const;

/* ── Art. 2. Destinatari ──────────────────────────────────────────────── */

/**
 * Gli anni ammessi, con la priorità dell'art. 2. Quarte e quinte sono
 * prioritarie per la vicinanza alla scelta universitaria; le terze
 * concorrono ai posti eventualmente residui.
 */
export const ANNI_CORSO = [
  { anno: 4, label: "Classi quarte", priorita: true },
  { anno: 5, label: "Classi quinte", priorita: true },
  { anno: 3, label: "Classi terze", priorita: false },
] as const;

export const PROVINCIA = "Taranto";

/* ── Art. 3. Come si svolge il percorso ───────────────────────────────── */

export const MODALITA = [
  {
    icona: "fa-laptop",
    titolo: "Interamente online",
    desc: "Fuori dall'orario scolastico, con il supporto di mentor dal mondo della ricerca e dell'impresa.",
  },
  {
    icona: "fa-euro-sign",
    titolo: "Completamente gratuito",
    desc: "Nessun costo per gli studenti, per le famiglie e per gli istituti.",
  },
  {
    icona: "fa-flask",
    titolo: "Biotecnologie e IA",
    desc: "Fondamenti, applicazioni alla salute, alla longevità e allo sport, metodo di lavoro in team.",
  },
  {
    icona: "fa-diagram-project",
    titolo: "Un progetto vero",
    desc: "In team, i ragazzi ideano e sviluppano una soluzione a una sfida reale, sanitaria, ambientale o industriale.",
  },
] as const;

/** Gli ambiti su cui i progetti possono intervenire (art. 3). */
export const AMBITI_PROGETTO = [
  { value: "sanitario", label: "Sanitario" },
  { value: "ambientale", label: "Ambientale" },
  { value: "industriale", label: "Industriale" },
] as const;

/* ── Art. 4. Impegni dell'istituto che aderisce ───────────────────────── */

/**
 * I quattro impegni dell'art. 4, che nel modulo diventano quattro spunte
 * separate: firmarli in blocco con una casella sola non è un impegno, è un
 * clic. Il quinto non è nel testo del bando ma discende dall'art. 4 e dalla
 * natura del percorso: per foto e video dell'evento finale servono i moduli
 * delle famiglie, e li raccoglie e li custodisce la scuola. Per il corso no:
 * lo studente di almeno 14 anni si iscrive e acconsente da sé.
 *
 * Niente date e luoghi: il testo si congela con ogni adesione, e oggi si
 * aderisce a un'edizione che non li ha ancora. Le adesioni del 2026 hanno nel
 * loro `dichiarazioni_testo` quello che hanno accettato allora.
 */
export const IMPEGNI_ISTITUTO = [
  {
    campo: "impegno_referente",
    titolo: "Docente referente",
    testo:
      "L'istituto individua un docente referente interno per il coordinamento con gli organizzatori.",
  },
  {
    campo: "impegno_promozione",
    titolo: "Promozione e raccolta",
    testo:
      "L'istituto promuove il percorso presso gli studenti del triennio, con particolare attenzione alle classi quarte e quinte, e raccoglie le relative candidature.",
  },
  {
    campo: "impegno_evento",
    titolo: "Evento finale",
    testo:
      "L'istituto favorisce la partecipazione delle classi coinvolte all'evento finale, anche nell'ambito dei percorsi di orientamento in uscita. Data e luogo dell'evento finale saranno comunicati.",
  },
  {
    campo: "impegno_consensi",
    titolo: "Moduli su foto e video dell'evento",
    testo:
      "Per gli studenti che partecipano all'evento finale, l'istituto consegna a famiglie e studenti maggiorenni l'informativa e i moduli su foto e video, conserva agli atti quelli firmati e trasmette agli organizzatori solo l'elenco minimo con le scelte espresse.",
  },
] as const;

export type CampoImpegno = (typeof IMPEGNI_ISTITUTO)[number]["campo"];

/* ── Art. 5. Cosa offre il progetto agli istituti ─────────────────────── */

export const COSA_OFFRE_SCUOLE = [
  {
    icona: "fa-graduation-cap",
    titolo: "Orientamento di alto profilo",
    desc: "Un percorso di formazione e orientamento senza alcun costo per la scuola e per le famiglie, valorizzabile anche ai fini dell'orientamento in uscita.",
  },
  {
    icona: "fa-certificate",
    titolo: "Visibilità dell'istituto",
    desc: "L'istituto compare come partner del progetto, con il logo sui materiali del corso e dell'evento.",
  },
  {
    icona: "fa-people-arrows",
    titolo: "Contatto diretto",
    desc: "Gli studenti incontrano ricercatori, mentor e realtà imprenditoriali nazionali e internazionali.",
  },
] as const;

/* ── Art. 6. Premi ────────────────────────────────────────────────────── */

export const PREMI_LICEI = [
  {
    posizione: 1,
    titolo: "Primo premio",
    desc: "Esperienza presso un centro di ricerca, con viaggio di una settimana a New York.",
    rappresentanza: "fino a 6 studenti",
    icona: "fa-plane-departure",
  },
  {
    posizione: 2,
    titolo: "Secondo premio",
    desc: "Visita guidata di tre giorni in uno dei più importanti club di calcio di Serie A, con walk about stadio, museo, medical lab e data analyst.",
    rappresentanza: "fino a 6 studenti",
    icona: "fa-futbol",
  },
  {
    posizione: 3,
    titolo: "Terzo premio",
    desc: "Visita guidata presso SS Taranto Calcio, con walk about stadio, museo, medical lab e data analyst.",
    rappresentanza: "fino a 6 studenti",
    icona: "fa-shield-halved",
  },
] as const;

/* ── Art. 7. Criteri di valutazione ───────────────────────────────────── */

/**
 * I sei criteri dell'art. 7, con la colonna di `licei_valutazioni` su cui
 * ciascuno atterra. Il `campo` non è decorazione: è quello che tiene insieme
 * il bando, la scheda della Commissione e il modulo di consegna, che chiede
 * agli studenti esattamente ciò che verrà valutato.
 */
export const CRITERI_LICEI = [
  { campo: "p_innovativita", criterio: "Innovatività e originalità", punti: 25, desc: "Grado di novità della soluzione proposta rispetto allo stato dell'arte." },
  { campo: "p_fattibilita", criterio: "Fattibilità tecnica", punti: 20, desc: "Solidità e concretezza dell'approccio tecnico e scientifico proposto." },
  { campo: "p_impatto", criterio: "Impatto potenziale", punti: 20, desc: "Rilevanza e beneficio atteso in ambito sanitario, ambientale o industriale." },
  { campo: "p_etica", criterio: "Aspetti etici", punti: 15, desc: "Consapevolezza e gestione delle implicazioni etiche connesse alla soluzione proposta." },
  { campo: "p_squadra", criterio: "Lavoro di squadra e metodo", punti: 10, desc: "Qualità della collaborazione e del metodo di lavoro adottato dal team." },
  { campo: "p_presentazione", criterio: "Qualità della presentazione", punti: 10, desc: "Chiarezza, efficacia comunicativa e capacità di sintesi nell'esposizione finale." },
] as const;

export type CampoPunteggio = (typeof CRITERI_LICEI)[number]["campo"];

/** Criterio che decide a parità di punteggio complessivo (art. 7). */
export const CRITERIO_DIRIMENTE_LICEI = "Innovatività e originalità";

/* ── Art. 8. Commissione ──────────────────────────────────────────────── */

export const COMMISSIONE_LICEI = [
  "Un rappresentante della direzione scientifica di Fondazione bioERGOtech, con funzioni di Presidente.",
  "Un rappresentante di SafesPro, in qualità di ente organizzatore.",
  "Due o più esperti esterni dal mondo della ricerca scientifica e universitaria nei settori delle biotecnologie e dell'intelligenza artificiale.",
  "Uno o più rappresentanti del mondo dell'impresa e dei mentor coinvolti nel percorso formativo.",
  "Il referente del consorzio degli istituti superiori della provincia di Taranto, con funzioni consultive e senza diritto di voto.",
] as const;

/* ── Art. 9. Contatti ─────────────────────────────────────────────────── */

export const CONTATTI_LICEI = {
  consorzio: {
    ruolo: "Referente consorzio istituti superiori",
    nome: "Prof. Gianni Tartaglia",
    dettaglio: "Referente del consorzio degli istituti superiori della provincia di Taranto.",
  },
  fondazione: {
    ruolo: "Referente Fondazione bioERGOtech",
    nome: "Guido Putignano",
    email: "info@bioergotech.org",
  },
  organizzazione: {
    ruolo: "Referente Organizzazione (SafesPro)",
    email: "info@safespro.it",
  },
  telefono: {
    numero: "347 7320692",
    riferimento:
      "Avv. Domenica Leone, Direttore della Scuola di Alta Formazione e Studi Specializzati per Professionisti (SafesPro) e Vice Presidente di Fondazione bioERGOtech.",
  },
} as const;

/* ── Stato della raccolta delle adesioni ──────────────────────────────── */

/**
 * Il bando non fissa termini: l'art. 10 li rimanda agli organizzatori
 * tramite il referente del consorzio. Quindi lo stato ha un quarto valore,
 * `termini_non_comunicati`, che è anche il default: il modulo è aperto ma la
 * pagina non promette una scadenza che nessuno ha ancora fissato.
 *
 * Il valore vero vive in `licei_config` e si cambia dal pannello staff.
 * Questo è solo il fallback per quando la tabella non risponde.
 */
export type StatoAdesioni = "termini_non_comunicati" | "aperte" | "chiuse";

export const STATO_ADESIONI_DEFAULT: StatoAdesioni = "termini_non_comunicati";

/** Le chiavi previste in `licei_config`, con il loro significato. */
export const CONFIG_CHIAVI = {
  stato_adesioni: "Stato della raccolta: termini_non_comunicati, aperte, chiuse.",
  scadenza_adesioni_label:
    "Scadenza da mostrare in pagina, in chiaro. Vuota finché il referente del consorzio non la comunica.",
  avviso: "Riga di avviso mostrata in cima alla pagina. Vuota per non mostrarla.",
  stato_iscrizioni: "Iscrizione degli studenti: chiuse oppure aperte.",
  scadenza_iscrizioni_label:
    "Scadenza delle iscrizioni degli studenti, in chiaro. Vuota finché non è stata fissata.",
  stato_squadre: "Formazione delle squadre: chiuse oppure aperte.",
  stato_consegne: "Consegna dei progetti: chiuse oppure aperte.",
  scadenza_consegna_label:
    "Non più usata: il termine definitivo è SCADENZA_CONSEGNA, nel codice.",
  stato_valutazione: "Schede della Commissione: chiusa oppure aperta.",
  conferma_adesioni: "Conferma delle adesioni degli istituti: automatica oppure manuale.",
} as const;

/**
 * Come si conferma un'adesione. `manuale`: lo staff verifica ogni istituto
 * prima che il suo codice accetti iscrizioni, perché il modulo è pubblico e il
 * codice meccanografico di una scuola si trova online. `automatica`:
 * l'adesione nasce già confermata, per quando i tempi non permettono la
 * verifica; lo staff controlla dopo e, se un'adesione non è autentica, la
 * mette su "Ritirata", che chiude subito il codice.
 */
export type ConfermaAdesioni = "automatica" | "manuale";
export const CONFERMA_ADESIONI_DEFAULT: ConfermaAdesioni = "automatica";

/** Le adesioni si accettano davvero? Lo stato `chiuse` e l'archivio fermano tutto. */
export const adesioniAperte = (stato: StatoAdesioni): boolean =>
  !ARCHIVE_MODE && stato !== "chiuse";

/* ── Stati dell'istruttoria di un'adesione ────────────────────────────── */

/**
 * Un'adesione non è attiva finché lo staff non la conferma. Non è
 * burocrazia: il modulo è pubblico, il codice meccanografico è un dato
 * pubblicamente reperibile e nel sito non c'è rate limiting. La conferma
 * manuale è la vera difesa contro le adesioni finte.
 */
export const STATI_ADESIONE = [
  { value: "ricevuta", label: "Ricevuta", colore: "#4A5568" },
  { value: "confermata", label: "Confermata", colore: "#1A9E92" },
  { value: "attiva", label: "Attiva sul corso", colore: "#2B6CB0" },
  { value: "ritirata", label: "Ritirata", colore: "#8896A6" },
] as const;

export type StatoAdesione = (typeof STATI_ADESIONE)[number]["value"];

/**
 * Gli stati in cui il codice dell'istituto accetta le iscrizioni degli
 * studenti. Sta qui e non nelle rotte perché due punti lo devono usare, e
 * devono usarlo d'accordo: il cancello vero, nella rotta delle iscrizioni, e
 * l'email che avvisa il referente che può cominciare, nella rotta dello
 * staff. Se i due insiemi divergono, la scuola riceve un invito a partire
 * mentre gli studenti sbattono contro un errore, o il contrario.
 */
export const STATI_ADESIONE_CHE_ACCETTANO: ReadonlySet<string> = new Set([
  "confermata",
  "attiva",
]);

/**
 * Per i docenti, l'elenco dei mentor con i contatti si apre con lo stesso
 * insieme di stati: un'adesione ancora "ricevuta" non e verificata, e il
 * contatto i mentor lo hanno dato ai partecipanti del percorso. Lo dicono
 * con le stesse parole la rotta dei mentor e la console dei docenti.
 */
export const MESSAGGIO_MENTOR_ADESIONE_IN_VERIFICA =
  "L'elenco dei mentor si apre quando confermiamo l'adesione del vostro istituto.";

export const statoAdesioneLabel = (v: string): string =>
  STATI_ADESIONE.find((s) => s.value === v)?.label ?? v;

export const statoAdesioneColore = (v: string): string =>
  STATI_ADESIONE.find((s) => s.value === v)?.colore ?? "#4A5568";

/* ── Dichiarazioni e consensi registrati a database ───────────────────── */

export const DICHIARAZIONE_POTERI_TESTO =
  "Dichiaro di aver informato la dirigenza dell'istituto e di essere legittimato a trasmettere questa adesione per suo conto.";

export const DICHIARAZIONE_ACCETTAZIONE_LICEI_TESTO =
  "Ho letto il bando in ogni sua parte e ne accetto le disposizioni, comprese l'insindacabilità delle valutazioni della Commissione e la facoltà degli organizzatori di definire i termini e le modalità operative del percorso. L'adesione riguarda la nuova edizione: le date e i luoghi indicati nel bando sono quelli dell'edizione 2026 e non impegnano l'istituto, quelli nuovi saranno comunicati.";

export const CONSENSO_PRIVACY_LICEI_TESTO =
  "Ho letto l'informativa privacy per scuole e docenti referenti.";

/**
 * Di che cosa l'istituto prende atto aderendo: è il documento «Adesione della
 * scuola e accesso del docente referente», mostrato nel modulo, registrato
 * insieme all'adesione e stampato nella versione che firma il dirigente
 * (`ADESIONE_SCUOLA` in `documenti.ts`).
 */
export const PRESA_ATTO_ADESIONE = [
  "Gli studenti di almeno 14 anni si iscrivono direttamente alla piattaforma della Fondazione; l'istituto non raccoglie per conto della Fondazione dati di iscrizione o consensi degli studenti.",
  "La Fondazione crea al docente referente un accesso personale, collegato al solo istituto indicato, da cui vede nome, cognome, email, classe, stato dell'iscrizione, avanzamento nel corso, riflessioni e domande delle lezioni, squadra e progetto della squadra degli studenti dell'istituto, esclusivamente per seguire il percorso formativo. Il referente può indicare sulla piattaforma altri docenti dell'istituto, che ricevono un accesso personale con le stesse regole: l'istituto ne riceve notizia via email e può chiederne la revoca in qualsiasi momento.",
  "Istituto e Fondazione restano titolari autonomi per i trattamenti svolti nell'ambito delle rispettive attività.",
  "I docenti usano credenziali personali, non le condividono e non comunicano o riutilizzano i dati visualizzati per finalità estranee al percorso.",
  "L'istituto informa studenti e famiglie, secondo le proprie procedure, della partecipazione al percorso e della visibilità assegnata ai docenti del percorso.",
  "L'accesso dei docenti termina al più tardi un mese dopo la conclusione del corso.",
] as const;

export const CONSENSO_MARKETING_LICEI_TESTO =
  "Acconsento a ricevere comunicazioni della Fondazione bioERGOtech sulle sue iniziative per le scuole. Potrò revocare il consenso in qualsiasi momento.";

/**
 * Nota sui dati degli studenti, mostrata nel modulo e registrata insieme
 * all'adesione. È la scelta di fondo del modulo: a questo stadio il sito non
 * tocca nessun dato di minori, solo numeri.
 */
export const NOTA_DATI_STUDENTI =
  "In questa fase non chiediamo i nomi degli studenti, ma solo quanti prevedete di coinvolgere. I ragazzi si iscriveranno da soli al percorso, con il codice che riceverete via email, e sarete voi a confermare l'elenco. I moduli su foto e video dell'evento restano cartacei e in custodia all'istituto: il sito non li raccoglie e non li conserva.";

/* ── FAQ ──────────────────────────────────────────────────────────────── */

export const FAQ_LICEI = [
  {
    q: "Chi deve compilare questo modulo?",
    a: "Il docente referente individuato dall'istituto. L'adesione è dell'istituto, non del singolo studente: sono i ragazzi a iscriversi in un secondo momento, con il codice che il referente riceve via email.",
  },
  {
    q: "Quanto costa?",
    a: "Nulla. Il percorso è completamente gratuito per gli studenti, per le famiglie e per gli istituti.",
  },
  {
    q: "Quando scadono le adesioni?",
    a: "Il bando non fissa un termine: l'art. 10 rimanda i termini agli organizzatori, tramite il referente del consorzio degli istituti superiori. Appena la data sarà comunicata comparirà su questa pagina. Nel frattempo il modulo è aperto e conviene aderire, così ricevete il codice e potete iniziare a raccogliere le candidature.",
  },
  {
    q: "Abbiamo partecipato all'edizione 2026: dobbiamo aderire di nuovo?",
    a: "Sì. L'adesione vale per una sola edizione, quindi per la nuova serve un'adesione nuova, anche con un docente referente diverso. Riceverete un nuovo codice per gli studenti: quello del 2026 non iscrive alla nuova edizione. L'adesione del 2026 resta com'è.",
  },
  {
    q: "Possono partecipare le classi terze?",
    a: "Sì. La priorità è delle quarte e delle quinte, per la vicinanza alla scelta universitaria, e le terze concorrono ai posti eventualmente residui. Nel modulo indicate i numeri per ciascun anno.",
  },
  {
    q: "Il corso si svolge in orario scolastico?",
    a: "No. È interamente online e si svolge fuori dall'orario scolastico, quindi non sottrae ore alle lezioni.",
  },
  {
    q: "Dobbiamo raccogliere le autorizzazioni dei genitori?",
    a: "Per il corso no: gli studenti di almeno 14 anni si iscrivono e acconsentono da sé, e la scuola non raccoglie consensi per conto della Fondazione. Per foto e video dell'evento finale sì: per gli studenti che partecipano al convegno la scuola consegna i moduli con le scelte A e B, firmati dal genitore per i minorenni e dallo studente se maggiorenne, li conserva agli atti e ci invia solo l'elenco minimo. Il sito non raccoglie moduli firmati e non conserva dati dei genitori.",
  },
  {
    q: "Quanti studenti possiamo iscrivere?",
    a: "Il bando non fissa un tetto per istituto. Indicate nel modulo quanti prevedete di coinvolgere: quei numeri servono agli organizzatori per dimensionare il percorso e i posti all'evento finale. Data e luogo saranno comunicati.",
  },
  {
    q: "Come si formano le squadre?",
    a: "Dentro il corso, non adesso. Il lavoro in team è uno dei contenuti del percorso: i ragazzi si conoscono durante le prime settimane e formano la squadra quando hanno un'idea da sviluppare. Uno crea la squadra dalla sua area e passa ai compagni il codice per entrare. Si va da 1 a 6 studenti, tutti dello stesso istituto: il progetto si può presentare anche da soli. I dieci progetti migliori salgono sul palco dell'evento finale.",
  },
  {
    q: "Perché una squadra non può unire studenti di due scuole diverse?",
    a: "Perché è l'istituto che risponde dei suoi studenti: raccoglie le candidature, custodisce i moduli su foto e video e accompagna i ragazzi all'evento finale. Una squadra a cavallo di due scuole non avrebbe un referente che ne risponde. Il tetto di cinque coincide con la rappresentanza dell'art. 6, così la squadra vincitrice parte al completo.",
  },
] as const;

/* ═══════════════════════════════════════════════════════════════════════
   Fase 2. Iscrizione degli studenti
   ═══════════════════════════════════════════════════════════════════════

   Qui, per la prima volta, il sito raccoglie dati di studenti in larga
   parte minorenni. Non e una scelta di disegno: le lezioni del corso sono
   protette da login, quindi senza un account lo studente non puo seguirlo.

   Il minimo per far funzionare corso e valutazione, e nient'altro: nome,
   cognome, classe, anno di corso, email. Niente data di nascita, niente
   codice fiscale, niente contatti dei genitori. L'anno di corso sostituisce
   l'eta ed e meno identificante. Lo studente dichiara di avere almeno 14
   anni e acconsente da se. I moduli su foto e video dell'evento restano
   cartacei e in custodia all'istituto: il sito genera il modulo da far
   firmare, non raccoglie il modulo firmato.
   ═══════════════════════════════════════════════════════════════════════ */

export const REFERENTE_SLUG = "referente";

/**
 * Dove uno studente si iscrive: la registrazione del sito, uguale per tutti,
 * e subito dopo il codice della scuola (`app/auth/join`). Il vecchio indirizzo,
 * `/licei/iscrizione?codice=`, resta e porta qui: e su circolari ed email.
 */
export const ISCRIZIONE_PATH = "/join";

/** Il link da dare agli studenti: il codice della scuola e gia inserito. */
export const linkIscrizioneScuola = (codice: string): string =>
  `${SITE_URL}${ISCRIZIONE_PATH}?code=${encodeURIComponent(codice)}`;

export const REFERENTE_PATH = `${LICEI_PATH}/${REFERENTE_SLUG}`;

/**
 * La guida che spiega a ciascuno cosa deve fare e su quale link cliccare.
 * Vive sul sito e non altrove perche i docenti la devono ritrovare da soli,
 * e la cercano accanto al bando.
 */
export const GUIDA_SLUG = "guida";
export const GUIDA_PATH = `${LICEI_PATH}/${GUIDA_SLUG}`;

/**
 * Stato delle iscrizioni degli studenti, indipendente da quello delle
 * adesioni. Parte CHIUSO, ed e giusto cosi: aprire le iscrizioni prima che i
 * referenti abbiano ricevuto e diffuso il codice significa una pagina che
 * respinge tutti quelli che ci arrivano.
 */
export type StatoIscrizioni = "chiuse" | "aperte";

export const STATO_ISCRIZIONI_DEFAULT: StatoIscrizioni = "chiuse";

export const iscrizioniAperte = (stato: StatoIscrizioni): boolean =>
  !ARCHIVE_MODE && stato === "aperte";

/**
 * Stati dell'iscrizione di uno studente.
 *
 * Il referente conferma o rifiuta: e lui che sa chi sono davvero i suoi
 * studenti, e l'elenco confermato e esattamente quello che l'art. 4 gli
 * chiede di trasmettere. Senza questo passaggio l'elenco sarebbe
 * autodichiarato da chi conosce il codice.
 */
export const STATI_ISCRIZIONE = [
  { value: "in_attesa", label: "In attesa di conferma", colore: "#8A6100" },
  { value: "confermata", label: "Confermata", colore: "#1A9E92" },
  { value: "rifiutata", label: "Non riconosciuta", colore: "#B44A5E" },
  { value: "ritirata", label: "Ritirata", colore: "#8896A6" },
] as const;

export type StatoIscrizione = (typeof STATI_ISCRIZIONE)[number]["value"];

/**
 * Se uno studente e riuscito a entrare nel corso, oppure no.
 *
 * Due segnali e non uno, e il perche viene da un bug vero: in produzione e
 * comparso uno studente con 2 lezioni su 21 completate e il badge "Mai
 * entrato" addosso. Le due cose non possono stare insieme, perche per
 * consegnare la riflessione che chiude una lezione bisogna essere dentro.
 *
 * `ultimo_accesso` viene da `last_sign_in_at` di `auth.users`, e per quello
 * studente era nullo pur avendo lui una sessione e dei lavori consegnati.
 * Invece di indovinare come GoTrue tratti gli account creati dall'API di
 * amministrazione, si smette di appendere a un solo indizio un'affermazione
 * che un docente legge come un fatto: chi ha consegnato anche una sola
 * lezione e entrato, punto.
 *
 * Sta qui, accanto agli stati, perche la usano la console del referente, il
 * pannello dello staff e i due export. Tenerne quattro copie voleva dire
 * poterle disallineare, che e il modo in cui questo bug tornerebbe.
 */
export const haFattoAccesso = (r: {
  ultimo_accesso?: string | null;
  lezioni_completate?: number | null;
}): boolean => Boolean(r.ultimo_accesso) || (r.lezioni_completate ?? 0) > 0;

/** Gli stati in cui uno studente e ancora in gioco, quindi da seguire. */
export const STATI_ISCRIZIONE_ATTIVI: ReadonlySet<string> = new Set([
  "in_attesa",
  "confermata",
]);

export const statoIscrizioneLabel = (v: string): string =>
  STATI_ISCRIZIONE.find((s) => s.value === v)?.label ?? v;

export const statoIscrizioneColore = (v: string): string =>
  STATI_ISCRIZIONE.find((s) => s.value === v)?.colore ?? "#4A5568";

/* Documenti pubblici del percorso: informative, regolamento, i due documenti
   che scuola e docente firmano e la pagina che li raccoglie tutti. */
export const INFORMATIVA_STUDENTI_PATH = `${LICEI_PATH}/informativa-studenti`;
export const INFORMATIVA_SCUOLE_PATH = `${LICEI_PATH}/informativa-scuole`;
export const REGOLAMENTO_PATH = `${LICEI_PATH}/regolamento`;
export const ISTRUZIONI_DOCENTE_PATH = `${LICEI_PATH}/istruzioni-docente`;
export const ADESIONE_SCUOLA_PATH = `${LICEI_PATH}/adesione-scuola`;
export const DOCUMENTI_PATH = `${LICEI_PATH}/documenti`;
/** I testi accettati dagli studenti dell'edizione 2026. */
export const ARCHIVIO_DOCUMENTI_PATH = `${DOCUMENTI_PATH}/archivio`;

/* ── Dichiarazioni dello studente ─────────────────────────────────────── */

/*
 * Il modello è quello dei documenti privacy del percorso: lo studente di
 * almeno 14 anni si iscrive e acconsente da sé (art. 2-quinquies del Codice
 * privacy), la scuola non raccoglie consensi per conto della Fondazione. Il
 * modulo firmato dai genitori resta solo per foto e video dell'evento.
 * La casella è una sola, e il testo che lo studente accetta si salva intero con
 * l'iscrizione: i pezzi servono al form per mettere i due link al loro posto.
 */
export const DICHIARAZIONE_STUDENTE: readonly { testo: string; href?: string }[] = [
  { testo: "Ho almeno 14 anni, ho letto l'" },
  { testo: "informativa privacy", href: INFORMATIVA_STUDENTI_PATH },
  { testo: ", accetto il " },
  { testo: "regolamento", href: REGOLAMENTO_PATH },
  { testo: " e chiedo di essere iscritto/a al percorso." },
];

export const DICHIARAZIONE_STUDENTE_TESTO = DICHIARAZIONE_STUDENTE.map((x) => x.testo).join("");

/* ── Modulo di autorizzazione per le famiglie ─────────────────────────── */

/**
 * Modulo su foto e video che il referente stampa e fa firmare, in due
 * versioni: per lo studente minorenne lo firma il genitore, lo studente
 * maggiorenne lo firma da sé. Le due scelte, A e B, sono facoltative e i loro
 * testi stanno in `../informativa-immagini/content.ts`. La partecipazione al
 * corso non è nel modulo: lo studente di almeno 14 anni vi acconsente da sé
 * al momento dell'iscrizione.
 */
/**
 * Impegni dei docenti, referente e docenti del progetto, dal documento
 * «Istruzioni per il docente referente e i docenti del progetto». Ogni
 * docente li accetta nella sua area al primo accesso, prima di vedere i dati
 * degli studenti, e li ritrova nella pagina pubblica del documento
 * (`ISTRUZIONI_DOCENTE` in `documenti.ts`): un testo solo per i due posti.
 * Chi li cambia cambia anche `ISTRUZIONI_DOCENTE.aggiornato`, e da quel
 * momento ogni docente li accetta di nuovo.
 */
export const ISTRUZIONI_REFERENTE = [
  "custodire con cura le credenziali e non condividerle;",
  "accedere soltanto agli studenti del proprio istituto;",
  "usare nome, email, classe, avanzamento, riflessioni e domande delle lezioni, squadra e progetto degli studenti solo per seguire il percorso formativo;",
  "se è il referente, indicare come docenti del progetto solo colleghi dell'istituto che seguono il percorso, e revocarne l'accesso quando non lo seguono più;",
  "non esportare, scaricare, fotografare o inoltrare dati e contenuti, salvo quanto strettamente richiesto dall'attività scolastica e autorizzato dall'istituto;",
  "non usare i dati per contattare gli studenti al di fuori delle normali attività scolastiche;",
  "segnalare subito a info@bioergotech.org accessi anomali, perdita di credenziali, errori o richieste degli studenti;",
  "interrompere l'uso dell'account alla conclusione del corso o quando l'istituto o il referente revoca il ruolo. L'accesso viene disattivato entro un mese dalla conclusione del percorso.",
] as const;

/* ── Docenti del progetto e accettazione delle istruzioni ─────────────── */

/**
 * Quanti altri docenti dell'istituto il referente può indicare, oltre a sé.
 * Contano quelli non revocati: un tetto basso tiene corto l'elenco di chi
 * vede i dati dei ragazzi, e cinque bastano a coprire le classi di una scuola.
 */
export const DOCENTI_PROGETTO_MAX = 5;

/**
 * Gli stati di un docente del progetto. `invitato`: ha ricevuto l'accesso,
 * ma non ha ancora accettato le istruzioni e non vede dati. `attivo`: le ha
 * accettate. `revocato`: dal referente o dallo staff, con effetto immediato.
 */
export const STATI_DOCENTE_PROGETTO = [
  { value: "invitato", label: "Invitato", colore: "#8A6100" },
  { value: "attivo", label: "Attivo", colore: "#1A9E92" },
  { value: "revocato", label: "Revocato", colore: "#8896A6" },
] as const;

export type StatoDocenteProgetto = (typeof STATI_DOCENTE_PROGETTO)[number]["value"];

export const statoDocenteLabel = (v: string): string =>
  STATI_DOCENTE_PROGETTO.find((s) => s.value === v)?.label ?? v;

export const statoDocenteColore = (v: string): string =>
  STATI_DOCENTE_PROGETTO.find((s) => s.value === v)?.colore ?? "#4A5568";

/**
 * Ogni quanto si può rimandare l'invito allo stesso docente. Ogni invio
 * genera un link di accesso nuovo: un tetto evita che un doppio clic, o una
 * mano poco attenta, riempia di link la casella di un collega.
 */
export const RIMANDA_INVITO_MINUTI = 10;

/**
 * Il link della password, rimandato in una volta a tutti gli studenti
 * dell'istituto che non sono mai entrati. Serve quando la posta della
 * scuola ha bloccato le email esterne e nessuno ha ricevuto il primo link:
 * l'iscrizione c'e, non va rifatta, manca solo il link. Una volta ogni
 * dieci minuti per istituto, e al massimo cento studenti per volta: chi
 * resta fuori dal giro lo raggiunge l'invio successivo.
 */
export const RIMANDA_TUTTI_MINUTI = 10;
export const RIMANDA_TUTTI_MAX = 100;
/**
 * Chi ha ricevuto un link da meno di cosi, alla registrazione o dal bottone
 * sulla riga, resta fuori dall'invio a tutti: un link nuovo annulla il
 * precedente, e lo studente che apre l'email appena arrivata lo troverebbe
 * scaduto. Piu corto del tempo d'attesa, cosi l'invio successivo lo
 * raggiunge sempre, anche con qualche secondo di differenza fra gli orologi.
 */
export const RIMANDA_TUTTI_RECENTE_MINUTI = 5;

/**
 * La dichiarazione del referente quando indica un collega. Al posto di un
 * nuovo modulo firmato dal dirigente: si salva con l'invito, testo compreso,
 * e l'istituto ne riceve notizia al suo indirizzo istituzionale.
 */
export const DICHIARAZIONE_INVITO_DOCENTE_TESTO =
  "Dichiaro che il docente indicato insegna nel nostro istituto, che l'istituto ne è informato e che mi affianca nel seguire gli studenti del percorso.";

/** Il valore di `licei_accettazioni.documento` per le istruzioni dei docenti. */
export const DOCUMENTO_ISTRUZIONI_DOCENTE = "istruzioni_docente";

/**
 * La casella che ogni docente, referente compreso, spunta al primo accesso e
 * a ogni nuova versione delle istruzioni, prima di vedere i dati degli
 * studenti.
 */
export const ACCETTAZIONE_ISTRUZIONI_DOCENTE_TESTO =
  "Ho letto e accetto le istruzioni per i docenti e l'informativa privacy per scuole e docenti referenti.";

/* ── Riflessioni lette dai docenti: l'avviso agli studenti ────────────── */

/**
 * L'email una tantum agli iscritti (confermati e in attesa) quando i docenti
 * dell'istituto cominciano a leggere riflessioni e domande. Qui il testo,
 * perche lo usano sia l'email sia l'anteprima nel pannello dello staff: chi
 * preme il bottone legge esattamente quello che parte. Fra i due pezzi va il
 * link all'informativa per gli studenti.
 */
export const AVVISO_RIFLESSIONI_OGGETTO = "Percorso Biotecnologie e IA: chi legge le tue riflessioni";
export const AVVISO_RIFLESSIONI_TESTO = {
  apertura:
    "Da oggi i docenti del tuo istituto che seguono il percorso possono leggere le riflessioni e le domande che invii nelle lezioni. Quelle che hai già inviato le potranno leggere tre giorni dopo che la piattaforma te lo segnala, a meno che tu scelga che restino solo allo staff. Il commento lo legge sempre e solo lo staff.",
  informativa: "L'informativa aggiornata è qui:",
  dubbi: "Per qualsiasi dubbio scrivi a info@bioergotech.org.",
} as const;

/* ── Riflessioni inviate prima dell'avviso: ai docenti, salvo un no ──── */

/**
 * Le consegne salvate prima che lo studente vedesse l'avviso nel box della
 * lezione (`condivisa_referente_at` null). Decisione della Fondazione: le
 * leggono anche i docenti del suo istituto, ma non subito. La piattaforma
 * lo segnala allo studente (nel box della lezione, nella sua area o nella
 * pagina del link diretto) e, dalla prima volta che glielo mostra
 * (`avvisato_at`), passano `GIORNI_PREAVVISO_RIFLESSIONI` giorni prima che
 * i docenti le leggano. Nel frattempo, e anche dopo, lo studente puo dire
 * «Va bene» (le leggono subito) o «Preferisco di no» (restano allo staff),
 * e cambiare idea quando vuole. Ognuno per se, mai una scelta di classe;
 * nessuna risposta gia segnata; nessuna email.
 *
 * Si registra in `licei_accettazioni`, una riga per studente: `documento`
 * e `versione` qui sotto, e in `testo` l'avviso mostrato, quando e stato
 * mostrato la prima volta, la scelta, quando, e l'etichetta del bottone
 * premuto, congelati dal server. La versione resta quella della prima
 * stesura: le scelte gia registrate restano valide con la regola nuova.
 */
export const DOCUMENTO_RIFLESSIONI_PASSATE = "riflessioni_passate";
export const VERSIONE_RIFLESSIONI_PASSATE = "2026-10-13";

/**
 * Quanti giorni dopo il primo avviso i docenti leggono le consegne di prima
 * di chi non ha risposto. Si contano dall'ora esatta in cui l'avviso e stato
 * mostrato: tre giorni sono 72 ore.
 */
export const GIORNI_PREAVVISO_RIFLESSIONI = 3;

const GIORNO_MS = 24 * 60 * 60 * 1000;

/**
 * L'avviso, prima e dopo la data. `{data}` e `avvisato_at` piu i giorni di
 * preavviso, come «20 ottobre» (`dataRiflessioniPassate`).
 */
export const AVVISO_RIFLESSIONI_PASSATE = {
  prima:
    "Dal {data} i docenti del tuo istituto che seguono il percorso potranno leggere anche le riflessioni e le domande che hai inviato prima. Servono a seguire il tuo percorso. Il commento resta comunque solo allo staff.",
  dopo:
    "Dal {data} i docenti del tuo istituto che seguono il percorso possono leggere anche le riflessioni e le domande che hai inviato prima. Servono a seguire il tuo percorso. Il commento resta comunque solo allo staff.",
} as const;

/** I due bottoni. Nessuno dei due e preselezionato. */
export const ETICHETTE_RIFLESSIONI_PASSATE = {
  si: "Va bene",
  no: "Preferisco di no",
} as const;

export type SceltaRiflessioniPassate = keyof typeof ETICHETTE_RIFLESSIONI_PASSATE;

export const sceltaRiflessioniPassateValida = (v: unknown): v is SceltaRiflessioniPassate =>
  v === "si" || v === "no";

/** Quello che lo studente legge dopo aver premuto uno dei due bottoni. */
export const ESITO_RIFLESSIONI_PASSATE = {
  si: "I docenti del tuo istituto possono leggere anche le riflessioni e le domande che hai inviato prima.",
  no: "Le riflessioni e le domande che hai inviato prima restano visibili solo allo staff.",
} as const;

export const TITOLO_RIFLESSIONI_PASSATE = "Le tue riflessioni e i docenti";
export const NOTA_RIFLESSIONI_PASSATE = "Puoi cambiare idea quando vuoi dalla tua area.";

/** Da quando, senza una scelta, i docenti leggono le consegne di prima. */
export const visibiliDalRiflessioniPassate = (avvisatoAt: string | Date): Date =>
  new Date(new Date(avvisatoAt).getTime() + GIORNI_PREAVVISO_RIFLESSIONI * GIORNO_MS);

const FUSO_ITALIA = "Europe/Rome";
const annoInItalia = (d: Date): string =>
  new Intl.DateTimeFormat("it-IT", { year: "numeric", timeZone: FUSO_ITALIA }).format(d);

/**
 * Una data dell'avviso come «20 ottobre», con l'anno solo se non e quello
 * di `adesso`. Ora italiana, sul server come nel browser.
 */
export const dataRiflessioniPassate = (data: Date, adesso: Date = new Date()): string =>
  new Intl.DateTimeFormat("it-IT", {
    day: "numeric",
    month: "long",
    ...(annoInItalia(data) !== annoInItalia(adesso) ? { year: "numeric" as const } : {}),
    timeZone: FUSO_ITALIA,
  }).format(data);

/**
 * Il testo dell'avviso per chi non ha ancora scelto: al futuro prima di
 * `visibiliDal`, al presente da quel momento. Lo stesso testo lo mostra il
 * browser e lo congela il server. `passata` dice se la data e gia passata,
 * quando lo sa il server con la sua ora: il browser lo passa, cosi un
 * orologio indietro non dice «potranno» quando i docenti leggono gia.
 */
export const testoAvvisoRiflessioniPassate = (
  visibiliDal: Date,
  adesso: Date = new Date(),
  passata: boolean = adesso.getTime() >= visibiliDal.getTime(),
): string =>
  (passata ? AVVISO_RIFLESSIONI_PASSATE.dopo : AVVISO_RIFLESSIONI_PASSATE.prima).replace(
    "{data}",
    dataRiflessioniPassate(visibiliDal, adesso),
  );

/**
 * I docenti dell'istituto leggono le consegne di prima di questo studente?
 * - «Va bene» (`si`): si, subito;
 * - «Preferisco di no» (`no`), o un valore che non si riconosce: no;
 * - nessuna scelta: si, ma solo da `GIORNI_PREAVVISO_RIFLESSIONI` giorni
 *   dopo il primo avviso mostrato; mai se l'avviso non e mai stato mostrato.
 * La regola dei docenti, calcolata sul server con l'ora del server. Allo
 * studente arriva gia calcolata (`visibili`, nelle rotte): il box della
 * lezione la rifa con l'ora del dispositivo solo se quel campo manca.
 */
export const riflessioniPassateVisibili = (
  stato: { scelta: unknown; avvisato_at: string | null },
  adesso: Date = new Date(),
): boolean => {
  if (stato.scelta === "si") return true;
  if (stato.scelta != null) return false;
  if (!stato.avvisato_at) return false;
  const dal = visibiliDalRiflessioniPassate(stato.avvisato_at).getTime();
  return !Number.isNaN(dal) && adesso.getTime() >= dal;
};

/**
 * La card della console dei docenti con il link diretto all'avviso
 * (`RIFLESSIONI_STUDENTE_PATH`, piu sotto): il docente lo copia e lo da agli
 * studenti, senza email.
 */
export const LINK_RIFLESSIONI_STUDENTI_TITOLO = "Link da dare agli studenti";
export const LINK_RIFLESSIONI_STUDENTI_TESTO =
  "Gli studenti lo aprono, accedono e vedono l'avviso sulle riflessioni inviate prima: dopo tre giorni le vedete anche voi, a meno che scelgano di no. Con «Va bene» le vedete subito.";

/** La nota per i docenti sulle consegne inviate prima dell'avviso. */
export const NOTA_RIFLESSIONI_PASSATE_DOCENTI =
  "Le consegne inviate prima dell'avviso diventano visibili tre giorni dopo che lo studente ha visto l'avviso, o subito se ha scelto «Va bene». Restano riservate se ha scelto che restino allo staff.";

export const AUTORIZZAZIONE_NOTA_CUSTODIA =
  "Il presente modulo va consegnato firmato al docente referente dell'istituto, che lo conserva agli atti della scuola. Non va inviato a Fondazione bioERGOtech né caricato su alcun sito: agli organizzatori arriva solo l'elenco minimo degli studenti partecipanti con le scelte A e B.";

/* ═══════════════════════════════════════════════════════════════════════
   Fase 3. Squadre, progetti, Commissione e finalisti
   ═══════════════════════════════════════════════════════════════════════

   Le prime due fasi portano lo studente dentro. Questa gli fa produrre
   qualcosa e la fa giudicare: la squadra si forma (art. 3), consegna un
   progetto, la Commissione lo valuta sui criteri dell'art. 7 e i primi
   dieci salgono sul palco del 10 dicembre (art. 6).
   ═══════════════════════════════════════════════════════════════════════ */

export const STUDENTE_SLUG = "studente";
export const COMMISSIONE_SLUG = "commissione";

export const STUDENTE_PATH = `${LICEI_PATH}/${STUDENTE_SLUG}`;
export const COMMISSIONE_PATH = `${LICEI_PATH}/${COMMISSIONE_SLUG}`;

/**
 * La pagina con il solo avviso sulle riflessioni inviate prima, e la
 * scelta: il link diretto che i docenti danno agli studenti. Riservata e
 * noindex, come l'area dello studente.
 */
export const RIFLESSIONI_STUDENTE_PATH = `${STUDENTE_PATH}/riflessioni`;

/**
 * Quanti studenti in una squadra.
 *
 * Da uno a sei, dal 2 novembre 2026: la Fondazione ha cambiato la regola
 * del bando, che prima diceva da due a cinque. Uno studente può quindi
 * consegnare da solo. Il tetto vale anche a database, nel trigger
 * `licei_squadra_capienza` (migrazione 20261221000000): i due numeri vanno
 * cambiati insieme. Per i premi parte tutta la squadra (`PREMI_LICEI`,
 * "fino a 6 studenti").
 *
 * Il minimo vale alla consegna, non alla creazione: una squadra nasce con
 * il suo fondatore e cresce nei giorni successivi.
 */
export const SQUADRA_MIN = 1;
export const SQUADRA_MAX = 6;

/** Una squadra sta dentro un solo istituto. Il perché è nella FAQ e nella migrazione. */
export const SQUADRA_UN_SOLO_ISTITUTO = true;

/**
 * Il termine definitivo per la consegna dei progetti: mercoledì 25 novembre
 * 2026, a fine giornata in Italia. Lo ha fissato la Fondazione il 4 novembre
 * 2026; dopo, i progetti passano alla valutazione. Sta nel codice e non in
 * `licei_config` perché è definitivo: il server lo applica da solo, e dopo
 * quell'ora non si salva e non si consegna più, qualunque sia
 * l'interruttore "Consegna dei progetti" (che serve ad aprirle prima).
 * Spostarlo richiede una modifica qui. Lo staff, come per le altre fasi,
 * può ancora intervenire.
 */
export const SCADENZA_CONSEGNA = "2026-11-25T23:59:59+01:00";
/**
 * La chiusura del percorso (spegnere gli accessi, cancellare i dati) resta
 * bloccata fino a questo momento: studenti, docenti, commissione e mentor
 * devono poter lavorare fino all'evento del 10 e 11 dicembre compreso, e un
 * clic sbagliato nel pannello non deve poterlo impedire. Lo controlla la
 * rotta (app/api/eventi/licei/admin/chiusura), non solo il pannello.
 * Deciso dalla Fondazione il 18 novembre 2026.
 */
export const CHIUSURA_SBLOCCATA_DAL = "2026-12-12T00:00:00+01:00";
export const CHIUSURA_SBLOCCATA_LABEL = "sabato 12 dicembre 2026";
export const chiusuraBloccata = (adesso: Date = new Date()): boolean =>
  adesso.getTime() < Date.parse(CHIUSURA_SBLOCCATA_DAL);

export const SCADENZA_CONSEGNA_LABEL = "mercoledì 25 novembre 2026, ore 23:59";

/**
 * La consegna tardiva: solo per le scuole che lo staff indica in
 * licei_config (CHIAVE_CONSEGNA_TARDIVA, id delle adesioni separati da
 * virgola), squadre e consegna restano aperte fino a qui. Deciso dalla
 * Fondazione il 4 dicembre 2026 per una scuola che non era riuscita a
 * consegnare: niente annunci, per gli studenti e una consegna come le altre.
 *
 * Un progetto consegnato nella finestra tardiva e fuori concorso: niente
 * giudici, niente classifica, niente finalisti (consegnaFuoriConcorso). Conta
 * per l'attestato, che pero non dice "valutato dalla Commissione".
 */
export const SCADENZA_CONSEGNA_TARDIVA = "2026-12-10T23:59:59+01:00";
export const SCADENZA_CONSEGNA_TARDIVA_LABEL = "giovedì 10 dicembre 2026, ore 23:59";
export const CHIAVE_CONSEGNA_TARDIVA = "consegna_tardiva_adesioni";

/** La finestra tardiva e aperta adesso (per le scuole indicate)? */
export const finestraTardivaAperta = (adesso: number = Date.now()): boolean =>
  !ARCHIVE_MODE && adesso <= Date.parse(SCADENZA_CONSEGNA_TARDIVA);

/**
 * Da quando una consegna e fuori concorso: dall'apertura della finestra
 * tardiva, non dal 25 novembre alle 23:59:59 al secondo. Il cancello legge
 * l'ora prima di salvare, e una consegna partita all'ultimo istante del 25
 * puo finire scritta qualche millisecondo dopo: era in tempo e resta in
 * concorso. Fra il 26 novembre e il 3 dicembre poteva consegnare solo lo
 * staff, e quelle consegne sono gia passate per lo smistamento: restano come
 * sono. Dal 4 dicembre consegna solo la scuola con la finestra tardiva.
 * Lo stesso confine sta nella policy dei giudici (migrazione 20261231800000).
 */
export const FUORI_CONCORSO_DAL = "2026-12-04T00:00:00+01:00";

/** Un progetto consegnato nella finestra tardiva: fuori concorso. */
export const consegnaFuoriConcorso = (consegnatoAt: string | null | undefined): boolean => {
  if (!consegnatoAt) return false;
  const t = Date.parse(consegnatoAt);
  return Number.isFinite(t) && t >= Date.parse(FUORI_CONCORSO_DAL);
};

/** Gli id delle adesioni con la consegna tardiva, dal valore della chiave. */
export const adesioniConsegnaTardiva = (valore: string | null | undefined): Set<string> =>
  new Set(
    String(valore ?? "")
      .split(/[\s,;]+/)
      .map((x) => x.trim().toLowerCase())
      .filter(Boolean),
  );

/* ── Avviso ai docenti: squadre fino a 6, e se qualcosa non va ──────── */

/**
 * L'email una tantum ai docenti (referenti delle adesioni confermate e
 * docenti del progetto) che lo staff invia dal pannello. Il testo sta qui
 * perche lo usano sia l'email sia l'anteprima nel pannello: chi preme il
 * bottone legge esattamente quello che parte. Ogni docente riceve la sua
 * copia, quindi il registro e "Lei".
 */
export const AVVISO_SQUADRE_OGGETTO = `Squadre fino a ${SQUADRA_MAX} studenti . ${LICEI.titolo}`;
export const AVVISO_SQUADRE_TESTO = {
  apertura: "Le scriviamo con un aggiornamento sul percorso.",
  squadre: `Le squadre ora possono avere fino a ${SQUADRA_MAX} studenti, sempre dello stesso istituto, e il progetto si può presentare anche da soli. Per i premi conta tutta la squadra. Chi ha già una squadra non deve fare nulla: se vuole allargarsi, lo studente che l'ha creata passa il codice ai nuovi compagni.`,
  correzioniIntro: "In queste settimane abbiamo anche risolto i problemi che ci sono stati segnalati:",
  correzioni: [
    "dopo l'accesso gli studenti arrivano direttamente alle lezioni del corso;",
    "dalla console può correggere l'email di uno studente che l'ha scritta male e non è ancora riuscito a entrare;",
    "su un computer condiviso la pagina mostra con quale account si è collegati e permette di uscire;",
    "la pagina non si blocca più quando il browser la traduce in automatico;",
    "nella console vede quali suoi studenti si sono iscritti ai talk.",
  ],
  riscontro:
    "Le chiediamo un riscontro: funziona tutto, per Lei e per i suoi studenti? Se qualcosa non va, basta rispondere a questa email: lo sistemiamo noi. Gli studenti possono rivolgersi a Lei o scrivere a info@bioergotech.org.",
  grazie: "Grazie per il lavoro che sta facendo con i ragazzi.",
  firma: ["Un cordiale saluto,", "Guido Putignano", "Fondazione bioERGOtech"],
} as const;

/* ── Notizie dal percorso, agli studenti ─────────────────────────────── */

/**
 * L'email agli studenti iscritti (confermati e in attesa) con le notizie
 * del percorso: il prossimo talk, il percorso su Instagram con gli ultimi
 * post (link e immagini, caricati dallo staff nel pannello) e le squadre
 * fino a 6. E una comunicazione sul
 * percorso, quindi rientra nell'iscrizione; un'email solo per chiedere di
 * seguire Instagram no, perche newsletter e iniziative future sono una
 * scelta separata (informativa studenti).
 *
 * Parte una volta per edizione: per la prossima si cambiano
 * `EDIZIONE_NOTIZIE` e, se serve, i testi. Il testo e condiviso dall'email
 * e dall'anteprima nel pannello.
 */
export const EDIZIONE_NOTIZIE = "2026-11";
/**
 * L'oggetto: con un talk in arrivo e il talk, perche e la notizia che fa
 * aprire l'email ("Lunedì 9 novembre: talk con Emanuele Memmola, e altre
 * novità"); senza, le novita.
 */
export const oggettoNotizie = (talk: { giorno: string; relatore: string } | null): string =>
  talk
    ? `${talk.giorno}: talk con ${talk.relatore}, e altre novità`
    : `Novità dal percorso ${LICEI.titolo}`;

export const NOTIZIE_STUDENTI_TESTO = {
  /** Il testo che i client di posta mostrano accanto all'oggetto, prima di aprire. */
  anteprima: "Il prossimo talk con gli esperti, il percorso su Instagram e la consegna dei progetti entro il 25 novembre.",
  anteprimaSenzaTalk: "Il percorso su Instagram e la consegna dei progetti entro il 25 novembre.",
  apertura: "ecco le novità del percorso.",
  talkTitolo: "Il prossimo talk con gli esperti",
  talkInvito: "Ti iscrivi dalla pagina del talk, e lì trovi anche il link per collegarti.",
  talkBottone: "Vai al talk",
  instagramTitolo: "Segui il percorso su Instagram",
  instagram:
    "Su @bioergotech annunciamo i talk con gli esperti, raccontiamo il dietro le quinte del percorso e, a dicembre, l'evento finale con i progetti sul palco.",
  instagramPost: "Gli ultimi post:",
  postSenzaTitolo: "Guarda il post",
  instagramBottone: "Segui @bioergotech",
  squadreTitolo: "Squadre e consegna del progetto",
  squadre: `Ora una squadra può avere fino a ${SQUADRA_MAX} studenti della tua stessa scuola, e il progetto si può fare anche da soli. Se la vostra squadra cresce, chi l'ha creata passa il codice ai nuovi compagni. Il progetto si consegna dalla vostra area entro ${SCADENZA_CONSEGNA_LABEL}: lo scrivete insieme, e la consegna la fa il capitano.`,
  problemi:
    "Se qualcosa non funziona, dillo al tuo docente referente o rispondi a questa email: lo sistemiamo noi.",
} as const;

/* ── Interruttori delle fasi ──────────────────────────────────────────── */

/**
 * Ogni fase ha il suo stato e parte chiusa. Si aprono in ordine e a mano:
 * aprire le consegne prima che esistano le squadre, o la valutazione prima
 * che esistano i progetti, produce schermate senza niente da mostrare.
 */
export type StatoSquadre = "chiuse" | "aperte";
export type StatoConsegne = "chiuse" | "aperte";
export type StatoValutazione = "chiusa" | "aperta";

export const STATO_SQUADRE_DEFAULT: StatoSquadre = "chiuse";
export const STATO_CONSEGNE_DEFAULT: StatoConsegne = "chiuse";
export const STATO_VALUTAZIONE_DEFAULT: StatoValutazione = "chiusa";

export const squadreAperte = (stato: StatoSquadre): boolean =>
  !ARCHIVE_MODE && stato === "aperte";

/** Il termine della consegna è passato? */
export const consegnaScaduta = (adesso: number = Date.now()): boolean =>
  adesso > Date.parse(SCADENZA_CONSEGNA);

export const consegneAperte = (stato: StatoConsegne, adesso: number = Date.now()): boolean =>
  !ARCHIVE_MODE && stato === "aperte" && !consegnaScaduta(adesso);

export const valutazioneAperta = (stato: StatoValutazione): boolean =>
  !ARCHIVE_MODE && stato === "aperta";

/* ── Stati del progetto ───────────────────────────────────────────────── */

export const STATI_PROGETTO = [
  { value: "bozza", label: "Bozza", colore: "#8A6100" },
  { value: "consegnato", label: "Consegnato", colore: "#1A9E92" },
  { value: "ritirato", label: "Ritirato", colore: "#8896A6" },
] as const;

export type StatoProgetto = (typeof STATI_PROGETTO)[number]["value"];

export const statoProgettoLabel = (v: string): string =>
  STATI_PROGETTO.find((s) => s.value === v)?.label ?? v;

export const statoProgettoColore = (v: string): string =>
  STATI_PROGETTO.find((s) => s.value === v)?.colore ?? "#4A5568";

/* ── Il modulo di consegna ────────────────────────────────────────────── */

/**
 * Sei domande, una per criterio dell'art. 7.
 *
 * Non è un questionario: è la griglia di valutazione girata in domande. Se
 * la Commissione assegna 15 punti agli aspetti etici, il modulo li deve
 * chiedere, altrimenti valuta qualcosa che a nessuno è stato chiesto e i
 * ragazzi perdono punti su un capitolo che non sapevano di dover scrivere.
 *
 * Il limite di caratteri è basso di proposito. Sintetizzare fa parte del
 * lavoro, e una Commissione che legge trenta progetti legge davvero solo
 * quelli che stanno in una pagina.
 */
export const CAMPI_PROGETTO = [
  {
    campo: "problema",
    label: "Il problema",
    aiuto:
      "Quale problema reale avete scelto, e perché conta. Ambito sanitario, ambientale o industriale.",
    max: 800,
    criterio: "Innovatività e originalità",
  },
  {
    campo: "soluzione",
    label: "La vostra soluzione",
    aiuto:
      "Che cosa proponete, in concreto. Che cosa la rende diversa da quello che già esiste.",
    max: 1200,
    criterio: "Innovatività e originalità",
  },
  {
    campo: "tecnologie",
    label: "Biotecnologie e intelligenza artificiale impiegate",
    aiuto:
      "Quali tecnologie usereste e come. Non serve saperle già usare: serve che il percorso da qui a lì stia in piedi.",
    max: 1000,
    criterio: "Fattibilità tecnica",
  },
  {
    campo: "impatto",
    label: "Impatto atteso",
    aiuto: "Chi ne trae beneficio, quanti sono, e come vi accorgereste che sta funzionando.",
    max: 800,
    criterio: "Impatto potenziale",
  },
  {
    campo: "etica",
    label: "Aspetti etici",
    aiuto:
      "Che cosa potrebbe andare storto, chi potrebbe essere danneggiato, come lo terreste sotto controllo. Vale 15 punti su 100: non è una formalità.",
    /** Per la scuola con la consegna tardiva, che non va ai giudici: senza i punti. */
    aiutoTardiva:
      "Che cosa potrebbe andare storto, chi potrebbe essere danneggiato, come lo terreste sotto controllo. Non è una formalità.",
    max: 800,
    criterio: "Aspetti etici",
  },
  {
    campo: "metodo",
    label: "Come avete lavorato",
    aiuto:
      "Come vi siete divisi il lavoro, come avete deciso quando non eravate d'accordo, che cosa rifareste diversamente.",
    max: 800,
    criterio: "Lavoro di squadra e metodo",
  },
] as const;

export type CampoProgetto = (typeof CAMPI_PROGETTO)[number]["campo"];

export const TITOLO_MAX = 120;
export const SQUADRA_NOME_MAX = 60;

/**
 * Un link, non un caricamento. Il sito non conserva file prodotti da minori
 * se può evitarlo, e una presentazione su Drive o un video su YouTube fanno
 * lo stesso lavoro restando in mano a chi li ha fatti.
 */
export const NOTA_MATERIALI =
  "Se avete una presentazione, un video o un prototipo, incollate qui il link e controllate che sia visibile a chi lo apre senza essere loggato. Non carichiamo file su questo sito.";

/**
 * Avviso sopra i campi del progetto. I progetti parlano di biotecnologie e
 * salute, e un esempio vero (il nonno, la compagna di classe) è la cosa più
 * naturale da scrivere: ma sarebbe un dato sanitario di una persona reale,
 * letto dalla Commissione e dal referente. Meglio dirlo prima.
 */
export const NOTA_DATI_PROGETTO =
  "Nei testi del progetto non inserite informazioni sulla salute o altri dati personali vostri o di persone reali, nemmeno come esempio: la Commissione e il docente referente leggono quello che scrivete. Descrivete il problema in modo generale o con casi inventati.";

/** Lo stesso avviso per la scuola con la consegna tardiva, che non va alla Commissione. */
export const NOTA_DATI_PROGETTO_TARDIVA =
  "Nei testi del progetto non inserite informazioni sulla salute o altri dati personali vostri o di persone reali, nemmeno come esempio: la Fondazione e il docente referente leggono quello che scrivete. Descrivete il problema in modo generale o con casi inventati.";

export const NOTA_CONSEGNA =
  "Una volta consegnato, il progetto non è più modificabile. Fino ad allora resta una bozza che potete salvare e riprendere quando volete, e che nessuno all'infuori della vostra squadra può leggere.";

/* ── Commissione (art. 8) ─────────────────────────────────────────────── */

/**
 * I ruoli dell'art. 8. L'ultimo è quello che spiega la colonna
 * `diritto_voto`: il referente del consorzio siede in Commissione con
 * funzioni consultive e senza diritto di voto, quindi vede i progetti e
 * scrive note, ma i suoi numeri non entrano nella media.
 */
export const RUOLI_COMMISSIONE = [
  { value: "presidente", label: "Presidente (direzione scientifica)", voto: true },
  { value: "organizzatore", label: "Ente organizzatore (SafesPro)", voto: true },
  { value: "esperto", label: "Esperto esterno (ricerca e università)", voto: true },
  { value: "impresa", label: "Impresa e mentor", voto: true },
  { value: "consorzio", label: "Referente consorzio istituti superiori (senza voto)", voto: false },
] as const;

export type RuoloCommissione = (typeof RUOLI_COMMISSIONE)[number]["value"];

export const ruoloCommissioneLabel = (v: string): string =>
  RUOLI_COMMISSIONE.find((r) => r.value === v)?.label ?? v;

/** Somma dei punti dei criteri: deve fare 100, e il test lo verifica. */
export const PUNTEGGIO_TOTALE_CRITERI = CRITERI_LICEI.reduce((s, c) => s + c.punti, 0);

export const NOTA_VALUTAZIONE_INDIPENDENTE =
  "Vede solo le sue schede. Il punteggio degli altri commissari non le compare, e non è riservatezza fine a se stessa: un voto letto prima di dare il proprio lo tira verso di sé, e la media di cinque giudizi ancorati vale meno di cinque giudizi indipendenti.";

/* ── Finalisti (art. 6) ───────────────────────────────────────────────── */

/**
 * I finalisti non si iscrivono all'evento: ci vengono iscritti. Sono già
 * nel database con nome, cognome ed email, hanno già l'autorizzazione dei
 * genitori in segreteria, e devono salire sul palco. Chiedergli di
 * ricompilare un modulo di iscrizione sarebbe un ostacolo in più fra loro e
 * una sedia che è già la loro.
 */
export const SESSIONE_FINALISTI = "giorno-1";

export const NOTA_ISCRIZIONE_UFFICIO =
  "Iscrive all'evento del 10 dicembre tutti i componenti confermati delle squadre finaliste, senza mandare nessuna email: i ragazzi lo scoprono alle 8:35 del 10 dicembre, con l'email della scheda Comunicazioni. L'operazione si può ripetere senza creare doppioni: chi risulta già iscritto viene lasciato dov'è.";

/* ── Podio (art. 6) ───────────────────────────────────────────────────── */

/**
 * Il premio che spetta a una posizione, o null se quella posizione non e sul
 * podio. I dieci che salgono sul palco sono tutti finalisti, ma solo i primi
 * tre ricevono un premio: tenere separate le due cose evita che qualcuno
 * legga "finalista" come "premiato" e lo dica a una famiglia.
 */
export const premioPerPosizione = (posizione: number | null | undefined) =>
  posizione == null ? null : PREMI_LICEI.find((p) => p.posizione === posizione) ?? null;

/**
 * Il podio si decide DOPO le presentazioni dal palco, non prima.
 *
 * L'evento dura due giorni: il 10 dicembre i dieci gruppi presentano, l'11
 * c'e la premiazione. Fra i due momenti la Commissione rivede il criterio
 * "Qualita della presentazione", che sui materiali consegnati si puo solo
 * stimare e dal vivo si vede davvero. Per questo le schede si riaprono: la
 * classifica scritta serve a scegliere i dieci, il podio arriva dopo.
 */
export const NOTA_PODIO =
  "La classifica scritta sceglie i dieci che salgono sul palco. Il podio si assegna dopo le presentazioni del 10 dicembre, quando la Commissione ha rivisto la qualità dell'esposizione: fino ad allora le posizioni 1, 2 e 3 restano una proposta.";

/**
 * Nota mostrata al commissario sul criterio della presentazione. Senza,
 * darebbe un voto definitivo su una cosa che non ha ancora visto.
 */
export const NOTA_CRITERIO_PRESENTAZIONE =
  "Sui materiali consegnati questo criterio si può solo stimare. Lo rivedrà dopo le presentazioni dal palco: le schede si riaprono apposta.";
