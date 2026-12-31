/**
 * I testi dell'edizione 2026 accettati dagli studenti: informativa e
 * regolamento, in tutte le versioni uscite sul sito. NON SI MODIFICANO: sono
 * quello che gli studenti del 2026 hanno letto e accettato.
 *
 * Estratti dalla storia di git, uno per ogni testo diverso arrivato su main
 * (`commit`). `dal` e l'ora di quell'unione: il sito esce qualche minuto dopo.
 * `registrata` e la data salvata in `dichiarazioni_testo.versioni`; le due
 * versioni piu vecchie non l'avevano. Piu testi possono avere la stessa data:
 * li distingue `dal`, confrontato con `dichiarazioni_testo.ts`
 * (`versioneAccettata` in `versioni.ts`).
 */

import type { VersioneArchiviata } from "./versioni";

export const ARCHIVIO_2026: readonly VersioneArchiviata[] = [
  {
    "documento": "informativa-studenti",
    "id": "2026-10-08-1",
    "registrata": null,
    "dal": "2026-10-08T13:14:07.000Z",
    "commit": "8d688a8",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "La password la scegli tu, con il link che ricevi per email: la Fondazione non la vede.",
            "Durante il corso registriamo le lezioni completate, le riflessioni e le domande che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali) e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 12 lezioni, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: è facoltativo, non è mai preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto, con credenziali personali: vede nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, la tua squadra e il progetto della squadra. Li usa solo per seguire il percorso formativo e non vede gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard)."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione.",
            "La Fondazione non organizza video call e non comunica a mentor dati degli studenti. Se scegli di contattare autonomamente un mentor, il contatto avviene fuori dalla piattaforma e sotto la responsabilità di chi partecipa alla comunicazione: la Fondazione non riceve, non conserva e non registra messaggi o call tra studente e mentor."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni e dati di avanzamento vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "informativa-studenti",
    "id": "2026-10-08-2",
    "registrata": null,
    "dal": "2026-10-08T13:40:11.000Z",
    "commit": "54233ac",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "La password la scegli tu, con il link che ricevi per email: la Fondazione non la vede.",
            "Durante il corso registriamo le lezioni completate, le riflessioni e le domande che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali) e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 12 lezioni, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: è facoltativo, non è mai preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto, con credenziali personali: vede nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, la tua squadra e il progetto della squadra. Li usa solo per seguire il percorso formativo e non vede gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard)."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione.",
            "Nella tua area trovi l'elenco dei mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. Il contatto avviene di tua iniziativa e fuori dalla piattaforma, con un tuo indirizzo e sotto la responsabilità di chi partecipa alla comunicazione.",
            "La Fondazione non comunica ai mentor i tuoi dati e non organizza, non riceve e non registra le comunicazioni tra studente e mentor, comprese email e video call. I mentor accettano linee guida che vietano di chiedere dati non necessari, di usarli per altri scopi e di registrare le conversazioni. Se qualcosa non ti sembra adeguato, interrompi il contatto e scrivi a info@bioergotech.org; se sei minorenne, ti suggeriamo di coinvolgere il docente referente."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni e dati di avanzamento vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "informativa-studenti",
    "id": "2026-10-08-3",
    "registrata": "2026-10-08",
    "dal": "2026-10-13T08:14:45.000Z",
    "commit": "55cac2c",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "aggiornato": "2026-10-08",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "La password la scegli tu, con il link che ricevi per email: la Fondazione non la vede.",
            "Durante il corso registriamo le lezioni completate, le riflessioni e le domande che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali) e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 12 lezioni, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: è facoltativo, non è mai preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto, con credenziali personali: vede nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, la tua squadra e il progetto della squadra. Li usa solo per seguire il percorso formativo e non vede gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard)."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione.",
            "Nella tua area trovi l'elenco dei mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. Il contatto avviene di tua iniziativa e fuori dalla piattaforma, con un tuo indirizzo e sotto la responsabilità di chi partecipa alla comunicazione.",
            "La Fondazione non comunica ai mentor i tuoi dati e non organizza, non riceve e non registra le comunicazioni tra studente e mentor, comprese email e video call. I mentor accettano linee guida che vietano di chiedere dati non necessari, di usarli per altri scopi e di registrare le conversazioni. Se qualcosa non ti sembra adeguato, interrompi il contatto e scrivi a info@bioergotech.org; se sei minorenne, ti suggeriamo di coinvolgere il docente referente."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni e dati di avanzamento vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "informativa-studenti",
    "id": "2026-10-13-1",
    "registrata": "2026-10-13",
    "dal": "2026-10-13T10:34:36.000Z",
    "commit": "8cc451b",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "aggiornato": "2026-10-13",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "La password la scegli tu, con il link che ricevi per email: la Fondazione non la vede.",
            "Durante il corso registriamo le lezioni completate, le riflessioni, le domande e i commenti che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali) e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 12 lezioni, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: è facoltativo, non è mai preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto e gli altri docenti dell'istituto da lui indicati, ciascuno con credenziali personali: vedono nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, la tua squadra con il tuo ruolo e il progetto della squadra. Vedono anche la riflessione e la domanda che invii nelle lezioni, quando nella lezione te lo segnaliamo. Li usano solo per seguire il percorso formativo e non vedono gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard)."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione. Riflessione e domanda le possono leggere anche i docenti del tuo istituto che seguono il percorso; il commento lo legge solo lo staff.",
            "Nella tua area trovi l'elenco dei mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. Il contatto avviene di tua iniziativa e fuori dalla piattaforma, con un tuo indirizzo e sotto la responsabilità di chi partecipa alla comunicazione.",
            "La Fondazione non comunica ai mentor i tuoi dati e non organizza, non riceve e non registra le comunicazioni tra studente e mentor, comprese email e video call. I mentor accettano linee guida che vietano di chiedere dati non necessari, di usarli per altri scopi e di registrare le conversazioni. Se qualcosa non ti sembra adeguato, interrompi il contatto e scrivi a info@bioergotech.org; se sei minorenne, ti suggeriamo di coinvolgere il docente referente."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni e dati di avanzamento vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "informativa-studenti",
    "id": "2026-10-13-2",
    "registrata": "2026-10-13",
    "dal": "2026-10-13T15:00:52.000Z",
    "commit": "38063fc",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "aggiornato": "2026-10-13",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "La password la scegli tu, con il link che ricevi per email: la Fondazione non la vede.",
            "Durante il corso registriamo le lezioni completate, le riflessioni, le domande e i commenti che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali) e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 12 lezioni, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: è facoltativo, non è mai preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto e gli altri docenti dell'istituto da lui indicati, ciascuno con credenziali personali: vedono nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, la tua squadra con il tuo ruolo e il progetto della squadra. Vedono anche la riflessione e la domanda che invii nelle lezioni, quando nella lezione te lo segnaliamo. Quelle inviate prima le vedono solo se scegli di condividerle, dalla tua area. Li usano solo per seguire il percorso formativo e non vedono gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard)."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione. Riflessione e domanda le possono leggere anche i docenti del tuo istituto che seguono il percorso; il commento lo legge solo lo staff.",
            "Nella tua area trovi l'elenco dei mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. Il contatto avviene di tua iniziativa e fuori dalla piattaforma, con un tuo indirizzo e sotto la responsabilità di chi partecipa alla comunicazione.",
            "La Fondazione non comunica ai mentor i tuoi dati e non organizza, non riceve e non registra le comunicazioni tra studente e mentor, comprese email e video call. I mentor accettano linee guida che vietano di chiedere dati non necessari, di usarli per altri scopi e di registrare le conversazioni. Se qualcosa non ti sembra adeguato, interrompi il contatto e scrivi a info@bioergotech.org; se sei minorenne, ti suggeriamo di coinvolgere il docente referente."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni e dati di avanzamento vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "informativa-studenti",
    "id": "2026-10-13-3",
    "registrata": "2026-10-13",
    "dal": "2026-10-13T18:04:04.000Z",
    "commit": "cf71ce1",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "aggiornato": "2026-10-13",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "La password la scegli tu, con il link che ricevi per email: la Fondazione non la vede.",
            "Durante il corso registriamo le lezioni completate, le riflessioni, le domande e i commenti che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali) e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 12 lezioni, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: è facoltativo, non è mai preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto e gli altri docenti dell'istituto da lui indicati, ciascuno con credenziali personali: vedono nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, la tua squadra con il tuo ruolo e il progetto della squadra. Vedono anche la riflessione e la domanda che invii nelle lezioni, quando nella lezione te lo segnaliamo. Quelle inviate prima le vedono tre giorni dopo che la piattaforma te lo segnala, a meno che tu scelga che restino solo allo staff. Li usano solo per seguire il percorso formativo e non vedono gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard)."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione. Riflessione e domanda le possono leggere anche i docenti del tuo istituto che seguono il percorso; il commento lo legge solo lo staff.",
            "Nella tua area trovi l'elenco dei mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. Il contatto avviene di tua iniziativa e fuori dalla piattaforma, con un tuo indirizzo e sotto la responsabilità di chi partecipa alla comunicazione.",
            "La Fondazione non comunica ai mentor i tuoi dati e non organizza, non riceve e non registra le comunicazioni tra studente e mentor, comprese email e video call. I mentor accettano linee guida che vietano di chiedere dati non necessari, di usarli per altri scopi e di registrare le conversazioni. Se qualcosa non ti sembra adeguato, interrompi il contatto e scrivi a info@bioergotech.org; se sei minorenne, ti suggeriamo di coinvolgere il docente referente."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni e dati di avanzamento vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "informativa-studenti",
    "id": "2026-10-13-4",
    "registrata": "2026-10-13",
    "dal": "2026-10-13T18:56:34.000Z",
    "commit": "b89c04d",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "aggiornato": "2026-10-13",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "La password la scegli tu, con il link che ricevi per email: la Fondazione non la vede.",
            "Durante il corso registriamo le lezioni completate, le riflessioni, le domande e i commenti che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali) e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 21 lezioni del corso, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: è facoltativo, non è mai preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto e gli altri docenti dell'istituto da lui indicati, ciascuno con credenziali personali: vedono nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, la tua squadra con il tuo ruolo e il progetto della squadra. Vedono anche la riflessione e la domanda che invii nelle lezioni, quando nella lezione te lo segnaliamo. Quelle inviate prima le vedono tre giorni dopo che la piattaforma te lo segnala, a meno che tu scelga che restino solo allo staff. Li usano solo per seguire il percorso formativo e non vedono gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard)."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione. Riflessione e domanda le possono leggere anche i docenti del tuo istituto che seguono il percorso; il commento lo legge solo lo staff.",
            "Nella tua area trovi l'elenco dei mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. Il contatto avviene di tua iniziativa e fuori dalla piattaforma, con un tuo indirizzo e sotto la responsabilità di chi partecipa alla comunicazione.",
            "La Fondazione non comunica ai mentor i tuoi dati e non organizza, non riceve e non registra le comunicazioni tra studente e mentor, comprese email e video call. I mentor accettano linee guida che vietano di chiedere dati non necessari, di usarli per altri scopi e di registrare le conversazioni. Se qualcosa non ti sembra adeguato, interrompi il contatto e scrivi a info@bioergotech.org; se sei minorenne, ti suggeriamo di coinvolgere il docente referente."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni e dati di avanzamento vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "informativa-studenti",
    "id": "2026-10-13-5",
    "registrata": "2026-10-13",
    "dal": "2026-10-13T20:30:54.000Z",
    "commit": "3861fdf",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "aggiornato": "2026-10-13",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "La password la scegli tu, con il link che ricevi per email: la Fondazione non la vede.",
            "Durante il corso registriamo le lezioni completate, le riflessioni, le domande e i commenti che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali), le tue iscrizioni ai talk con gli esperti e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 21 lezioni del corso, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: è facoltativo, non è mai preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto e gli altri docenti dell'istituto da lui indicati, ciascuno con credenziali personali: vedono nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, la tua squadra con il tuo ruolo e il progetto della squadra. Vedono anche la riflessione e la domanda che invii nelle lezioni, quando nella lezione te lo segnaliamo. Quelle inviate prima le vedono tre giorni dopo che la piattaforma te lo segnala, a meno che tu scelga che restino solo allo staff. Li usano solo per seguire il percorso formativo e non vedono gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard)."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione. Riflessione e domanda le possono leggere anche i docenti del tuo istituto che seguono il percorso; il commento lo legge solo lo staff.",
            "Nella tua area trovi l'elenco dei mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. Il contatto avviene di tua iniziativa e fuori dalla piattaforma, con un tuo indirizzo e sotto la responsabilità di chi partecipa alla comunicazione.",
            "La Fondazione non comunica ai mentor i tuoi dati e non organizza, non riceve e non registra le comunicazioni tra studente e mentor, comprese email e video call. I mentor accettano linee guida che vietano di chiedere dati non necessari, di usarli per altri scopi e di registrare le conversazioni. Se qualcosa non ti sembra adeguato, interrompi il contatto e scrivi a info@bioergotech.org; se sei minorenne, ti suggeriamo di coinvolgere il docente referente."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni e dati di avanzamento vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "informativa-studenti",
    "id": "2026-10-26",
    "registrata": "2026-10-26",
    "dal": "2026-10-26T12:43:41.000Z",
    "commit": "30a41ce",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "aggiornato": "2026-10-26",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "La password la scegli tu, con il link che ricevi per email: la Fondazione non la vede.",
            "Durante il corso registriamo le lezioni completate, le riflessioni, le domande e i commenti che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali), le tue iscrizioni ai talk con gli esperti e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 21 lezioni del corso, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: è facoltativo, non è mai preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto e gli altri docenti dell'istituto da lui indicati, ciascuno con credenziali personali: vedono nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, a quali talk con gli esperti ti sei iscritto, la tua squadra con il tuo ruolo e il progetto della squadra. Vedono anche la riflessione e la domanda che invii nelle lezioni, quando nella lezione te lo segnaliamo. Quelle inviate prima le vedono tre giorni dopo che la piattaforma te lo segnala, a meno che tu scelga che restino solo allo staff. Li usano solo per seguire il percorso formativo e non vedono gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard)."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione. Riflessione e domanda le possono leggere anche i docenti del tuo istituto che seguono il percorso; il commento lo legge solo lo staff.",
            "Nella tua area trovi l'elenco dei mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. Il contatto avviene di tua iniziativa e fuori dalla piattaforma, con un tuo indirizzo e sotto la responsabilità di chi partecipa alla comunicazione.",
            "La Fondazione non comunica ai mentor i tuoi dati e non organizza, non riceve e non registra le comunicazioni tra studente e mentor, comprese email e video call. I mentor accettano linee guida che vietano di chiedere dati non necessari, di usarli per altri scopi e di registrare le conversazioni. Se qualcosa non ti sembra adeguato, interrompi il contatto e scrivi a info@bioergotech.org; se sei minorenne, ti suggeriamo di coinvolgere il docente referente."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni e dati di avanzamento vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "informativa-studenti",
    "id": "2026-11-26",
    "registrata": "2026-11-26",
    "dal": "2026-11-30T06:34:53.000Z",
    "commit": "54a8787",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "aggiornato": "2026-11-26",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "La password la scegli tu, con il link che ricevi per email: la Fondazione non la vede.",
            "Durante il corso registriamo le lezioni completate, le riflessioni, le domande e i commenti che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali), le tue iscrizioni ai talk con gli esperti e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso.",
            "Alla fine del corso ti mandiamo per email un questionario facoltativo e anonimo sul percorso, con un solo promemoria. Registriamo soltanto se hai risposto, per non scriverti di nuovo: le risposte sono conservate senza il tuo nome, senza il tuo account e senza data, e i tuoi docenti non le vedono."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 21 lezioni del corso, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Il questionario di fine corso serve a valutare e migliorare il percorso: la base è il legittimo interesse della Fondazione, e rispondere è facoltativo.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: è facoltativo, non è mai preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto e gli altri docenti dell'istituto da lui indicati, ciascuno con credenziali personali: vedono nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, a quali talk con gli esperti ti sei iscritto, la tua squadra con il tuo ruolo e il progetto della squadra. Vedono anche la riflessione e la domanda che invii nelle lezioni, quando nella lezione te lo segnaliamo. Quelle inviate prima le vedono tre giorni dopo che la piattaforma te lo segnala, a meno che tu scelga che restino solo allo staff. Li usano solo per seguire il percorso formativo e non vedono gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard)."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione. Riflessione e domanda le possono leggere anche i docenti del tuo istituto che seguono il percorso; il commento lo legge solo lo staff.",
            "Nella tua area trovi l'elenco dei mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. Il contatto avviene di tua iniziativa e fuori dalla piattaforma, con un tuo indirizzo e sotto la responsabilità di chi partecipa alla comunicazione.",
            "La Fondazione non comunica ai mentor i tuoi dati e non organizza, non riceve e non registra le comunicazioni tra studente e mentor, comprese email e video call. I mentor accettano linee guida che vietano di chiedere dati non necessari, di usarli per altri scopi e di registrare le conversazioni. Se qualcosa non ti sembra adeguato, interrompi il contatto e scrivi a info@bioergotech.org; se sei minorenne, ti suggeriamo di coinvolgere il docente referente."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni, dati di avanzamento e questionario di fine corso (invito e risposte) vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "informativa-studenti",
    "id": "2026-11-30",
    "registrata": "2026-11-30",
    "dal": "2026-11-30T09:20:48.000Z",
    "commit": "1fd8d91",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "aggiornato": "2026-11-30",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "La password la scegli tu, con il link che ricevi per email: la Fondazione non la vede.",
            "Durante il corso registriamo le lezioni completate, le riflessioni, le domande e i commenti che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali), le tue iscrizioni ai talk con gli esperti e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso.",
            "Alla fine del corso ti mandiamo per email un questionario facoltativo e anonimo sul percorso, con un solo promemoria. Registriamo soltanto se hai risposto, per non scriverti di nuovo: le risposte sono conservate senza il tuo nome, senza il tuo account e senza data, e i tuoi docenti non le vedono."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 21 lezioni del corso, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rilasciarti a fine percorso l'attestato di partecipazione, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Il questionario di fine corso serve a valutare e migliorare il percorso: la base è il legittimo interesse della Fondazione, e rispondere è facoltativo.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: è facoltativo, non è mai preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto e gli altri docenti dell'istituto da lui indicati, ciascuno con credenziali personali: vedono nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, a quali talk con gli esperti ti sei iscritto, la tua squadra con il tuo ruolo e il progetto della squadra, e se hai i requisiti per l'attestato di partecipazione, che a fine percorso possono scaricare per gli atti della scuola. Vedono anche la riflessione e la domanda che invii nelle lezioni, quando nella lezione te lo segnaliamo. Quelle inviate prima le vedono tre giorni dopo che la piattaforma te lo segnala, a meno che tu scelga che restino solo allo staff. Li usano solo per seguire il percorso formativo e non vedono gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard)."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione. Riflessione e domanda le possono leggere anche i docenti del tuo istituto che seguono il percorso; il commento lo legge solo lo staff.",
            "Nella tua area trovi l'elenco dei mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. Il contatto avviene di tua iniziativa e fuori dalla piattaforma, con un tuo indirizzo e sotto la responsabilità di chi partecipa alla comunicazione.",
            "La Fondazione non comunica ai mentor i tuoi dati e non organizza, non riceve e non registra le comunicazioni tra studente e mentor, comprese email e video call. I mentor accettano linee guida che vietano di chiedere dati non necessari, di usarli per altri scopi e di registrare le conversazioni. Se qualcosa non ti sembra adeguato, interrompi il contatto e scrivi a info@bioergotech.org; se sei minorenne, ti suggeriamo di coinvolgere il docente referente."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni, dati di avanzamento e questionario di fine corso (invito e risposte) vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "informativa-studenti",
    "id": "2026-12-31",
    "registrata": "2026-12-31",
    "dal": "2026-12-31T11:53:19.000Z",
    "commit": "58c83d0",
    "testo": {
      "titoloPagina": "Informativa privacy per studenti | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Come Fondazione bioERGOtech usa i dati degli studenti che partecipano al percorso online Biotecnologie e Intelligenza Artificiale.",
      "occhiello": "Privacy",
      "titolo": "Informativa privacy per studenti",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale». Questa informativa spiega in modo semplice come Fondazione bioERGOtech ETS usa i dati degli studenti che partecipano al corso.",
      "aggiornato": "2026-12-31",
      "sezioni": [
        {
          "h": "Chi usa i dati",
          "p": [
            "Il titolare del trattamento è Fondazione bioERGOtech ETS, Via Ciro Giovinazzi 70, 74123 Taranto, C.F. 90287640735, info@bioergotech.org.",
            "SafesPro, che organizza il percorso con la Fondazione, non accede ai dati degli studenti iscritti al corso. Foto e video dell'evento finale hanno un'informativa separata."
          ]
        },
        {
          "h": "Chi può iscriversi",
          "p": [
            "Il corso è destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni. Iscrivendoti dichiari di avere compiuto 14 anni.",
            "Se hai meno di 14 anni non puoi completare l'iscrizione da solo: scrivi a info@bioergotech.org insieme a un genitore o tutore."
          ]
        },
        {
          "h": "Quali dati raccogliamo",
          "p": [
            "All'iscrizione:"
          ],
          "ul": [
            "il codice del tuo istituto, che ti dà il docente referente;",
            "nome, cognome, email, classe e anno di corso."
          ],
          "dopo": [
            "Crei il tuo account su /auth/sign-up con Google oppure con la tua email e una password scelta da te. Poi entri nella scuola con il codice che ti dà il docente referente: nome, cognome ed email li prendiamo dal tuo account, e puoi correggere nome e cognome prima di iscriverti.",
            "Durante il corso registriamo le lezioni completate, le riflessioni, le domande e i commenti che invii nelle lezioni, la squadra di cui fai parte con il tuo ruolo, il progetto della squadra (titolo, ambito, testi ed eventuale link ai materiali), le tue iscrizioni ai talk con gli esperti e alcuni dati tecnici di accesso, come la data dell'ultimo accesso.",
            "Nei testi del progetto e nelle riflessioni non inserire informazioni sulla salute o altri dati personali tuoi o di persone reali: non servono al percorso.",
            "Alla fine del corso ti mandiamo per email un questionario facoltativo e anonimo sul percorso, con un solo promemoria. Registriamo soltanto se hai risposto, per non scriverti di nuovo: le risposte sono conservate senza il tuo nome, senza il tuo account e senza data, e i tuoi docenti non le vedono."
          ]
        },
        {
          "h": "Perché li usiamo e su quale base",
          "p": [
            "Per creare il tuo account, farti seguire le 21 lezioni del corso, gestire squadre e progetti, far valutare i progetti dalla Commissione e selezionare i finalisti, rilasciarti a fine percorso l'attestato di partecipazione, rispondere alle tue domande, darti assistenza e mantenere sicura la piattaforma.",
            "La base giuridica è il consenso che esprimi con l'iscrizione, che a partire dai 14 anni puoi dare da solo per i servizi online (art. 2-quinquies del Codice privacy). Puoi ritirarlo in qualsiasi momento, con la conseguente chiusura dell'account. Per la sicurezza della piattaforma e la gestione degli accessi la base è il legittimo interesse della Fondazione.",
            "Il questionario di fine corso serve a valutare e migliorare il percorso: la base è il legittimo interesse della Fondazione, e rispondere è facoltativo.",
            "Puoi scegliere separatamente di ricevere la newsletter e informazioni su future iniziative: puoi farlo nella finestra della newsletter che può comparire mentre navighi sul sito, oppure in qualsiasi momento scrivendo a info@bioergotech.org. È facoltativo, non è preselezionato e non incide sulla partecipazione.",
            "Nessuna decisione che ti riguarda è presa in modo automatico: i progetti sono valutati da persone."
          ]
        },
        {
          "h": "Chi può vedere i dati",
          "ul": [
            "Tu, che vedi i dati e i contenuti del tuo account.",
            "Il docente referente del tuo istituto e gli altri docenti dell'istituto da lui indicati, ciascuno con credenziali personali: vedono nome, cognome, email, classe, stato dell'iscrizione, se sei entrato nel corso e quante lezioni hai completato, a quali talk con gli esperti ti sei iscritto, la tua squadra con il tuo ruolo e il progetto della squadra, e se hai i requisiti per l'attestato di partecipazione, che a fine percorso possono scaricare per gli atti della scuola. Vedono anche la riflessione e la domanda che invii nelle lezioni, quando nella lezione te lo segnaliamo. Quelle inviate prima le vedono tre giorni dopo che la piattaforma te lo segnala, a meno che tu scelga che restino solo allo staff. Li usano solo per seguire il percorso formativo e non vedono gli studenti di altri istituti.",
            "I compagni della tua squadra, che vedono nome, cognome e classe. Quando il progetto viene consegnato, un'email di conferma con i nomi dei componenti arriva a tutta la squadra e al docente referente.",
            "La Commissione di valutazione, con account personali: legge i progetti consegnati con il nome della squadra e dell'istituto, senza i nomi degli studenti, ed è tenuta alla riservatezza.",
            "Il personale autorizzato della Fondazione, nei limiti necessari: gestisce iscrizioni, squadre e finalisti, legge e risponde alle riflessioni e alle domande che invii nelle lezioni, dà assistenza e si occupa della sicurezza.",
            "I fornitori tecnici della piattaforma, elencati qui sotto."
          ],
          "dopo": [
            "Se la tua squadra è tra le finaliste, nome, cognome, email e classe vengono registrati tra i partecipanti all'evento del 10 dicembre 2026, che ha una sua informativa, anche per foto e video."
          ]
        },
        {
          "h": "Fornitori tecnici",
          "ul": [
            "Supabase, per il database e l'autenticazione degli account;",
            "Vercel, per l'hosting del sito;",
            "Resend, per l'invio delle email automatiche."
          ],
          "dopo": [
            "Questi fornitori trattano i dati per conto della Fondazione, come responsabili del trattamento ai sensi dell'art. 28 GDPR, sulla base degli accordi sul trattamento dei dati che fanno parte dei rispettivi contratti. Alcuni trattamenti possono avvenire anche fuori dallo Spazio Economico Europeo, con le garanzie previste da quegli accordi (Data Privacy Framework UE-USA o clausole contrattuali standard).",
            "Se scegli di entrare con Google, l'accesso passa dal tuo account Google: Google sa che accedi al nostro sito e ci comunica i dati di base del tuo profilo, cioè nome, email e immagine. Google tratta i dati dell'accesso come titolare autonomo, secondo la propria informativa privacy. Se preferisci non usarlo, puoi registrarti con email e password."
          ]
        },
        {
          "h": "Messaggi e mentor",
          "p": [
            "La piattaforma non ha una chat o messaggi tra utenti. Le domande che invii nelle lezioni le legge e le risponde lo staff della Fondazione. Riflessione e domanda le possono leggere anche i docenti del tuo istituto che seguono il percorso; il commento lo legge solo lo staff.",
            "Nella tua area trovi l'elenco dei mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. Il contatto avviene di tua iniziativa e fuori dalla piattaforma, con un tuo indirizzo e sotto la responsabilità di chi partecipa alla comunicazione.",
            "La Fondazione non comunica ai mentor i tuoi dati e non organizza, non riceve e non registra le comunicazioni tra studente e mentor, comprese email e video call. I mentor accettano linee guida che vietano di chiedere dati non necessari, di usarli per altri scopi e di registrare le conversazioni. Se qualcosa non ti sembra adeguato, interrompi il contatto e scrivi a info@bioergotech.org; se sei minorenne, ti suggeriamo di coinvolgere il docente referente."
          ]
        },
        {
          "h": "Per quanto tempo conserviamo i dati",
          "p": [
            "Account, iscrizione, squadra, progetto, valutazioni, riflessioni, dati di avanzamento e questionario di fine corso (invito e risposte) vengono cancellati o resi anonimi entro un mese dalla conclusione del corso.",
            "Se scegli la newsletter conserviamo solo email e prova della scelta per 24 mesi, salvo revoca anticipata. L'iscrizione all'evento dei finalisti segue i tempi dell'evento."
          ]
        },
        {
          "h": "I tuoi diritti",
          "p": [
            "Puoi chiedere accesso, rettifica, cancellazione, limitazione, portabilità quando applicabile, opposizione nei casi previsti e revoca del consenso. Per esercitare i diritti scrivi a info@bioergotech.org.",
            "Puoi anche presentare reclamo al Garante per la protezione dei dati personali: www.garanteprivacy.it."
          ]
        }
      ]
    }
  },
  {
    "documento": "regolamento",
    "id": "2026-10-08-1",
    "registrata": null,
    "dal": "2026-10-08T13:14:07.000Z",
    "commit": "8d688a8",
    "testo": {
      "titoloPagina": "Regolamento di partecipazione | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Le regole per partecipare al percorso online gratuito Biotecnologie e Intelligenza Artificiale della Fondazione bioERGOtech.",
      "occhiello": "Regolamento",
      "titolo": "Regolamento di partecipazione",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale».",
      "sezioni": [
        {
          "h": "1. Il percorso",
          "p": [
            "Il percorso è gratuito, destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni, e comprende 12 lezioni su biologia e intelligenza artificiale, attività individuali o di gruppo e un progetto finale di squadra."
          ]
        },
        {
          "h": "2. Account personale",
          "p": [
            "L'account è personale. Lo studente non deve condividere password, utilizzare account di altri o permettere a terzi di accedere ai propri contenuti."
          ]
        },
        {
          "h": "3. Uso corretto della piattaforma",
          "p": [
            "Lo studente si impegna a:"
          ],
          "ul": [
            "usare un linguaggio rispettoso;",
            "non pubblicare dati personali di altre persone, materiale offensivo, illecito o non pertinente;",
            "non inserire nei testi informazioni sulla salute o altri dati personali propri o di persone reali;",
            "non copiare, diffondere o usare in modo improprio contenuti ed elaborati di altri partecipanti;",
            "chiedere assistenza a info@bioergotech.org in caso di problemi con l'account."
          ],
          "dopo": [
            "La Fondazione può sospendere o chiudere l'account in caso di uso illecito, non sicuro o gravemente contrario a queste regole, informando quando possibile lo studente e il docente referente."
          ]
        },
        {
          "h": "4. Docente referente",
          "p": [
            "Il docente referente del proprio istituto può vedere i dati indicati nell'informativa privacy, esclusivamente per seguire il percorso formativo degli studenti del proprio istituto."
          ]
        },
        {
          "h": "5. Mentor",
          "p": [
            "L'eventuale contatto con un mentor avviene su iniziativa autonoma dello studente e fuori dalla piattaforma. La Fondazione non organizza, non registra e non controlla email, video call o altri scambi tra studente e mentor."
          ]
        },
        {
          "h": "6. Elaborati e progetti",
          "p": [
            "Elaborati e progetti servono a svolgere e valutare il percorso. I progetti consegnati sono letti dalla Commissione di valutazione, senza i nomi degli studenti, e i dieci migliori vengono presentati sul palco dell'evento del 10 dicembre 2026. La Fondazione non pubblica elaborati e progetti senza una specifica comunicazione e, se necessaria, una scelta separata dell'interessato."
          ]
        },
        {
          "h": "7. Chiusura del corso",
          "p": [
            "Account e contenuti del corso sono cancellati o resi anonimi entro un mese dalla conclusione del percorso. Lo studente può chiedere in anticipo la chiusura dell'account scrivendo a info@bioergotech.org."
          ]
        }
      ]
    }
  },
  {
    "documento": "regolamento",
    "id": "2026-10-08-2",
    "registrata": null,
    "dal": "2026-10-08T13:40:11.000Z",
    "commit": "54233ac",
    "testo": {
      "titoloPagina": "Regolamento di partecipazione | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Le regole per partecipare al percorso online gratuito Biotecnologie e Intelligenza Artificiale della Fondazione bioERGOtech.",
      "occhiello": "Regolamento",
      "titolo": "Regolamento di partecipazione",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale».",
      "sezioni": [
        {
          "h": "1. Il percorso",
          "p": [
            "Il percorso è gratuito, destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni, e comprende 12 lezioni su biologia e intelligenza artificiale, attività individuali o di gruppo e un progetto finale di squadra."
          ]
        },
        {
          "h": "2. Account personale",
          "p": [
            "L'account è personale. Lo studente non deve condividere password, utilizzare account di altri o permettere a terzi di accedere ai propri contenuti."
          ]
        },
        {
          "h": "3. Uso corretto della piattaforma",
          "p": [
            "Lo studente si impegna a:"
          ],
          "ul": [
            "usare un linguaggio rispettoso;",
            "non pubblicare dati personali di altre persone, materiale offensivo, illecito o non pertinente;",
            "non inserire nei testi informazioni sulla salute o altri dati personali propri o di persone reali;",
            "non copiare, diffondere o usare in modo improprio contenuti ed elaborati di altri partecipanti;",
            "chiedere assistenza a info@bioergotech.org in caso di problemi con l'account."
          ],
          "dopo": [
            "La Fondazione può sospendere o chiudere l'account in caso di uso illecito, non sicuro o gravemente contrario a queste regole, informando quando possibile lo studente e il docente referente."
          ]
        },
        {
          "h": "4. Docente referente",
          "p": [
            "Il docente referente del proprio istituto può vedere i dati indicati nell'informativa privacy, esclusivamente per seguire il percorso formativo degli studenti del proprio istituto."
          ]
        },
        {
          "h": "5. Mentor",
          "p": [
            "Nell'area dello studente sono indicati i mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. L'eventuale contatto con un mentor avviene su iniziativa autonoma dello studente e fuori dalla piattaforma. La Fondazione non comunica ai mentor i dati degli studenti e non organizza, non registra e non controlla email, video call o altri scambi tra studente e mentor.",
            "Lo studente non invia ai mentor dati personali non necessari e segnala a info@bioergotech.org eventuali situazioni inadeguate. I mentor sono tenuti a rispettare le linee guida per i mentor pubblicate dalla Fondazione."
          ]
        },
        {
          "h": "6. Elaborati e progetti",
          "p": [
            "Elaborati e progetti servono a svolgere e valutare il percorso. I progetti consegnati sono letti dalla Commissione di valutazione, senza i nomi degli studenti, e i dieci migliori vengono presentati sul palco dell'evento del 10 dicembre 2026. La Fondazione non pubblica elaborati e progetti senza una specifica comunicazione e, se necessaria, una scelta separata dell'interessato."
          ]
        },
        {
          "h": "7. Chiusura del corso",
          "p": [
            "Account e contenuti del corso sono cancellati o resi anonimi entro un mese dalla conclusione del percorso. Lo studente può chiedere in anticipo la chiusura dell'account scrivendo a info@bioergotech.org."
          ]
        }
      ]
    }
  },
  {
    "documento": "regolamento",
    "id": "2026-10-08-3",
    "registrata": "2026-10-08",
    "dal": "2026-10-13T08:14:45.000Z",
    "commit": "55cac2c",
    "testo": {
      "titoloPagina": "Regolamento di partecipazione | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Le regole per partecipare al percorso online gratuito Biotecnologie e Intelligenza Artificiale della Fondazione bioERGOtech.",
      "occhiello": "Regolamento",
      "titolo": "Regolamento di partecipazione",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale».",
      "aggiornato": "2026-10-08",
      "sezioni": [
        {
          "h": "1. Il percorso",
          "p": [
            "Il percorso è gratuito, destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni, e comprende 12 lezioni su biologia e intelligenza artificiale, attività individuali o di gruppo e un progetto finale di squadra."
          ]
        },
        {
          "h": "2. Account personale",
          "p": [
            "L'account è personale. Lo studente non deve condividere password, utilizzare account di altri o permettere a terzi di accedere ai propri contenuti."
          ]
        },
        {
          "h": "3. Uso corretto della piattaforma",
          "p": [
            "Lo studente si impegna a:"
          ],
          "ul": [
            "usare un linguaggio rispettoso;",
            "non pubblicare dati personali di altre persone, materiale offensivo, illecito o non pertinente;",
            "non inserire nei testi informazioni sulla salute o altri dati personali propri o di persone reali;",
            "non copiare, diffondere o usare in modo improprio contenuti ed elaborati di altri partecipanti;",
            "chiedere assistenza a info@bioergotech.org in caso di problemi con l'account."
          ],
          "dopo": [
            "La Fondazione può sospendere o chiudere l'account in caso di uso illecito, non sicuro o gravemente contrario a queste regole, informando quando possibile lo studente e il docente referente."
          ]
        },
        {
          "h": "4. Docente referente",
          "p": [
            "Il docente referente del proprio istituto può vedere i dati indicati nell'informativa privacy, esclusivamente per seguire il percorso formativo degli studenti del proprio istituto."
          ]
        },
        {
          "h": "5. Mentor",
          "p": [
            "Nell'area dello studente sono indicati i mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. L'eventuale contatto con un mentor avviene su iniziativa autonoma dello studente e fuori dalla piattaforma. La Fondazione non comunica ai mentor i dati degli studenti e non organizza, non registra e non controlla email, video call o altri scambi tra studente e mentor.",
            "Lo studente non invia ai mentor dati personali non necessari e segnala a info@bioergotech.org eventuali situazioni inadeguate. I mentor sono tenuti a rispettare le linee guida per i mentor pubblicate dalla Fondazione."
          ]
        },
        {
          "h": "6. Elaborati e progetti",
          "p": [
            "Elaborati e progetti servono a svolgere e valutare il percorso. I progetti consegnati sono letti dalla Commissione di valutazione, senza i nomi degli studenti, e i dieci migliori vengono presentati sul palco dell'evento del 10 dicembre 2026. La Fondazione non pubblica elaborati e progetti senza una specifica comunicazione e, se necessaria, una scelta separata dell'interessato."
          ]
        },
        {
          "h": "7. Chiusura del corso",
          "p": [
            "Account e contenuti del corso sono cancellati o resi anonimi entro un mese dalla conclusione del percorso. Lo studente può chiedere in anticipo la chiusura dell'account scrivendo a info@bioergotech.org."
          ]
        }
      ]
    }
  },
  {
    "documento": "regolamento",
    "id": "2026-10-13-1",
    "registrata": "2026-10-13",
    "dal": "2026-10-13T10:34:36.000Z",
    "commit": "8cc451b",
    "testo": {
      "titoloPagina": "Regolamento di partecipazione | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Le regole per partecipare al percorso online gratuito Biotecnologie e Intelligenza Artificiale della Fondazione bioERGOtech.",
      "occhiello": "Regolamento",
      "titolo": "Regolamento di partecipazione",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale».",
      "aggiornato": "2026-10-13",
      "sezioni": [
        {
          "h": "1. Il percorso",
          "p": [
            "Il percorso è gratuito, destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni, e comprende 12 lezioni su biologia e intelligenza artificiale, attività individuali o di gruppo e un progetto finale di squadra."
          ]
        },
        {
          "h": "2. Account personale",
          "p": [
            "L'account è personale. Lo studente non deve condividere password, utilizzare account di altri o permettere a terzi di accedere ai propri contenuti."
          ]
        },
        {
          "h": "3. Uso corretto della piattaforma",
          "p": [
            "Lo studente si impegna a:"
          ],
          "ul": [
            "usare un linguaggio rispettoso;",
            "non pubblicare dati personali di altre persone, materiale offensivo, illecito o non pertinente;",
            "non inserire nei testi informazioni sulla salute o altri dati personali propri o di persone reali;",
            "non copiare, diffondere o usare in modo improprio contenuti ed elaborati di altri partecipanti;",
            "chiedere assistenza a info@bioergotech.org in caso di problemi con l'account."
          ],
          "dopo": [
            "La Fondazione può sospendere o chiudere l'account in caso di uso illecito, non sicuro o gravemente contrario a queste regole, informando quando possibile lo studente e il docente referente."
          ]
        },
        {
          "h": "4. Docente referente",
          "p": [
            "Il docente referente e gli altri docenti del proprio istituto da lui indicati possono vedere i dati indicati nell'informativa privacy, esclusivamente per seguire il percorso formativo degli studenti del proprio istituto."
          ]
        },
        {
          "h": "5. Mentor",
          "p": [
            "Nell'area dello studente sono indicati i mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. L'eventuale contatto con un mentor avviene su iniziativa autonoma dello studente e fuori dalla piattaforma. La Fondazione non comunica ai mentor i dati degli studenti e non organizza, non registra e non controlla email, video call o altri scambi tra studente e mentor.",
            "Lo studente non invia ai mentor dati personali non necessari e segnala a info@bioergotech.org eventuali situazioni inadeguate. I mentor sono tenuti a rispettare le linee guida per i mentor pubblicate dalla Fondazione."
          ]
        },
        {
          "h": "6. Elaborati e progetti",
          "p": [
            "Elaborati e progetti servono a svolgere e valutare il percorso. I progetti consegnati sono letti dalla Commissione di valutazione, senza i nomi degli studenti, e i dieci migliori vengono presentati sul palco dell'evento del 10 dicembre 2026. La Fondazione non pubblica elaborati e progetti senza una specifica comunicazione e, se necessaria, una scelta separata dell'interessato."
          ]
        },
        {
          "h": "7. Chiusura del corso",
          "p": [
            "Account e contenuti del corso sono cancellati o resi anonimi entro un mese dalla conclusione del percorso. Lo studente può chiedere in anticipo la chiusura dell'account scrivendo a info@bioergotech.org."
          ]
        }
      ]
    }
  },
  {
    "documento": "regolamento",
    "id": "2026-10-13-2",
    "registrata": "2026-10-13",
    "dal": "2026-10-13T18:56:34.000Z",
    "commit": "b89c04d",
    "testo": {
      "titoloPagina": "Regolamento di partecipazione | Biotecnologie e Intelligenza Artificiale",
      "descrizione": "Le regole per partecipare al percorso online gratuito Biotecnologie e Intelligenza Artificiale della Fondazione bioERGOtech.",
      "occhiello": "Regolamento",
      "titolo": "Regolamento di partecipazione",
      "intro": "Percorso online «Biotecnologie e Intelligenza Artificiale».",
      "aggiornato": "2026-10-13",
      "sezioni": [
        {
          "h": "1. Il percorso",
          "p": [
            "Il percorso è gratuito, destinato agli studenti del triennio delle scuole secondarie di secondo grado che hanno almeno 14 anni, e comprende 21 lezioni online in 10 settimane su biologia e intelligenza artificiale, attività individuali o di gruppo e un progetto finale di squadra."
          ]
        },
        {
          "h": "2. Account personale",
          "p": [
            "L'account è personale. Lo studente non deve condividere password, utilizzare account di altri o permettere a terzi di accedere ai propri contenuti."
          ]
        },
        {
          "h": "3. Uso corretto della piattaforma",
          "p": [
            "Lo studente si impegna a:"
          ],
          "ul": [
            "usare un linguaggio rispettoso;",
            "non pubblicare dati personali di altre persone, materiale offensivo, illecito o non pertinente;",
            "non inserire nei testi informazioni sulla salute o altri dati personali propri o di persone reali;",
            "non copiare, diffondere o usare in modo improprio contenuti ed elaborati di altri partecipanti;",
            "chiedere assistenza a info@bioergotech.org in caso di problemi con l'account."
          ],
          "dopo": [
            "La Fondazione può sospendere o chiudere l'account in caso di uso illecito, non sicuro o gravemente contrario a queste regole, informando quando possibile lo studente e il docente referente."
          ]
        },
        {
          "h": "4. Docente referente",
          "p": [
            "Il docente referente e gli altri docenti del proprio istituto da lui indicati possono vedere i dati indicati nell'informativa privacy, esclusivamente per seguire il percorso formativo degli studenti del proprio istituto."
          ]
        },
        {
          "h": "5. Mentor",
          "p": [
            "Nell'area dello studente sono indicati i mentor del percorso e, per chi lo ha messo a disposizione, un contatto professionale. L'eventuale contatto con un mentor avviene su iniziativa autonoma dello studente e fuori dalla piattaforma. La Fondazione non comunica ai mentor i dati degli studenti e non organizza, non registra e non controlla email, video call o altri scambi tra studente e mentor.",
            "Lo studente non invia ai mentor dati personali non necessari e segnala a info@bioergotech.org eventuali situazioni inadeguate. I mentor sono tenuti a rispettare le linee guida per i mentor pubblicate dalla Fondazione."
          ]
        },
        {
          "h": "6. Elaborati e progetti",
          "p": [
            "Elaborati e progetti servono a svolgere e valutare il percorso. I progetti consegnati sono letti dalla Commissione di valutazione, senza i nomi degli studenti, e i dieci migliori vengono presentati sul palco dell'evento del 10 dicembre 2026. La Fondazione non pubblica elaborati e progetti senza una specifica comunicazione e, se necessaria, una scelta separata dell'interessato."
          ]
        },
        {
          "h": "7. Chiusura del corso",
          "p": [
            "Account e contenuti del corso sono cancellati o resi anonimi entro un mese dalla conclusione del percorso. Lo studente può chiedere in anticipo la chiusura dell'account scrivendo a info@bioergotech.org."
          ]
        }
      ]
    }
  }
];
