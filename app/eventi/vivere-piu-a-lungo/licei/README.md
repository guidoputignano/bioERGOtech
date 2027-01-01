# Bando licei . Biotecnologie e Intelligenza Artificiale

Percorso formativo gratuito per gli studenti del triennio delle scuole
secondarie di secondo grado, che si chiude con la presentazione dei dieci
progetti migliori. L'edizione 2026 era per le scuole di Taranto e provincia, con
la finale del 10 dicembre 2026 al PalaMazzola, nella prima giornata dell'evento
"Vivere piu a lungo". La nuova edizione e aperta alle scuole di tutta Italia:
data e luogo dell'evento finale saranno comunicati.

Sotto modulo del modulo evento, accanto al bando startup. Stessa impostazione:
configurazione in un file, una migrazione, niente logica sparsa nel markup.

## La differenza di fondo rispetto al bando startup

**Qui aderisce l'ISTITUTO, non lo studente.** L'art. 4 lo dice: la scuola
individua un docente referente, promuove il percorso, raccoglie le candidature
e le trasmette. Lo studente non si candida a un bando, si iscrive a un corso a
cui la sua scuola ha aderito.

Da questo discende tutto il resto del disegno, e in particolare il fatto che
i momenti siano **tre e non due**:

1. **Adesione dell'istituto.** La compila il docente referente. Fatta.
2. **Iscrizione dello studente.** Lo studente si iscrive da solo con il codice
   `LIC-` che il referente gli ha dato, e il referente conferma l'elenco con un
   clic. Quell'elenco confermato *e* l'elenco che l'art. 4 chiede di
   trasmettere. Fatta.
3. **Squadra e progetto.** Gli studenti confermati formano una squadra, da 2 a
   5 e tutti della stessa scuola, consegnano un progetto, la Commissione lo
   valuta sui criteri dell'art. 7 e i primi dieci salgono sul palco. Fatta.

### Due scelte di disegno cambiate rispetto alla prima stesura

Questa nota diceva "le squadre non hanno mai un form proprio: nascono nello
stesso atto in cui il team deposita la sua idea". **Non e andata cosi**, e la
ragione e il calendario: la squadra si forma settimane prima che il progetto
sia scrivibile, e legarla al deposito dell'idea avrebbe significato o
anticipare la consegna o rimandare le squadre. Restano due atti separati con
due interruttori separati (`stato_squadre`, `stato_consegne`), ma la squadra
nasce gia con la sua bozza di progetto attaccata, vuota: non esiste un
momento in cui una squadra e solo una lista di nomi senza dove scrivere.

La stessa nota diceva anche "**non** account individuali per cinque a nove
commissari esterni da onboardare a novembre". Gli account individuali ci
sono, ed e un cambio deliberato. La ragione e che l'indipendenza dei giudizi
non si ottiene in nessun altro modo: con un pacco di valutazione trascritto
da una persona sola, chi trascrive vede tutti i punteggi mentre li inserisce,
e chi delibera in seduta ha gia sentito il voto dei colleghi prima di dare il
proprio. Con le schede individuali ogni commissario vede solo le sue, e la
media di cinque giudizi indipendenti vale piu della media di cinque giudizi
ancorati. Il costo di onboarding e una email con il link per impostare la
password, che lo staff invia dal pannello: il commissario non si registra da
solo e non deve cercare nessuna pagina. Se un domani si preferisse la
trascrizione, resta possibile: basta che lo staff tenga gli account.

## Dove vive il codice

| Cosa | Dove |
| --- | --- |
| Configurazione | `app/eventi/vivere-piu-a-lungo/licei/content.ts` |
| Pagina pubblica | `app/eventi/vivere-piu-a-lungo/licei/page.tsx` |
| Indice appiccicato | `app/eventi/vivere-piu-a-lungo/licei/LiceiIndice.tsx` |
| Modulo di adesione | `app/eventi/vivere-piu-a-lungo/licei/AdesioneForm.tsx` |
| Iscrizione studenti | `app/auth/join/` ("Join your school", dopo la registrazione di tutti in `/auth/sign-up`). Il passo si apre da solo solo a chi arriva con un codice, che resta sull'account (`school_code`) finché non lo usa o lo salta; gli altri in `/member-portal` hanno la riga "Have a school code?", che apre lo stesso modulo. Il link da condividere è `/join?code=LIC-XXXXXXXX`; `licei/iscrizione/?codice=` resta e porta lì |
| Area dei docenti (referente e docenti del progetto) | `app/eventi/vivere-piu-a-lungo/licei/referente/`: `ReferenteConsole.tsx`, `AccettazioneIstruzioni.tsx`, `DocentiProgetto.tsx`, `QuadroSquadre.tsx`, `RiflessioniReferente.tsx`, `FiltroClasse.tsx`, `filtroPerClasse.ts`, `CorreggiEmail.tsx` |
| Modulo autorizzazione | `licei/referente/generaAutorizzazione.ts` |
| Area dello studente | `app/eventi/vivere-piu-a-lungo/licei/studente/` (`StudenteConsole.tsx`, `RiflessioniPassate.tsx` per la scelta sulle riflessioni di prima, `riflessioni/page.tsx` per il link diretto alla scelta) |
| Area della Commissione | `app/eventi/vivere-piu-a-lungo/licei/commissione/` |
| Aggancio al corso | `app/courses/agentic-ai/lesson/[slug]/page.tsx` (`LEZIONI_LICEI`) |
| Pannello staff | `app/eventi/vivere-piu-a-lungo/licei/admin/` |
| Invio adesione | `app/api/eventi/licei/adesioni/route.ts` |
| Invio iscrizione (con sessione) e lettura del codice | `app/api/eventi/licei/iscrizioni/route.ts`, `lib/eventi/licei-scuola.ts`; prove in `tests/registration-flow.test.mjs` |
| API dei docenti | `app/api/eventi/licei/referente/`: elenco (`route.ts`), `export`, `docenti`, `istruzioni`, `riflessioni` |
| API squadre | `app/api/eventi/licei/squadre/route.ts` |
| API della scelta sulle riflessioni di prima | `app/api/eventi/licei/studente/riflessioni-passate/route.ts` |
| API progetto | `app/api/eventi/licei/progetto/route.ts` |
| API Commissione | `app/api/eventi/licei/commissione/route.ts` |
| API staff | `app/api/eventi/licei/admin/` |
| Tipi e validazione | `lib/eventi/licei.ts`, `licei-iscrizioni.ts` (anche `normalizzaClasse`), `licei-squadre.ts` (anche `quadroSquadre`) |
| Helper server e guardie | `lib/eventi/licei-server.ts` (`requireDocente`, `requireStudente`, `requireCommissario`) |
| Docenti del progetto | `lib/eventi/licei-docenti.ts` |
| Riflessioni lette dai docenti | `lib/eventi/licei-riflessioni.ts` (anche la scelta dello studente sulle consegne di prima); il flag lo scrive `app/api/courses/submissions/route.ts`, l'avviso e la domanda allo studente stanno in `app/courses/LessonSubmissionBox.tsx` |
| Documenti pubblici | `app/eventi/vivere-piu-a-lungo/licei/documenti.ts` |
| Progresso sul corso | `lib/eventi/licei-progresso.ts` |
| Email sbagliate | `lib/eventi/email-refusi.ts` (refusi nel dominio, per il modulo e le rotte), `lib/eventi/licei-correggi-email.ts` (la correzione dalla console), `app/courses/AvvisoStudentiLicei.tsx` (l'avviso nel cancello del corso e nella registrazione dal sito) |
| Traduzione automatica | `lib/traduttori.ts` (in `app/layout.tsx`), `components/LinguaItaliana.tsx` e `LinguaPagina.tsx` (`lang="it"`, nei layout di `app/eventi`, `app/legal/informativa-privacy` e `app/cookie-policy/it`), `translate="no"` nelle pagine delle aree riservate |
| Dove si arriva dopo l'accesso, e i collegamenti alle aree | `lib/auth/return-to.ts`, `app/member-portal/page.tsx`, `lib/eventi/area-account.ts` (quali aree ha l'account), `components/navbar.tsx` ("Access" e "My space") |
| Email | `lib/eventi/licei-email.ts` (conferme, invito dei docenti, avviso alla scuola, avviso sulle riflessioni) |
| Elenco dei mentor nell'area dello studente e in quella dei docenti | `app/eventi/vivere-piu-a-lungo/mentor/MentorElenco.tsx` (`percorso="docenti"` nella console dei docenti), rotta `app/api/eventi/mentor/route.ts` |
| Linee guida per i mentor | `app/eventi/vivere-piu-a-lungo/linee-guida-mentor/` |
| Talk con gli esperti | `app/eventi/vivere-piu-a-lungo/talk/` (README nella cartella): scheda nell'area dello studente e del docente, riga nella pagina pubblica, scheda nel pannello staff; migrazione `20261216000000_talk_iscrizioni.sql`, da applicare a mano |
| Questionario di fine percorso | `questionario/domande.ts` (domande, date, validazione: le stesse per pagina, rotta e pannello), `questionario/page.tsx` e `QuestionarioForm.tsx` (la pagina del link personale, `?anteprima=studente|docente` per lo staff), `lib/eventi/licei-questionario.ts` (link firmato, salvataggio, numeri), rotte `app/api/eventi/licei/questionario` e `app/api/eventi/licei/admin/questionari` (+ `/export`), scheda `admin/QuestionariPanel.tsx`; invii nei passi `questionario` e `questionario_promemoria` del calendario. Vedi "Questionario di fine percorso" |
| Sondaggio "Che cosa vorresti da noi?" | `sondaggio/regole.ts` (domande, date, ordine delle opzioni, validazione, totali: senza dipendenze, provate da `tests/licei-sondaggio.test.mjs`), `sondaggio/page.tsx` e `SondaggioForm.tsx` (la pagina del link personale, `?anteprima=progetto|1` per lo staff), `lib/eventi/licei-sondaggio.ts` (link firmato, contesto dello studente, salvataggio, dati del pannello con la riservatezza), rotte `app/api/eventi/licei/sondaggio` e `app/api/eventi/licei/admin/sondaggio` (+ `/export`), scheda `admin/SondaggioPanel.tsx`; invii nei passi `sondaggio` e `sondaggio_promemoria` del calendario. Vedi "Sondaggio: che cosa vorresti da noi?" |
| Migrazioni | `supabase/migrations/20261204000000_create_licei_adesioni.sql`, `20261205000000_create_licei_iscrizioni.sql`, `20261206000000_create_licei_squadre_progetti.sql`, `20261208000000_licei_visibilita_iscrizioni.sql`, `20261209000000_licei_accesso_coerente.sql`, `20261215000000_licei_docenti_accettazioni_riflessioni.sql` (da applicare a mano, vedi sotto) |

## Migrazione da applicare a mano: 20261215000000

**`supabase/migrations/20261215000000_licei_docenti_accettazioni_riflessioni.sql`
non parte da sola.** Come tutte le altre, in produzione si esegue a mano
dall'SQL editor di Supabase. Il codice e scritto per essere rilasciato prima
e regge senza (vedi "Prima della migrazione" piu sotto), quindi l'ordine e:

1. Rilasciare il codice.
2. Incollare per intero `supabase/migrations/VERIFICA.sql` nell'SQL editor e
   leggere la colonna `esito`. Le migrazioni precedenti devono risultare `OK`,
   in particolare `20261213000000` (`public.e_admin()`): se manca, la nuova
   migrazione si ferma alla prima riga con un messaggio e non crea niente.
   `VERIFICA.sql` legge solo il catalogo, si puo eseguire quante volte si
   vuole e non e una migrazione.
3. Eseguire `20261215000000_licei_docenti_accettazioni_riflessioni.sql` per
   intero. E rieseguibile: una seconda esecuzione non cambia nulla.
4. Rieseguire `VERIFICA.sql`. La riga `20261215000000_licei_docenti` deve
   dire `OK`, e le tre verifiche aggiunte (privilegi di `licei_docenti`,
   privilegi di `licei_accettazioni`, RLS su `lesson_submissions`) non devono
   dire `NO`. `PARZIALE` e atteso solo su un database nuovo senza
   `lesson_submissions`; in produzione la tabella c'e.
5. **Lo stesso giorno**, dal pannello staff, inviare l'avviso sulle
   riflessioni (scheda Adesioni e iscrizioni, "Invia avviso sulle
   riflessioni"). Da quando la colonna esiste, il box delle lezioni dice agli
   iscritti che riflessione e domanda le leggono anche i docenti, e l'email
   lo dice a chi non apre una lezione in quei giorni.
6. Avvisare i referenti che al prossimo accesso, prima di vedere i loro
   studenti, devono accettare le istruzioni per i docenti. Vale anche per
   chi le aveva gia firmate su carta.

Che cosa crea: le tabelle `licei_docenti` e `licei_accettazioni`, la colonna
`lesson_submissions.condivisa_referente_at`, la RLS su `lesson_submissions`
(senza policy: ci passano solo le rotte con service role), e ricrea le tre
policy "Referents can view own school iscrizioni / squadre / progetti" con
`and a.stato <> 'ritirata'`. Il dettaglio e nella sezione "Docenti del
progetto, istruzioni accettate, squadre e riflessioni" qui sotto e nei
commenti del file.

## Le scadenze non sono nel codice

Il bando **non fissa termini**: l'art. 4 e l'art. 10 li rimandano al referente
del consorzio dei licei. Se le date vivessero in `content.ts` come nel modulo
bando, ogni comunicazione del consorzio richiederebbe un rilascio del sito e
uno sviluppatore disponibile.

Vivono quindi nella tabella `licei_config`, chiave/valore, modificabile dal
pannello staff:

- `stato_adesioni`: `termini_non_comunicati` (default), `aperte`, `chiuse`.
  Il default e anche la verita: il modulo e aperto ma la pagina non promette
  una scadenza che nessuno ha ancora fissato.
- `scadenza_adesioni_label`: la data in chiaro, quando arriva.
- `avviso`: riga di avviso in cima alla pagina. Vuota per non mostrarla.
- `stato_iscrizioni`: `chiuse` (default) o `aperte`.
- `scadenza_iscrizioni_label`: il termine delle iscrizioni, in chiaro.
- `stato_squadre`: `chiuse` (default) o `aperte`.
- `stato_consegne`: `chiuse` (default) o `aperte`. Apre le consegne; le
  chiude anche il termine definitivo, vedi sotto.
- `scadenza_consegna_label`: non piu usata (era il termine in chiaro).
- `stato_valutazione`: `chiusa` (default) o `aperta`. Chiuderla congela i
  punteggi prima del calcolo della classifica.

Ogni fase parte chiusa, e le fasi si aprono in ordine e a mano. Non e
prudenza: aprire le consegne prima che esistano le squadre, o la valutazione
prima che esistano i progetti, produce schermate che non hanno niente da
mostrare a chi le apre.

Per questo la pagina e `dynamic = "force-dynamic"`: lo stato si legge a ogni
richiesta.

**L'eccezione: il termine della consegna.** Il 4 novembre 2026 la Fondazione
ha fissato la consegna dei progetti entro mercoledi 25 novembre 2026, ore
23:59, come termine definitivo: dopo, i progetti passano alla valutazione.
Sta nel codice (`SCADENZA_CONSEGNA` e `SCADENZA_CONSEGNA_LABEL` in
`content.ts`) e lo applica il server: `consegneAperte` e falso dopo quell'ora
anche con l'interruttore su aperte, quindi salvataggi e consegne si fermano
da soli (`verificaConsegneAperte`; lo staff resta escluso dal cancello, come
per le altre fasi). Lo mostrano l'area dello studente (anche prima
dell'apertura), il quadro delle squadre dei docenti, il pannello staff (in
sola lettura, al posto del campo di testo), la pagina del bando all'art. 7 e
le "Notizie dal percorso". Spostarlo e una modifica di codice.

## Dati degli studenti: il minimo, e da dove viene il vincolo

Dalla fase 2 il database contiene dati di studenti in larga parte minorenni.
Non e stata una scelta di disegno: le lezioni del corso sono protette da login
(`app/courses/agentic-ai/lesson/[slug]/page.tsx` rende `isAuthenticated={false}`
e apre il gate se non c'e sessione), quindi senza un account lo studente non
puo seguire il percorso.

Si raccoglie il minimo perche corso e valutazione funzionino, e niente altro:
**nome, cognome, email, classe, anno di corso**. Niente data di nascita, niente
codice fiscale, niente contatti dei genitori. L'anno di corso sostituisce l'eta
ed e meno identificante. Chi aggiunge un campo a `licei_iscrizioni` aggiunge un
dato di un minore, quindi deve poter spiegare a che cosa serve.

Il modulo esiste in due versioni, per studenti minorenni (firma il genitore,
comprende la partecipazione al percorso) e maggiorenni (firma lo studente).
Entrambe portano le due scelte facoltative su foto e video dell'evento, A
(raccontare l'evento 2026, 5 anni) e B (promozione futura, YouTube compreso,
10 anni), con i testi presi da `../informativa-immagini/content.ts`: gli
stessi della pagina pubblica `/eventi/vivere-piu-a-lungo/informativa-immagini`.
Alla Fondazione arriva solo l'elenco minimo (studente, classe, A, B), che il
referente scarica gia impostato con `export?immagini=1` e completa dai moduli.

Le autorizzazioni restano **cartacee e in custodia all'istituto**. Il sito
genera il modulo da far firmare (`generaAutorizzazione.ts`, che gira nel
browser del referente e non contiene dati di studenti) ma non raccoglie il
modulo firmato: in `licei_iscrizioni` non esiste alcuna colonna per i genitori,
ed e deliberato. Lo studente dichiara di averlo consegnato; la prova e il
foglio in segreteria, e chi la verifica e il referente quando conferma.

## Documenti del percorso

Tutti i documenti pubblici del percorso stanno in `documenti.ts` e si leggono
su pagine del sito, non in file allegati, cosi si aggiornano con un commit e
nessuno lavora su una copia vecchia:

- `/licei/documenti`: l'indice, con chi legge, chi firma e come. Il primo
  gruppo e la "Guida operativa per scuole e docenti referenti" (`GUIDA_DOCUMENTI`);
- `/licei/informativa-studenti`, `/licei/informativa-scuole`, `/licei/regolamento`;
- `/licei/adesione-scuola` (firma il dirigente) e `/licei/istruzioni-docente`
  ("Istruzioni per il docente referente e i docenti del progetto": ogni
  docente le accetta sulla piattaforma al primo accesso, e chi preferisce le
  firma anche): i soli due che scuola e docenti sottoscrivono.

I testi dei due moduli non sono copie: `ADESIONE_SCUOLA` usa
`PRESA_ATTO_ADESIONE` e `ISTRUZIONI_DOCENTE` usa `ISTRUZIONI_REFERENTE`, le
stesse costanti che il referente vede nel modulo online e che ogni docente
accetta nella sua area.
Ogni pagina ha un pulsante per stampare o salvare in PDF; le regole
`@media print` di `globals.css` tolgono navbar, footer e banner (`no-print`)
e lasciano le righe da compilare.

Ogni documento ha un campo `aggiornato` (AAAA-MM-GG), mostrato sotto il
titolo e registrato in `dichiarazioni_testo.versioni` a ogni adesione e
iscrizione: cosi si sa quale testo ha accettato ciascuno. **Chi cambia un
testo cambia anche la sua data, nello stesso commit.** Le firme autografe non
vanno pubblicate sulle pagine: gli originali firmati restano agli atti.

Informativa per gli studenti e regolamento hanno anche una `versione`, ed e
quella che si salva con il consenso e con l'iscrizione. I testi dell'edizione 2026 stanno in
`documenti-2026.ts`, uno per ogni versione uscita sul sito, e si leggono da
`/licei/documenti/archivio` (noindex). Non si modificano.
`versioneAccettata(documento, versione, ts)` in `versioni.ts` ritrova il testo
accettato da un'iscrizione: il 13 ottobre 2026 l'informativa e cambiata piu
volte con la stessa data, quindi serve anche l'ora. Se si cambia un testo in
vigore, prima si archivia quello di adesso e poi si cambia la `versione`: lo
controlla `tests/licei-testi-studenti.test.mjs`.

### Il consenso si da con l'account

Eta (14 anni), informativa e regolamento si accettano una volta sola, con una
casella obbligatoria in `/auth/sign-up`, anche per chi usa Google. Testo e
regole in `lib/auth/consent.ts` e `lib/auth/consent-server.ts`, prova in
`profiles.consensi` (migrazione `20270102000000_account_consensi.sql`, da
applicare **prima** di rilasciare il sito): frase mostrata, versioni, ora del
server e origine (`registrazione`, `google`, `accesso`).

- **Chi non l'ha mai dato** lo trova in `/auth/consent`, prima di My space e di
  "Join your school". Un account nuovo creato con Google dalla pagina "Sign in",
  che non ha la casella, ci passa subito, anche se andava a una lezione.
- **Staff, membri e partner, docenti e commissari** in My space non lo vedono.
  Lo staff che prova "Join your school" si: quello che invia si salva davvero.
- **Chi si e iscritto con la scuola nel 2026** ha gia dichiarato le tre cose
  nell'iscrizione: My space non le richiede. Per la nuova edizione servono i
  documenti nuovi, quindi "Join your school" le chiede. Quando le iscrizioni del
  2026 si cancellano, la dichiarazione non c'e piu e anche My space le chiede.
- **Con il codice della scuola** resta solo "Chiedo di essere iscritto/a al
  percorso.". In `dichiarazioni_testo` vanno la richiesta (`iscrizione`), il
  consenso dell'account (`consenso_account`) e le sue `versioni`;
  `consenso_privacy_ts` e l'ora di quel consenso.
- Cambiare la `versione` di un documento o la frase richiede il consenso a tutti.

I testi `2026-12-31-nuova-edizione` sono stati corretti prima di andare sul
sito (il consenso si da con l'account, la conservazione e per edizione): nessuno
li aveva accettati, quindi non hanno cambiato versione e non sono in archivio.

Per le istruzioni dei docenti la data e anche la versione che si accetta
(`VERSIONE_ISTRUZIONI_DOCENTE = ISTRUZIONI_DOCENTE.aggiornato`, salvata in
`licei_accettazioni.versione` insieme al testo intero). Cambiarla vuol dire
che ogni docente, referente compreso, le riaccetta al prossimo accesso e fino
ad allora non vede studenti: si cambia quando cambia il testo, e solo allora.

## Mentor

I mentor sono quelli del percorso universitario (`universita_mentor`), e
dalla migrazione `20261214000000` sono a disposizione anche dei liceali.
Nell'area dello studente c'e una sezione "Mentor" con l'elenco e, per chi lo
ha messo a disposizione e ha accettato le linee guida, un contatto
professionale. Sopra l'elenco stanno le regole per lo studente, con il
consiglio di coinvolgere il docente referente se e minorenne.

Il contatto avviene di iniziativa dello studente e fuori dalla piattaforma.
La Fondazione non comunica ai mentor nessun dato degli studenti e non
organizza, non riceve e non registra le conversazioni: e quello che dicono
l'informativa studenti ("Messaggi e mentor") e il regolamento (sezione 5),
che vanno tenuti allineati a questo. La rotta controlla `requireStudente`,
quindi a percorso chiuso l'elenco si spegne con il resto dell'area. Il
dettaglio sta nel README del percorso universitario.

Lo stesso elenco, con gli stessi contatti, lo vedono i docenti: nella
console del referente e dei docenti del progetto c'e la scheda "Mentor del
percorso" (`MentorElenco` con `percorso="docenti"`), che si apre e si legge
su richiesta. Al posto delle regole scritte allo studente ha come funziona
il contatto, dalla premessa delle linee guida, e a che cosa serve al
docente: accompagnare gli studenti, in particolare i minorenni, che le linee
guida invitano a coinvolgere il docente referente prima di scrivere a un
mentor. La rotta `GET /api/eventi/mentor` prova `requireDocente()` dopo le
guardie di studenti e partecipanti universitari, con il default
`operativo`: servono le istruzioni accettate, e un'adesione ritirata, un
account legato a due istituti o un percorso chiuso respingono come nel
resto della console, con il loro messaggio. In piu serve l'adesione
confermata dallo staff (`STATI_ADESIONE_CHE_ACCETTANO`, "confermata" o
"attiva"), come per le iscrizioni degli studenti: il modulo di adesione e
pubblico e l'account del referente nasce subito, quindi finche l'adesione e
"ricevuta" la rotta risponde 403 "L'elenco dei mentor si apre quando
confermiamo l'adesione del vostro istituto." e la console mostra la scheda
con la stessa frase, senza il bottone. Chi non e docente di nessun istituto
riceve il messaggio di sempre, "L'elenco dei mentor con i contatti è
riservato a chi partecipa al percorso.". Le colonne sono le stesse degli
studenti, niente di piu. Che i docenti vedano il contatto lo dicono anche i
testi che il mentor legge prima di indicarlo: le linee guida, l'aiuto del
campo e il consenso privacy del modulo di candidatura.

## Perche il referente deve confermare

Il codice `LIC-` gira per forza di cose in tutta la scuola, e prima o poi
finisce fuori. Senza la conferma, l'elenco che l'istituto trasmette ai sensi
dell'art. 4 sarebbe autodichiarato da chiunque lo conosca. Il referente e
l'unico che sa se quel ragazzo e davvero suo, e con due bottoni lo dice.

Da qui due conseguenze nel codice:

- un istituto accetta iscrizioni solo quando la sua adesione e `confermata` o
  `attiva` (`STATI_ADESIONE_CHE_ACCETTANO` nella rotta), altrimenti basterebbe
  conoscere il codice di una scuola ancora in verifica;
- ogni update del referente filtra anche per `adesione_id`, non solo per `id`.
  Non e ridondante: il client ha la service role key, quindi RLS non lo ferma,
  e senza quel filtro conoscere l'id di un'iscrizione basterebbe a un referente
  per toccare quella di un'altra scuola.

## Docenti del progetto, istruzioni accettate, squadre e riflessioni

Dalla migrazione `20261215000000` (vedi "Migrazione da applicare a mano"),
decisioni approvate dalla Fondazione. In breve: il referente puo farsi
affiancare da altri docenti dell'istituto, ogni docente accetta online le
istruzioni prima di vedere qualcosa, la console mostra il quadro delle
squadre e, da ora in avanti, riflessioni e domande delle lezioni.

### Chi e docente: due tabelle e una guardia

- **Referente principale**: l'account di `licei_adesioni.user_id`, come
  sempre. Non si sposta e non si duplica.
- **Docenti del progetto**: `licei_docenti`, una riga per docente aggiunto
  (fino a `DOCENTI_PROGETTO_MAX = 5` non revocati per istituto). Colonne:
  `adesione_id`, `user_id`, `nome`, `cognome`, `email`, `classi text[]`,
  `stato` (`invitato`, `attivo`, `revocato`), `invitato_da`, `invitato_at`,
  `dichiarazione_invito` (jsonb: testo della dichiarazione, referente, ora),
  `invito_inviato_at` (per il limite di un rinvio ogni 10 minuti),
  `revocato_at`, `revocato_da`. Indice unico su `(adesione_id, lower(email))`.
- **Accettazioni**: `licei_accettazioni`, una riga per `(user_id, documento,
  versione)`, con `adesione_id`, il testo congelato in `testo` (jsonb: titolo,
  intro, sezioni, voci, dichiarazione della casella) e `accettato_at`.
  `documento` vale `istruzioni_docente` per i docenti e
  `riflessioni_passate` per l'avviso e la scelta degli studenti sulle
  riflessioni di prima (vedi sotto): ogni lettura filtra per `documento`, quindi le due non
  si mescolano.

Entrambe con RLS e sole policy di lettura (la propria riga, e lo staff con
`public.e_admin()`); `anon` non ha privilegi, `authenticated` solo `select`.
Le scritture passano dalle API con service role. Ai docenti del progetto
**non** e stata data nessuna policy sui dati degli studenti: per loro
l'accesso passa solo dalle API, cosi la superficie PostgREST sui dati di
minorenni non cresce.

`requireDocente({ principale?, operativo? })` in `lib/eventi/licei-server.ts`
sostituisce `requireReferente`, che resta come alias di `requireDocente()`.
Legge il database a ogni richiesta, quindi revoca e ritiro hanno effetto
subito. In ordine:

1. configurazione mancante: 500; nessun utente: 401; percorso chiuso: 403;
2. legami dell'account: adesioni di cui e `user_id` e righe di
   `licei_docenti` in stato `invitato` o `attivo`. Nessun legame: 403
   "Nessuna adesione risulta associata a questo account."; piu di un
   istituto nella stessa edizione: 409 "Questo account risulta collegato a più
   istituti nella stessa edizione. Scrivi a info@bioergotech.org e sistemiamo
   noi." (si sistema a mano);
3. docente del progetto il cui account e anche legato a una riga di
   `licei_iscrizioni`: 403 "Questo account risulta iscritto al percorso come
   studente, quindi non può avere anche l'accesso da docente. Scrivi a
   info@bioergotech.org e sistemiamo noi.". Il referente principale non
   passa da questo controllo;
4. adesione `ritirata`: 403 "L'adesione del vostro istituto è stata
   ritirata: l'accesso è disattivato. Per chiarimenti scrivi a
   info@bioergotech.org.". Gli studenti di quell'istituto non sono bloccati;
5. `principale: true` e chiamante non referente: 403 "Questa funzione è
   riservata al docente referente.";
6. `operativo` (default true) e istruzioni non accettate: 403 "Prima di
   vedere i dati degli studenti accetta le istruzioni per i docenti.".

Un docente del progetto revocato e poi indicato di nuovo torna `invitato` e
deve riaccettare le istruzioni anche se la versione non e cambiata. Ogni
query delle rotte dei docenti filtra per `ctx.adesione.id`, e nessuna
risposta ai docenti contiene `user_id`: anche la `PATCH` che conferma o
rifiuta un'iscrizione torna solo le colonne della GET, e la console le fonde
con la riga che ha gia.

### Le rotte

| Rotta | Chi | Che cosa |
| --- | --- | --- |
| `GET /api/eventi/licei/referente` | docenti | Iscrizioni dell'istituto con progresso, `ha_account` (dall'iscrizione), `ultimo_accesso`, `ruolo`, `io` (nome e classi), `docenti_progetto`, `fasi` (`squadre`, `consegne`), squadre senza `codice`, `squadre_errore`, `componenti_altri_istituti`, `accessi_non_letti` (la funzione degli accessi non ha risposto), `rimanda_tutti` (`ultimo_invio_at`, `prossimo_invio_at`), per ogni iscrizione `talk` (gli slug dei talk con gli esperti a cui si e iscritto) e `account_altrui` (`'mio'`, `'docente'`, `'altro'` o null: l'iscrizione e legata all'account di chi guarda, di un altro docente o con un'altra email; allora accessi, lezioni e talk sono vuoti), `talk_elenco` (`slug`, `etichetta`: "Talk del 9 novembre"), `talk_non_letti` (le iscrizioni ai talk non si sono lette). A istruzioni non accettate risponde 403 con `istruzioni_accettate: false` e solo ruolo e istituto, per la schermata di accettazione. |
| `PATCH`, `POST` stessa rotta | docenti | Conferma o rifiuto di un'iscrizione. Rinvio del link di accesso: `{ azione: 'rimanda_accesso', id }` a uno studente (409 se l'iscrizione non e attiva), `{ azione: 'rimanda_accesso_tutti' }` a tutti i mai entrati dell'istituto, che risponde `{ inviati, saltati, gia_raggiunti, non_validi, errori, inviato_at, prossimo_invio_at }` oppure 429 con `prossimo_invio_at`. `saltati` sono i rimasti fuori dal tetto o con un link di meno di 5 minuti fa, `gia_raggiunti` quelli a cui il link e gia stato mandato nel ciclo di invii in corso, `non_validi` gli indirizzi da correggere. Correzione dell'email: `{ azione: 'correggi_email', id, email, conferma? }`, solo per un account mai entrato, o per un'iscrizione legata all'account di un altro (anche con lo stesso indirizzo); risponde `{ success, iscrizione, account: 'aggiornato' \| 'creato' \| 'collegato', gia_entrato, email_inviata }` (`email_inviata` null se il link non andava mandato), oppure un errore, con `richiede_conferma` e `suggerimento` quando l'indirizzo somiglia a un refuso (vedi "L'email sbagliata"). |
| `GET .../referente/export` | solo referente | I due CSV (confermati senza email, elenco minimo per foto e video). |
| `GET`, `POST .../referente/istruzioni` | docenti, anche prima di accettare | Versione, testo, se e quando accettate; `POST { accetto: true }` registra l'accettazione e porta il docente del progetto a `attivo`. |
| `GET .../referente/docenti` | docenti | Al referente l'elenco completo; a un docente del progetto solo nome e cognome dei colleghi. |
| `POST .../referente/docenti` | solo referente | Invito: `{ nome, cognome, email, classi, dichiarazione: true }`. Risponde `{ success, email_inviata, avviso_istituto }`. |
| `PATCH .../referente/docenti` | vedi a destra | `{ id, azione: 'classi' \| 'revoca' \| 'rimanda_invito', classi? }`. `classi` il referente o il docente sulla propria riga; `revoca` e `rimanda_invito` solo il referente. Un id di un altro istituto risponde 404. |
| `GET .../referente/riflessioni` | docenti | `?iscrizione=<id>` oppure `?lezione=<slug>`, solo studenti confermati dell'istituto. |
| `GET`, `POST /api/courses/submissions` | studenti | Il GET aggiunge `avviso_referente: { istituto } \| null` e, quando l'avviso c'e, `riflessioni_passate: { scelta, avvisato_at, visibili_dal, visibili, riservate } \| null`; il POST scrive `condivisa_referente_at` solo con `avviso_referente: true` e un'iscrizione licei valida. |
| `GET`, `POST /api/eventi/licei/studente/riflessioni-passate` | studenti in attesa o confermati | Avviso e scelta sulle riflessioni di prima: GET `{ disponibile, scelta, scelta_at, avvisato_at, visibili_dal, visibili, riservate }`, POST `{ azione: 'visto' }` oppure `{ scelta: 'si' \| 'no' }`. Solo per l'account che chiama, e per l'istituto della sua iscrizione attuale. La pagina del link diretto la usa come la card dell'area. |
| `GET /api/eventi/licei/admin` | staff | Aggiunge `docenti` (per adesione), `avviso_riflessioni` e `avviso_squadre` (stato degli invii). |
| `POST /api/eventi/licei/admin` | staff | `{ azione: 'revoca_docente', id }`, `{ azione: 'avviso_riflessioni' }`, `{ azione: 'avviso_squadre' }` o `{ azione: 'avviso_squadre_prova' }`. |

### Accettazione delle istruzioni

Al primo accesso, e di nuovo quando cambia `ISTRUZIONI_DOCENTE.aggiornato`,
la console mostra le istruzioni, la casella "Ho letto e accetto le
istruzioni per i docenti e l'informativa privacy per scuole e docenti
referenti." e il bottone "Accetto", e nient'altro: la rotta dell'elenco non
manda dati di studenti finche l'accettazione non c'e. Il testo arriva dal
server (`testoIstruzioniDocente()`), lo stesso che si congela nella riga.
Vale per tutti, referente principale compreso.

### Docenti del progetto

Li indica il referente principale dalla card "Docenti del progetto": nome,
cognome, email, classi seguite (testo libero o i bottoni delle classi
presenti) e la dichiarazione, che si salva con l'invito:
"Dichiaro che il docente indicato insegna nel nostro istituto, che l'istituto
ne è informato e che mi affianca nel seguire gli studenti del percorso."
Non serve un nuovo modulo firmato dal dirigente.

- **Che cosa vede un docente del progetto**: tutto l'istituto, come il
  referente. Le sue classi sono solo il filtro da cui parte la console ("Le
  mie classi"), e "Tutte le classi dell'istituto" c'e sempre: non sono un
  confine.
- **Che cosa puo fare**: confermare o rifiutare iscrizioni, rimandare i link
  di accesso, leggere quadro delle squadre e riflessioni, correggere le
  proprie classi. **Non puo**: indicare o revocare docenti, scaricare i CSV.
- **Quando l'invito si rifiuta** (prima di creare qualsiasi account): email
  del referente; email presente in `licei_iscrizioni` di qualunque istituto,
  o account gia legato a un'iscrizione (uno studente non deve mai avere la
  vista del docente); email o account gia referente o docente di un altro
  istituto; docente gia invitato o attivo qui; cinque docenti non revocati;
  adesione non in `STATI_ADESIONE_CHE_ACCETTANO`. I casi che riguardano altri
  hanno un messaggio solo, e la risposta non dice mai se l'account esisteva.
  **Rimanda invito** ripete gli stessi controlli su altri istituti e
  studenti prima di generare un link.
- **Uno studente non diventa docente, nemmeno dopo**: oltre all'invito, lo
  controllano la guardia (punto 3 qui sopra) e l'iscrizione degli studenti
  (`app/api/eventi/licei/iscrizioni/route.ts`), che rifiuta con 409 un'email
  o un account di un docente del progetto `invitato` o `attivo`. Senza la
  tabella il controllo dell'iscrizione non si fa.
- **Email**: al docente, con il link per impostare la password (account
  nuovo, o mai usato) oppure per entrare, e i link alle istruzioni e
  all'informativa per le scuole; all'indirizzo istituzionale dell'istituto
  (`istituto_email`), in copia nascosta a info@bioergotech.org, chi ha
  indicato chi, con la dichiarazione e "Se non è corretto scrivete a
  info@bioergotech.org". Il link non si conserva. `avviso_istituto` e vero
  solo se l'avviso e partito verso l'indirizzo della scuola: altrimenti la
  console chiede al referente di segnalarlo a info@bioergotech.org, e il log
  ha la riga "AVVISO ISTITUTO DA INOLTRARE" con adesione e docente, per
  inoltrarlo a mano.
- **Revoca**: dal referente nella console, o dallo staff nel pannello
  (sotto "Referente", "Docenti del progetto"). Effetto immediato. Un docente
  revocato e indicato di nuovo riusa la stessa riga, torna `invitato` e
  riaccetta le istruzioni. Il nuovo invito rispetta lo stesso limite di
  "Rimanda invito" (`invito_inviato_at` non si azzera): revocare e indicare di
  nuovo entro 10 minuti risponde 429.

### Quadro delle squadre

`quadroSquadre()` in `lib/eventi/licei-squadre.ts`, mostrato da
`QuadroSquadre.tsx` al referente e ai docenti del progetto: per squadra nome,
"formata il gg/mm", "n su 5", stato (Serve almeno 2 componenti, Progetto in
bozza, Progetto consegnato, Finalista, Progetto ritirato), titolo del
progetto; il capitano per primo con il badge Capitano, poi i componenti come
"Cognome Nome . classe", con "Iscrizione non confermata" dove serve. Sotto,
"Non ancora in una squadra" per classe, con "Mai entrato" o le lezioni fatte,
e quanti sono ancora in attesa di conferma. In cima quattro numeri, il filtro
per classe e "Aggiorna". Sola lettura, nessun export, nessuna email,
`user_id` o data di accesso dei componenti. Il codice `SQ-` della squadra non
esce piu dalla rotta. Un componente di un altro istituto (oggi impossibile,
lo impedisce il trigger) comparirebbe solo come "Studente di altro istituto".

### Riflessioni e domande, da ora in avanti

- **Il flag**: `lesson_submissions.condivisa_referente_at`. Lo scrive il
  server a ogni salvataggio: l'ora, se il client manda `avviso_referente:
  true` (cioe il box mostrava l'avviso) e lo studente ha un'iscrizione licei
  `in_attesa` o `confermata` a percorso aperto; altrimenti null. Tutte le
  righe salvate prima della migrazione restano null, quindi restano allo
  staff: un docente ne vede solo il numero ("consegne riservate"), finche
  la regola delle consegne di prima non le rende leggibili (sezione qui
  sotto: tre giorni dopo l'avviso, o subito con «Va bene», mai con
  «Preferisco di no»). Una vecchia diventa visibile anche se lo studente la
  riapre e la salva con l'avviso davanti.
- **Che cosa legge il docente**: per gli studenti CONFERMATI del proprio
  istituto, solo `reflection` e `question` delle righe condivise, piu se e
  quando lo staff ha risposto (`replied_at`). `comment` e `admin_reply` non
  si selezionano mai. Si legge su un clic (pannello sotto lo studente,
  "Leggi per lezione"), senza export e senza notifiche.
- **L'avviso nel box della lezione**, solo agli iscritti licei: "Quello che
  scrivi in Riflessione e Domanda lo leggono lo staff della Fondazione e i
  docenti del tuo istituto che seguono il percorso. Il commento lo legge solo
  lo staff. ...". Nella consegna gia inviata: "Visibile anche ai docenti del
  tuo istituto" oppure "Visibile solo allo staff".
- **L'email una tantum** agli iscritti confermati e in attesa, dal pannello
  staff, oggetto "Percorso Biotecnologie e IA: chi legge le tue riflessioni".
  La protegge la chiave `avviso_riflessioni_inviato_at` in `licei_config`
  (fuori da `CONFIG_CHIAVI`, come le chiavi della chiusura): parte una volta
  sola, e non parte finche la colonna non esiste. Invio a lotti di 50, con i
  conteggi salvati in `avviso_riflessioni_esito` e i fallimenti nei log, per
  id di iscrizione e mai per email. Il testo dice che quelle gia inviate
  "le potranno leggere tre giorni dopo che la piattaforma te lo segnala, a
  meno che tu scelga che restino solo allo staff": l'avviso e la scelta
  sono sulla piattaforma, l'email non chiede risposta.

### Le riflessioni di prima: ai docenti dopo tre giorni, salvo un no

Decisione approvata dalla Fondazione, che sostituisce la scelta esplicita
della prima stesura: le riflessioni e le domande inviate prima dell'avviso
(le righe con `condivisa_referente_at` null) le leggono anche i docenti
dell'istituto, ma solo dopo che la piattaforma lo ha segnalato allo
studente e sono passati tre giorni, a meno che lui dica di no. Ogni
studente per se, mai una scelta di classe; nessuna risposta gia segnata;
revocabile quando vuole, nei due sensi. Tutto sulla piattaforma, nessuna
email nuova.

- **La regola**, per studente, calcolata sul server con l'ora del server
  (`riflessioniPassateVisibili` in `content.ts`, usata da
  `utentiConPassateVisibili` in `lib/eventi/licei-riflessioni.ts`). I
  docenti leggono le sue consegne di prima se ha premuto «Va bene» (subito),
  oppure se non ha scelto e il primo avviso gli e stato mostrato almeno
  `GIORNI_PREAVVISO_RIFLESSIONI = 3` giorni fa (72 ore da `avvisato_at`).
  Non le leggono se ha premuto «Preferisco di no», anche dopo i tre giorni,
  se l'avviso non gli e mai stato mostrato, o se non sono passati tre giorni
  e non ha risposto. Le consegne salvate dopo l'avviso della lezione (flag
  valorizzato) restano visibili come prima, qualunque sia la scelta.
- **Il primo avviso**: la prima volta che l'avviso e davvero a schermo
  (box della lezione, card dell'area, pagina del link diretto) il
  componente manda `POST { azione: 'visto' }` alla rotta dello studente,
  che segna `avvisato_at` se non c'e. "Davvero a schermo" vuol dire: il
  testo dell'avviso con i due bottoni almeno a meta nel viewport, per
  almeno un secondo di fila, con la scheda in primo piano
  (IntersectionObserver piu `document.visibilityState`, `SOGLIA_VISTO` e
  `PERMANENZA_VISTO_MS` in `RiflessioniPassate.tsx`). Aprire una lezione o
  l'area senza scorrere fino al box o alla card non conta, e nemmeno una
  scheda in background; senza IntersectionObserver non si segnala, e conta
  il clic su un bottone. Una volta sola per apertura, e mai piu una volta
  segnato: la data non si sposta in avanti e la scelta non si tocca.
  Se la richiesta fallisce non blocca niente (il box si consegna lo stesso)
  e si riprova alla prossima apertura. Prima della risposta la data a
  schermo e oggi piu tre giorni; dopo, `avvisato_at` piu tre giorni.
- **I testi** (in `content.ts`). Titolo "Le tue riflessioni e i docenti".
  Senza una scelta, prima della data (`AVVISO_RIFLESSIONI_PASSATE.prima`):
  "Dal {data} i docenti del tuo istituto che seguono il percorso potranno leggere anche le riflessioni e le domande che hai inviato prima. Servono a seguire il tuo percorso. Il commento resta comunque solo allo staff.";
  dalla data in poi (`AVVISO_RIFLESSIONI_PASSATE.dopo`) lo stesso testo con
  "possono leggere". `{data}` e `avvisato_at` piu tre giorni, come "20
  ottobre", con l'anno solo se diverso da quello in corso, in ora italiana
  (`dataRiflessioniPassate`). Bottoni "Va bene" (`si`) e "Preferisco di no"
  (`no`), con lo stesso aspetto e nessuno preselezionato; sotto, "Puoi
  cambiare idea quando vuoi dalla tua area.". Dopo "Va bene": "I docenti del
  tuo istituto possono leggere anche le riflessioni e le domande che hai
  inviato prima."; dopo "Preferisco di no": "Le riflessioni e le domande che
  hai inviato prima restano visibili solo allo staff."; in tutti e due i
  casi **Cambia scelta**, che rimostra l'avviso (prima o dopo la data) con i
  due bottoni. Nessun messaggio di colpa, nessuna conferma in piu sul no.
- **Dove compare**: nel box della lezione, solo agli iscritti licei
  (`avviso_referente` non null), in qualsiasi lezione (consegnata o no,
  sopra la consegna o sopra il modulo), finche non c'e una scelta e c'e
  almeno una consegna di prima. Passati i tre giorni senza risposta resta,
  con il testo al presente, finche lo studente non preme un bottone; dopo
  una risposta non compare piu nel box. Ha le sue richieste: non blocca e
  non rallenta il salvataggio della consegna. Nell'area dello studente, card
  "Le tue riflessioni e i docenti", che compare a chi ha almeno una
  consegna di prima o ha gia scelto, anche se e ancora in attesa di
  conferma, e mostra sempre lo stato in vigore con **Cambia scelta**. Nella
  consegna gia inviata il box dice "Visibile anche ai docenti del tuo
  istituto" quando la regola qui sopra la rende leggibile.
- **Il link diretto**: `/eventi/vivere-piu-a-lungo/licei/studente/riflessioni`
  (`RIFLESSIONI_STUDENTE_PATH`), noindex e fuori dalla sitemap come l'area.
  Senza login mostra "Accedi" con `returnTo` alla pagina stessa, quindi dopo
  l'accesso lo studente torna li. Mostra solo la card, la stessa dell'area
  (`RiflessioniPassatePagina` in `RiflessioniPassate.tsx`): l'avviso conta
  come mostrato quando e a schermo, come nell'area. Dove l'area non
  mostrerebbe niente, una frase e un link per tornare: a chi non e studente
  del percorso (la rotta risponde 401 o 403) il suo messaggio e "Torna al
  bando"; a chi non ha consegne di prima e non ha mai scelto, prima della
  migrazione o su un errore, una frase e "Vai alla tua area". Nella console
  dei docenti la card "Link da dare agli studenti"
  (`LinkRiflessioniStudenti` in `RiflessioniReferente.tsx`, testi
  `LINK_RIFLESSIONI_STUDENTI_*` in `content.ts`) mostra l'indirizzo completo
  (`SITE_URL` + percorso) con un bottone **Copia** e la frase "Gli studenti
  lo aprono, accedono e vedono l'avviso sulle riflessioni inviate prima:
  dopo tre giorni le vedete anche voi, a meno che scelgano di no. Con «Va
  bene» le vedete subito.". C'e sempre, anche senza confermati.
- **Dove si registra**: `licei_accettazioni`, nessuna migrazione nuova.
  `documento = 'riflessioni_passate'`, `versione = '2026-10-13'`
  (`DOCUMENTO_RIFLESSIONI_PASSATE`, `VERSIONE_RIFLESSIONI_PASSATE`, la stessa
  della prima stesura), `adesione_id` dell'iscrizione dello studente,
  `testo = { avviso, avvisato_at, scelta: 'si' | 'no' | null, scelta_at,
  etichetta }` con l'avviso come lo studente lo aveva a schermo e il bottone
  premuto, congelati dal server, `accettato_at` = ora dell'ultima scrittura.
  Una riga per persona (unico su `user_id, documento, versione`). La
  scrittura (`registraRiflessioniPassate`) crea la riga solo se non c'e e la
  riscrive solo se non e cambiata dopo la lettura (stesso `accettato_at`),
  altrimenti rilegge e riprova: un "visto" e un clic che arrivano insieme non
  si cancellano a vicenda. Le righe della prima stesura (`{ domanda, scelta,
  etichetta }`) restano valide: "si" e "no" valgono come prima, la scelta
  vale da `accettato_at`, e l'avviso si segna la prima volta che si mostra.
- **Le rotte**: `GET /api/eventi/licei/studente/riflessioni-passate`
  risponde `{ disponibile, scelta, scelta_at, avvisato_at, visibili_dal,
  visibili, riservate }` (`visibili_dal` = `avvisato_at` piu tre giorni,
  null se l'avviso non e mai stato mostrato; `visibili` = la regola dei
  docenti adesso, con l'ora del server); `POST { azione: 'visto' }` o `POST
  { scelta: 'si' | 'no' }`, nient'altro (le due insieme: 400), che risponde
  con gli stessi campi. Il GET di `/api/courses/submissions` porta al box
  `riflessioni_passate: { scelta, avvisato_at, visibili_dal, visibili,
  riservate } | null`. Il browser usa `visibili` per dire chi legge
  ("Visibile anche ai docenti del tuo istituto") e, senza una scelta, per
  scegliere fra "potranno" e "possono": un orologio del dispositivo
  indietro non fa credere allo studente che le sue consegne siano ancora
  solo dello staff quando i docenti le leggono gia.
- **Vale per l'istituto di oggi**: studente e docenti leggono la riga con la
  stessa regola, cioe solo se `adesione_id` e quello dell'iscrizione attuale
  (per lo studente quella di `requireStudente` o di
  `iscrizioneLiceiPerAvviso`, dove vince la confermata; per il docente il
  suo istituto). Un avviso visto o una scelta registrati da iscritto a
  un'altra scuola per lo studente valgono come niente: l'avviso riparte da
  capo e la prossima scrittura riscrive la riga con l'istituto giusto. I
  docenti della scuola di oggi non leggono niente finche i tre giorni non
  ripartono e passano. L'id dell'adesione resta al server: al box arriva
  solo il nome dell'istituto.
- **Chi puo scegliere**: `requireStudente({ ancheInAttesa: true })`, cioe
  gli iscritti in attesa o confermati, a percorso aperto, come per
  l'avviso nel box (`iscrizioneLiceiPerAvviso`). Squadre e progetti restano
  dei soli confermati. La riga e sempre quella dell'account che chiama: la
  rotta non accetta un `user_id`, e l'istituto lo prende dall'iscrizione.
- **Che cosa cambia per i docenti**: la rotta delle riflessioni legge, per
  gli studenti confermati gia selezionati (a blocchi come il resto), le
  righe `riflessioni_passate` del proprio istituto (`user_id, testo`, senza
  filtri sul jsonb) e applica la regola nel codice. Per gli studenti le cui
  consegne di prima sono leggibili tutte le consegne sono condivise: le
  righe con il flag null entrano fra le consegne e non contano piu come
  riservate. Per gli altri restano allo staff e se ne vede solo il numero.
  Passare a "Preferisco di no" le nasconde di nuovo alla richiesta
  successiva; le consegne salvate dopo l'avviso restano visibili. Il
  docente non vede chi ha scelto che cosa: le consegne di prima compaiono e
  basta. La nota fissa della console dice: "Le consegne inviate prima
  dell'avviso diventano visibili tre giorni dopo che lo studente ha visto
  l'avviso, o subito se ha scelto «Va bene». Restano riservate se ha scelto
  che restino allo staff.". `comment` e `admin_reply` non si selezionano
  mai, `user_id` non esce, il filtro per istituto e lo stesso.
- **Informativa e email**: nell'informativa per gli studenti la frase sulle
  consegne di prima e "Quelle inviate prima le vedono tre giorni dopo che la
  piattaforma te lo segnala, a meno che tu scelga che restino solo allo
  staff." (`aggiornato` resta 2026-10-13); l'email una tantum dice "Quelle
  che hai già inviato le potranno leggere tre giorni dopo che la piattaforma
  te lo segnala, a meno che tu scelga che restino solo allo staff.".
- **Chiusura**: queste righe vanno via in cascata con l'account o con
  l'adesione dell'edizione conclusa.

### Prima della migrazione

Il codice va in produzione prima della SQL, quindi ogni pezzo sa degradare
(un helper solo, `erroreSchemaMancante`, riconosce tabella o colonna
mancante):

- senza `licei_docenti` e `licei_accettazioni`: nessuno risulta docente del
  progetto, le istruzioni risultano accettate (la console si comporta come
  prima), la card dice "Funzione in attivazione", la rotta `docenti` risponde
  `{ disponibile: false }` (503 su POST e PATCH), la revoca dello staff 503;
- senza la colonna: il box della lezione non mostra l'avviso, il salvataggio
  riprova senza la colonna e riesce, le riflessioni rispondono
  `{ disponibile: false }`, il bottone dell'avviso nel pannello e spento;
- avviso e scelta sulle riflessioni di prima: senza `licei_accettazioni`,
  senza la colonna o senza `lesson_submissions` la funzione non c'e. La
  rotta dello studente risponde `{ disponibile: false }` (503 sul POST,
  anche per `visto`, e niente si registra), la card e l'avviso nel box non
  compaiono (`riflessioni_passate` e null), la consegna si salva lo stesso,
  e la rotta dei docenti si comporta come prima: le consegne di prima
  restano allo staff, perche nessun avviso risulta mostrato.

## Chi risulta iscritto e chi c'e davvero

Due cose, per mesi, non le vedeva nessuno. Non mancavano i dati: mancava chi
li guardasse.

**Il pannello staff leggeva solo `licei_adesioni`.** Il numero "Studenti
previsti" viene da `licei_stats()`, che somma `studenti_totale`: una
previsione scritta a mano dal docente nel momento in cui aderisce, quando gli
studenti non esistono ancora. Un istituto confermato a settembre che a ottobre
non ha portato nessuno era indistinguibile da uno che ne ha portati trenta.
Gli studenti veri comparivano solo nella scheda "Squadre e progetti", e solo
una volta entrati in una squadra: nelle settimane fra l'apertura delle
iscrizioni e quella delle squadre, lo staff vedeva zero studenti perche non
c'era niente da vedere, non perche non ce ne fossero.

Ora `licei_iscrizioni_stats()` restituisce, per istituto, iscritti, confermati
dal referente, da confermare e mai entrati. Il pannello li mette accanto alla
previsione, in elenco e nel dettaglio, e l'export CSV li porta con se. I
totali in cima si sommano su tutte le iscrizioni, non su quelle a schermo: la
ricerca filtra l'elenco, non la realta, e un totale che cambia mentre si
digita non e un totale.

**L'iscrizione crea l'account e manda il link della password una volta sola.**
Se lo studente non lo apre, l'account resta senza password: lui nel corso non
entra, ma in ogni elenco risulta iscritto e confermato. E' il fallimento piu
silenzioso di tutto il percorso, perche e individuale e non lascia traccia. Il
referente lo scopriva a novembre, dal fatto che quel ragazzo non aveva mai
consegnato niente.

`licei_accessi_istituto(adesione_id)` risponde alla domanda, studente per
studente. Nella console del referente diventano un contatore, un badge sulla
riga e un bottone che rimanda il link; nel suo CSV una colonna "Entrato nel
corso", perche su un foglio stampato una data di login non serve. Il link si
genera al momento dell'invio e non si conserva: un link di recupero salvato a
database vale quanto una password in chiaro.

**Il link a tutti in una volta** (`lib/eventi/licei-rimanda-accesso.ts`). Se
la posta della scuola blocca le email esterne, il primo link non arriva a
nessuno della classe. Gli studenti **non devono rifare l'iscrizione**: il
bottone "Rimanda il link a chi non e mai entrato (n)", sopra l'elenco, manda
un link nuovo (lo stesso `accessoEmailHtml`) a ogni iscrizione dell'istituto in
attesa o confermata, con un account e mai entrata. Chi riceve lo decide il
server, rileggendo iscrizioni, accessi e lezioni, e poi ogni candidato con
`auth.admin.getUserById` (che da solo dice chi e entrato, se la funzione degli
accessi non risponde). Chi ha ricevuto un link negli ultimi
`RIMANDA_TUTTI_RECENTE_MINUTI` (5) minuti, alla registrazione o dal bottone
sulla riga, resta fuori e si conta fra i `saltati`: Supabase tiene un solo
link di recupero per account, e uno nuovo annullerebbe quello che lo studente
sta forse per aprire. Se Resend rifiuta tutto dopo che i link sono stati
generati, la prenotazione resta per lo stesso motivo. Al massimo
`RIMANDA_TUTTI_MAX` (100) per volta, a blocchi di 50 con l'API batch di
Resend, e una volta ogni `RIMANDA_TUTTI_MINUTI` (10) per istituto: l'ora sta in
`licei_config`, chiave `rimanda_tutti:<impronta sha256 dell'adesione>`, fuori da
`CONFIG_CHIAVI`, solo l'ora, senza id e senza `aggiornato_by` perche la tabella
e pubblica. Oltre il tetto va prima chi l'ultimo link l'ha ricevuto da piu
tempo (`recovery_sent_at`, letto per tutti i candidati), cosi l'invio dopo
raggiunge chi era rimasto fuori. Quando qualcuno resta fuori per il tetto,
gli invii che seguono sono un ciclo, con l'ora d'inizio in
`rimanda_tutti:<impronta>:ciclo`: a chi e stato mandato un link dall'inizio
del ciclo non se ne manda un altro, e si conta in `gia_raggiunti`, non fra i
`saltati`, cosi "Restano da raggiungere" scende a zero e i link appena
mandati non si annullano. Il ciclo si chiude quando nessuno resta fuori per
il tetto, quando un'email non parte dopo che il suo link e stato generato (lo
studente risulterebbe raggiunto senza esserlo), o dopo un'ora, la durata
predefinita di un link di Supabase; l'invio dopo riparte da tutti quelli che
non sono entrati. Sotto il tetto il ciclo non c'e: ogni invio va a tutti
quelli che non sono entrati, tranne chi ha un link di meno di 5 minuti fa. Un
account che non si legge non riceve niente e si conta fra gli errori. Gli indirizzi non validi si contano
a parte: ripetere l'invio non li raggiunge, vanno corretti. La cancellazione dei dati
alla chiusura toglie anche queste chiavi. `ha_account` si legge da `user_id`
dell'iscrizione, non dalla funzione: se quella non risponde, la console dice
che gli accessi non si leggono invece di segnare tutti "Mai entrato".

Entrambe le funzioni leggono `auth.users`, che PostgREST non espone, quindi
sono `security definer` e revocate ad `anon` e `authenticated`. Le chiama solo
il client con la service role key, dietro le guardie che gia c'erano.
`licei_accessi_istituto` filtra per istituto **dentro** la funzione: il client
ha la service role key, RLS non lo ferma, e una funzione che restituisse tutto
lascerebbe il confine in mano a chi la chiama.

## L'email sbagliata

Lo studente scrive l'email una volta sola, e un refuso nel dominio non si
vede: con "gmail.cpm" invece di "gmail.com" l'account nasce con l'indirizzo
sbagliato, il link della password non arriva mai, e nella console resta
"Mai entrato". Rimandare il link non serve. E successo, e la studentessa,
non riuscendo a entrare, si e creata un account dal sito con l'indirizzo
giusto: seguiva le lezioni, ma fuori dal percorso, quindi il suo
referente non la trovava nell'elenco, e lei non poteva entrare in una
squadra ne iscriversi al talk. Tre rimedi, uno per ogni punto in cui e
andata storta.

**Dal 2027 l'iscrizione usa l'email dell'account**, gia verificata: il
controllo qui sotto sta nella registrazione (`components/sign-up-form.tsx`),
che ferma le terminazioni impossibili e per gli altri refusi suggerisce
soltanto. Il resto del paragrafo racconta com'era il vecchio modulo.

**Prima: il modulo riconosce i refusi** (`lib/eventi/email-refusi.ts`). Due
livelli. Una terminazione che non esiste (".cpm", ".con", ".ti", un punto
finale) e un errore certo: `validateIscrizione` rifiuta, nel modulo e nella
rotta, e suggerisce l'indirizzo giusto quando lo indovina. Un dominio a una
lettera da un servizio diffuso ("gmial.com", "hotmail.ti", "libero.tt") o
Gmail con la terminazione sbagliata ("gmail.it") e quasi sempre un refuso,
ma un dominio vero vicino a uno noto puo esistere: il modulo mostra "Forse
e ...?" con "Si, correggi" ed "E giusto cosi", e solo la seconda scelta
(`email_confermata`, non salvata) lo fa passare. I domini noti, anche quelli
vicini fra loro ("tim.it" e "tin.it", "mail.com" e "gmail.com"), passano
senza domande, e i suggerimenti puntano solo a domini lunghi e diffusi: a
una lettera da "me.com" ci sono troppi domini veri per indovinare.

**Dopo: il docente corregge** (`lib/eventi/licei-correggi-email.ts`,
`referente/CorreggiEmail.tsx`). Sulla riga di uno studente mai entrato c'e
"Correggi email", anche a iscrizione "Non riconosciuta", perche spesso e
stata rifiutata proprio per l'indirizzo. Le righe con un refuso evidente
sono segnate "Email da controllare", e la correzione parte gia con
l'indirizzo suggerito. Solo per un account **mai entrato**: cambiare
l'indirizzo di un account decide chi ci entra, e su un account che lo
studente usa gia sarebbe consegnarlo a chi scrive l'indirizzo nuovo. Un
account mai usato non ha password, lezioni ne dati. A seconda dell'indirizzo
nuovo:

- nessun account lo usa: si cambia l'indirizzo dell'account (e del profilo)
  solo se l'ha creato l'iscrizione stessa (pochi minuti prima della riga) e
  non ha altri ruoli sul sito; altrimenti, o se l'iscrizione non aveva un
  account, se ne crea uno nuovo e la riga lo segue. Senza questa condizione
  un docente poteva iscrivere un finto studente con l'email di un account
  mai usato di qualcun altro (un commissario, un membro appena invitato),
  che il modulo lega per email, e poi "correggerne" l'indirizzo con il
  proprio: l'account passava a lui;
- un account c'e gia (il caso della registrazione dal sito): l'iscrizione
  passa a quell'account, e le lezioni gia fatte si contano. Si rifiuta se
  l'account ha un altro ruolo (`altroRuoloDellAccount`: staff, membro o
  partner, docente o referente, commissario, mentor o partecipante
  dell'universita, un'altra iscrizione). Lo stesso controllo vale ora nel
  modulo pubblico, che lega l'account che trova per email: un account con un
  ruolo che non e di studente non diventa uno studente. Il vecchio account,
  mai usato, resta scollegato: alla chiusura non lo trova nessuna riga, e se
  serve lo si cancella a mano;
- l'account ha gia l'indirizzo nuovo (una correzione rimasta a meta): si
  allinea la riga.

Si rifiuta anche un indirizzo gia usato da un'altra iscrizione dello stesso
istituto, o da un docente o referente del percorso. Dopo la correzione, a
un'iscrizione in attesa o confermata con un account mai entrato parte il
link della password al nuovo indirizzo (`email_inviata`); a una "Non
riconosciuta" no: la conferma, se il docente la riporta su "Confermata",
arriva gia al nuovo indirizzo. I messaggi degli `non_validi` del rinvio a
tutti ora rimandano a questo bottone invece che allo staff.

**Nel corso: l'avviso a chi non riesce a entrare** (`app/courses/AvvisoStudentiLicei.tsx`).
Il cancello delle lezioni (`GateModal.tsx`) offre "Join the Program", cioe
la registrazione dal sito. Sotto c'e un avviso in italiano per gli studenti
dei licei: non creare un account da qui, iscriviti con il codice della
scuola, e se l'email non arriva chiedi al professore. Lo stesso avviso
compare nella pagina di registrazione quando ci si arriva da una lezione del
corso (`returnTo` su `/courses/agentic-ai`). La guida per le scuole
(`guida/page.tsx`, guasti) ha le voci "Uno studente ha sbagliato l'email" e
la terza causa di "si e iscritto ma il professore non lo vede".

Collegato: il controllo "gia iscritto" della rotta dell'iscrizione usava
l'email come pattern di `ilike`, dove "_" vale qualsiasi carattere, e
"mario_rossi@" risultava gia iscritto se c'era "mario.rossi@". Ora passa da
`escapeLike`, come lo stesso confronto nella designazione dei finalisti.

Come e stato provato: `email-refusi.ts` su una trentina di indirizzi (refusi
veri, domini delle scuole, servizi vicini fra loro, "yahoo.fr",
internazionalizzati); `validateIscrizione` con e senza conferma;
`correggiEmailIscrizione` con un client Supabase finto, nei tre casi e in
tutti i rifiuti (account gia entrato, iscrizione ritirata o di un altro
istituto, indirizzo di un docente, del referente, dello staff, di un'altra
iscrizione dello stesso istituto o di un account iscritto altrove, refuso
impossibile, refuso sospetto senza e con conferma, "_" nell'indirizzo).

## Computer condivisi, e dove si arriva dopo l'accesso

Seconda segnalazione, da un'altra scuola: gli studenti, entrando con il
link della circolare, "si ritrovano con il nome del docente", e alcuni "si
vedono spettatori, non alunni". Due cause diverse.

**Il nome del docente.** In classe o in laboratorio gli studenti si
iscrivevano da un computer su cui era collegato il docente. Il modulo
precompilava la sua email, e la rotta legava l'iscrizione all'account della
sessione qualunque email fosse scritta: ogni iscrizione finiva sull'account
del docente, lo studente non riceveva mai il link della password, e nella
console risultava "entrato" con gli accessi e le lezioni del docente. Il
controllo "un docente non si iscrive come studente" guardava solo i docenti
del progetto, non il referente. Ora:

- la rotta lega la sessione solo se ha la stessa email scritta nel modulo;
  altrimenti vale l'account con quell'email, o se ne crea uno, come senza
  sessione. Lo staff in anteprima che scrive l'email di prova crea quindi un
  account di prova, invece di iscrivere il proprio;
- l'email o l'account di un referente (`licei_adesioni`) si rifiutano come
  quelli di un docente del progetto, con un messaggio che, se c'e una
  sessione d'altri, dice di uscire e scrivere la propria email;
- il modulo dice chi e collegato ("Su questo dispositivo è collegato
  l'account di ..."), con "Non sono io, esci" (ora "Use another account", in `app/auth/join`);
- le iscrizioni di prima legate all'account di un altro si vedono nella
  console: `accountAltrui` (in `licei-correggi-email.ts`) le segna se
  l'account e di chi guarda, di un altro docente dell'istituto (anche
  revocato), o ha un'email diversa da quella dell'iscrizione (dal profilo).
  Per quelle la GET non manda accessi, lezioni e talk dell'altro account, la
  riga dice "Account da ricollegare", "Rimanda il link" non c'e (andrebbe
  all'account sbagliato) e "Correggi email" c'e anche con l'indirizzo di
  sempre: collega lo studente a un account suo, trovato o creato con
  quell'indirizzo, e gli manda il link. L'altro account non si tocca mai.
  Se la riga ha un'email diversa da quella di un account che lo studente usa
  davvero, il docente puo scrivere quella: allora la riga si allinea
  all'account e le lezioni si contano.

**Oggi.** Dopo l'accesso o la registrazione, senza un `returnTo`, tutti
arrivano in `/member-portal`, il nuovo spazio personale: non mostra piu
livelli come "Viewer" ne la rubrica, e a studenti, docenti e giudici da il
collegamento alla loro area. Nessuno viene piu rimandato altrove, e la
navbar mostra "My space" a chiunque sia entrato. I tre paragrafi che seguono,
"Dopo l'accesso, le lezioni" e "Dopo l'accesso i giudici" raccontano le
regole di prima.

**"Spettatori".** Dopo aver scelto la password (`update-password-form.tsx`)
e dopo un accesso senza `returnTo` (`login-form.tsx`) si arrivava sempre a
`/member-portal`, in inglese, che segna gli account senza un ruolo nella
Fondazione come "Viewer": tradotto dal browser, "Spettatore". Ora si passa
da `/auth/dopo-accesso`, che manda lo staff al portale, i docenti dei licei
(referente o docente del progetto non revocato, adesione non ritirata) alla
loro console, gli studenti dei licei in attesa o confermati e i partecipanti
dell'universita al corso (vedi "Dopo l'accesso, le lezioni"), e tutti gli
altri al portale come prima. Una lettura che non riesce porta al portale. La pagina della password
non dice piu "application approved" e "member portal".

**Il portale non e degli studenti.** Dopo la segnalazione, la scelta: gli
studenti dei percorsi non usano il portale della ricerca. La regola sta in
`lib/eventi/area-account.ts`: e studente chi ha un'iscrizione ai licei in
attesa o confermata, o una candidatura all'universita, e non e docente dei
licei, staff, membro o partner della Fondazione. Per loro `/member-portal`
rimanda alla loro area, anche da un link o da un segnalibro, e la navbar
mostra "Student area" al posto di "Research Portal" (la chiede a
`/api/account/area`, solo se c'e il cookie della sessione: chi visita il sito
non fa richieste). Staff, membri, partner e docenti tengono il portale; un
membro che e anche studente arriva nella sua area dopo l'accesso, ma il
portale lo apre. Una lettura che non riesce lascia tutto com'era.

**La rubrica del portale.** La scheda "People" del portale legge
`GET /api/admin/users`, che rispondeva a qualunque account con nome ed
email di tutti i profili del sito, compresi gli studenti minorenni di ogni
scuola: bastava registrarsi dal sito. Ora a chi non e staff arrivano solo i
profili member, partner e admin; lo staff (pannello utenti, presenze)
riceve ancora l'elenco completo. Resta aperto, ed e un'altra decisione:
la rubrica mostra l'email dei membri anche a chi non ha attivato
`show_email` nel profilo.

Provato con lo stesso client finto: iscrizioni legate al referente
ricollegate con lo stesso indirizzo o con uno nuovo (account del referente
intatto), indirizzo del referente rifiutato, una riga legata a un account
dello studente con un'altra email allineata a quella (niente link) o
ricollegata a un account nuovo, e `accountAltrui` visto dal referente e da
un docente del progetto. `area-account.ts` con un database finto: studente
dei licei e dell'universita (area, portale bloccato), staff con
un'iscrizione di prova (portale), membro che e anche studente (area dopo
l'accesso, portale libero), referente (console), iscrizione ritirata o
docente revocato (portale), tabella dei docenti assente, profilo non letto
(portale, nessun blocco).

## "Pur essendo iscritta non riesce ad accedere"

Il 3 novembre 2026 al De Ruggieri una studentessa confermata, entrata una
sola volta il 26 ottobre, non riusciva piu ad accedere "nonostante il cambio
password". Tre punti deboli, tutti chiusi:

- **La pagina della password cambiava quella di chi era collegato.**
  `/auth/update-password` usa la sessione presente nel browser quando non
  arriva da un link valido. Su un computer della scuola collegato
  all'account di un altro (la docente, un compagno), "cambia password"
  cambiava la sua. Ora la pagina dice per quale account si sceglie la
  password ("You are setting the password for ...") e offre "Sign out on
  this device"; un link scaduto o gia usato (errore nell'URL) mostra
  l'errore e non ricade piu sulla sessione presente.
- **Il referente non poteva rimandare il link a chi era gia entrato.** Il
  bottone sulla riga c'era solo per chi non era mai entrato. Ora chi e gia
  entrato ha "Nuova password" (con conferma che mostra l'email): stessa
  azione `rimanda_accesso`, e il server, se l'account ha gia un accesso,
  manda il testo "ecco il link per una nuova password". Tutte le email del
  link ora scrivono l'indirizzo esatto con cui entrare.
- **Il login rispondeva "Invalid login credentials".** Ora dice di usare
  esattamente l'email dell'iscrizione (numeri e punti compresi) o di
  scegliere una nuova password.
- **Il telefono inseriva la password vecchia.** La foto del tentativo
  mostrava email e password compilate dal browser (i campi gialli), quattro
  minuti dopo il cambio della password: il gestore delle password del
  telefono non sapeva che la password era cambiata, perche la pagina della
  nuova password non diceva per quale account era (`autocomplete`). Ora la
  pagina ha un campo nascosto `username` con l'email dell'account e i due
  campi `new-password`, cosi il telefono propone di aggiornare la password
  salvata; il login ha `username` e `current-password`, niente maiuscola
  automatica ne correzione sull'email, e l'email si invia senza gli spazi
  che la tastiera aggiunge col suggerimento (anche in "password
  dimenticata"). Il messaggio d'errore dice che una password compilata dal
  telefono puo essere vecchia.

## "Nessuna adesione risulta associata a questo account"

Quarta segnalazione: una referente che entrava sempre dal link della sua
email un giorno legge "Nessuna adesione risulta associata a questo
account". Nessuna modifica di questi giorni scrive adesioni o docenti, e
la correzione dell'email non rinomina mai un account gia usato o di un
docente: il caso tipico e il browser collegato a un altro account. Su un
computer della scuola basta che uno studente vi scelga la password dal
link della sua email (un link di recupero di Supabase apre la sessione di
quell'account e sostituisce quella che c'era), e il link di sempre porta
la referente nella sua area come quello studente. La pagina non lo diceva,
e non c'era modo di uscirne.

`AccountCollegato.tsx`, nel riquadro "Area non disponibile" della console
dei docenti e dell'area dello studente: dice con quale account si e
collegati (nome ed email, dalla sessione del browser) e offre "Esci e
accedi con un altro account", che esce solo da questo dispositivo e torna
al login con `returnTo` sulla stessa area. La guida ha la voce
corrispondente. Se l'account e quello giusto, il messaggio vuol dire
davvero che non c'e un'adesione (o una riga di docente non revocata) con
quell'account, e va guardato a database.

## Dopo l'accesso, le lezioni

Quinta segnalazione, dal Liceo Ferraris: uno studente e entrato, la
piattaforma "gli ha fatto creare il gruppo", e da quel momento nessuno dei
compagni e riuscito a seguire le lezioni. La squadra non c'entrava: dopo
l'accesso (`/auth/dopo-accesso`) gli studenti arrivavano nella loro area,
che si apre sulla squadra, e da li non c'era nessun collegamento al corso,
ne nell'area ne nella barra in alto (dove al posto di "Research Portal"
compare "Student area", che porta alla stessa area). Era una conseguenza
del cambio della sezione "Computer condivisi": prima arrivavano al
portale.

Ora `destinazioneDopoAccesso` manda gli studenti (licei e universita) al
corso, `/courses/agentic-ai`; i docenti restano sulla console e lo staff
sul portale. Le due aree degli studenti hanno in cima `VaiAlleLezioni`
(`app/courses/VaiAlleLezioni.tsx`), anche nel riquadro "Area non
disponibile", perche a iscrizione in attesa il corso si segue lo stesso.

## La traduzione automatica di Chrome

Terza segnalazione: un docente apriva la sua area, la vedeva per qualche
secondo, e poi "Impossibile caricare questa pagina", a ogni tentativo. Non
era un crash del browser: era la pagina d'errore di Next.js ("This page
couldn't load"), scura per il tema del sistema e tradotta. La causa:
`app/layout.tsx` dichiara `<html lang="en">` per tutto il sito, quindi
Chrome offriva "traduci dall'inglese" anche sulle pagine italiane, e con
"Traduci sempre inglese" attivo Google Translate sostituiva i nodi di testo
con i suoi `<font>` mentre React stava ancora riempiendo la console. Al
primo inserimento accanto a un nodo sparito ("insertBefore: not a child of
this node") React si fermava. Riprodotto con Playwright, imitando il
traduttore e ritardando le risposte delle API.

Tre rimedi, che si coprono a vicenda:

- `lib/traduttori.ts`: uno script in testa a ogni pagina, prima di React,
  rende tolleranti `removeChild` e `insertBefore` quando il nodo non c'e
  piu (la soluzione indicata dal team di React, facebook/react#11538). Vale
  per tutto il sito, comprese le lezioni del corso, in inglese, che gli
  studenti traducono davvero. Il testo tradotto puo restare indietro, ma la
  pagina non si rompe;
- `components/LinguaItaliana.tsx`, nel layout di `app/eventi` e delle
  versioni italiane delle pagine legali (`app/legal/informativa-privacy`,
  `app/cookie-policy/it`): la pagina dichiara `lang="it"`, con uno script al
  primo caricamento (prima che Chrome scelga la lingua) e `LinguaPagina` per
  la navigazione dentro il sito, che rimette "en" all'uscita. Chi ha il
  browser in italiano non si vede piu proporre la traduzione;
- `translate="no"` sul contenitore delle aree riservate (docenti,
  studenti e commissione dei licei, studenti e commissione dell'universita):
  nomi, email e numeri non si traducono e non restano fermi a un valore
  vecchio. Nella prova, con un traduttore che ignora `translate="no"`, il
  numero degli iscritti al talk restava vuoto: e il motivo di questo terzo
  rimedio.

## Il progresso sul corso c'era gia, e non lo guardava nessuno

Sembrava mancare un tracciamento e invece manca solo chi lo legga. Ogni
lezione si chiude con una riflessione, la riflessione finisce in
`lesson_submissions`, e finche non e consegnata la lezione dopo resta
bloccata. Quindi il numero di righe che uno studente ha in quella tabella e
esattamente quante lezioni ha portato a termine: non "ha aperto la pagina",
ma il punto in cui e arrivato. Il dato era li da sempre, visibile solo nel
pannello delle riflessioni, una lezione alla volta e senza sapere di quale
scuola fosse quel ragazzo.

Adesso il referente vede per ogni suo studente una barra e un "9 su 23", e un
contatore di quelli che sono entrati e non hanno completato nemmeno una
lezione. Quest'ultimo e diverso da "mai entrato": qui la password ce l'hanno e
la porta l'hanno aperta, ma il corso non l'hanno iniziato, e il rimedio non e
un link ma una parola in classe. Lo staff vede la stessa cosa aggregata per
istituto, come media per studente confermato. Una media e non un totale: il
totale premierebbe la scuola grande, e qui interessa se i ragazzi seguono, non
quanti sono. Entrambi i CSV portano la colonna.

**Il conteggio si fa in TypeScript e non in SQL**, in `lib/eventi/licei-progresso.ts`,
e la ragione e che `lesson_submissions` e l'unica tabella del progetto **senza
una migrazione nel repository**: e stata creata fuori banda e vive solo in
produzione. Una funzione SQL che ci si appoggia farebbe fallire l'intera
catena di migrazioni su un ambiente nuovo. Una query normale invece fallisce
da sola, e sopra ci si mette una degradazione morbida: se la lettura non
riesce il progresso si legge come zero e i due pannelli restano in piedi,
perche il referente deve poter confermare i suoi studenti anche quando un dato
accessorio non arriva. Resta un debito: quella tabella una migrazione dovrebbe
averla, e finche non ce l'ha il progresso non puo essere aggregato a database.

La query va **a blocchi**, e la dimensione del blocco si calcola sul numero di
lezioni invece di essere un numero tondo. Due limiti si romperebbero
altrimenti, tutti e due in silenzio: la URL, perche PostgREST riceve gli
identificativi nella query string e qualche centinaio di uuid la fa rifiutare
dal proxy, e il tetto di righe per risposta, perche un blocco di N studenti ne
produce fino a N per il numero di lezioni. Con blocchi grandi la risposta
verrebbe troncata senza dirlo, e mancherebbero lezioni proprio alle scuole
piu avanti, cioe il conteggio sarebbe sbagliato per difetto dove conta di piu.

## Una squadra sta dentro un istituto

Da 1 a 6 studenti, tutti della stessa scuola. Fino al 2 novembre 2026 erano
da 2 a 5: il due veniva dall'art. 3 (un lavoro in team) e il cinque dalla
rappresentanza che parte per il premio (art. 6). La Fondazione ha cambiato la
regola: ora si puo consegnare anche da soli, e la squadra arriva a sei.

I due numeri stanno in `SQUADRA_MIN` e `SQUADRA_MAX` (`content.ts`); il tetto
vale anche a database, nel trigger `licei_squadra_capienza`, cambiato dalla
migrazione `20261221000000_licei_squadre_da_1_a_6.sql` (da applicare a mano,
come le altre; `VERIFICA.sql` ha il controllo "squadre licei: fino a 6
componenti"). Finche la migrazione non e applicata il database ferma ancora la
squadra a cinque. La stessa migrazione conta come "complete" le squadre con
almeno un componente nel riepilogo dello staff (`licei_squadre_stats`).

Per i premi parte tutta la squadra: `PREMI_LICEI` dice "fino a 6 studenti".
Fino al 30 novembre 2026 l'area dello studente e la console dei docenti
mostrano un avviso del cambio (`NovitaSquadre.tsx`), che chiede di
segnalare i problemi al referente o a info@bioergotech.org; poi sparisce da
solo. Ai docenti lo dice anche un'email una tantum dal pannello staff (vedi
"Avvisi una tantum"). La lezione 4.4 del corso, in inglese e uguale per
tutti, dice 2-4.

Il minimo vale alla consegna, non alla creazione, perche una squadra nasce con
il suo fondatore e cresce nei giorni successivi.

**L'istituto unico** discende dall'art. 4. E' l'istituto che raccoglie le
candidature, custodisce le autorizzazioni e risponde dei suoi studenti, e il
referente conferma solo i propri: una squadra a cavallo di due scuole non
avrebbe un referente che ne risponde, e all'evento finale non si saprebbe
quale istituto accompagna quei ragazzi.

Il vincolo e imposto in tre punti, e non e ridondanza inutile: l'API filtra
per `adesione_id` quando risolve il codice della squadra, un trigger lo
ricontrolla in scrittura, e il tetto di sei e preso con un
`pg_advisory_xact_lock` per squadra. Il lock serve: senza, due studenti che
entrano nello stesso istante leggono entrambi cinque e diventano sette.

L'appartenenza e una colonna su `licei_iscrizioni`, non una tabella ponte.
Uno studente sta in una squadra sola e la colonna lo impone da se; una tabella
ponte reggerebbe un molti a molti che qui non esiste e chiederebbe un vincolo
in piu per escluderlo.

## Il modulo di consegna e la griglia dell'art. 7 girata in domande

Sei campi, uno per criterio, e sopra ognuno c'e scritto quale criterio
alimenta e quanto vale. Non e decorazione: se la Commissione assegna 15 punti
agli aspetti etici e il modulo non li chiede, valuta un capitolo che a nessuno
e stato chiesto di scrivere, e i ragazzi perdono quei punti senza capire
perche. Il legame vive in `CRITERI_LICEI[].campo`, che e la stessa stringa
delle colonne di `licei_valutazioni`.

I limiti di caratteri sono bassi di proposito. Sintetizzare fa parte del
lavoro, e una Commissione che legge trenta progetti legge davvero solo quelli
che stanno in una pagina.

I materiali sono **un link, non un caricamento**: il sito non conserva file
prodotti da minori se puo evitarlo, e una presentazione su Drive fa lo stesso
lavoro restando in mano a chi l'ha fatta.

La consegna la fa il capitano, la bozza la scrive chiunque sia in squadra. Il
progetto e di tutti, ma dell'atto finale deve rispondere qualcuno. Dopo la
consegna il progetto non si tocca piu, e dalla squadra non si esce: l'elenco
degli autori di un lavoro consegnato non e piu modificabile.

**Il Brief della lezione 4.4 non si carica.** La lezione (in inglese, uguale
per tutti) dice che ogni squadra "submits" il Project Idea Brief, e degli
studenti hanno cercato dove allegarlo. Per chi segue un percorso
(`separateTrack`) la lezione ora mostra "Where your brief goes" al posto del
riquadro "Team Size 2 to 5": il Brief si scrive in un documento condiviso, e
la base del progetto da consegnare dall'area, dove va il link; la consegna
della lezione e la riflessione. Lo stesso, in italiano, nel riquadro "La tua
squadra" della 4.4. Finche le consegne sono chiuse il modulo del progetto e
in sola lettura: per far scrivere le bozze si aprono le consegne dal pannello.

## Commissione: schede individuali e voto dell'art. 8

`/eventi/vivere-piu-a-lungo/licei/commissione`, per chi sta in
`licei_commissari` ed e attivo. **Non e la guardia dello staff**: un admin che
non e in Commissione non vota, un commissario che non e admin non tocca la
configurazione. Confonderli significherebbe che chi apre e chiude le fasi puo
anche assegnare i punteggi.

Tre scelte, tutte contro la comodita:

- **Ogni commissario vede solo le proprie schede.** Il punteggio dei colleghi
  non compare da nessuna parte. Un voto letto prima di dare il proprio lo tira
  verso di se, e cinque giudizi ancorati valgono meno di cinque indipendenti.
- **Non ci sono i nomi degli studenti.** La Commissione valuta progetti, non
  ragazzi: i sei criteri si applicano tutti al lavoro, e fra i commissari ci
  sono esperti esterni e rappresentanti d'impresa che non hanno ragione di
  ricevere l'anagrafica di trenta minorenni. Restano il nome della squadra e
  l'istituto, che servono a discutere in seduta.
- **Una scheda entra in classifica solo quando viene chiusa**, e per chiuderla
  servono tutti e sei i punteggi. Una scheda a meta non e un voto basso, e un
  voto non ancora dato: farla pesare penalizzerebbe un progetto senza che
  nessuno lo abbia deciso.

La colonna `diritto_voto` esiste per una riga sola dell'art. 8: il referente
del consorzio dei licei siede in Commissione "con funzioni consultive e senza
diritto di voto". Senza quella colonna, l'unico modo di rispettarlo sarebbe
chiedergli di non compilare la scheda, che non e un controllo. Il diritto
segue il ruolo scelto nel pannello, cosi non lo si puo dimenticare.

La classifica (`licei_classifica()`) e la media dei totali delle sole schede
chiuse dei commissari votanti e attivi, ordinata per punteggio e, a parita,
per innovativita, che l'art. 7 indica come criterio dirimente. Il terzo
livello e la data di consegna: non e nel bando, serve a rendere l'ordinamento
deterministico.

**Dopo l'accesso i giudici arrivano alla Commissione.** Prima finivano nel
portale dei membri, dove leggevano "Viewer", e dovevano ritrovare il link
nell'email di invito. `areaAccount` (`lib/eventi/area-account.ts`) riconosce
un commissario attivo dei licei o dell'universita, e `destinazioneDopoAccesso`
lo manda alla sua area (dopo lo staff, prima dei docenti). A chi non e
membro della Fondazione la barra in alto mostra "Commission" al posto di
"Research Portal", e il portale lo rimanda alla Commissione; un giudice che
e anche membro tiene il portale. La guida per i giudici e un PDF fuori dal
repository.

## Smistamento e calendario automatico

Con circa 80 progetti non si chiede a tutti di leggere tutto. Ogni
progetto va a **due giudici** e mai di piu (`GIUDICI_PER_PROGETTO`), scelti
per tema e con carichi uguali, e ogni giudice con diritto di voto vede e
valuta solo i suoi: **al massimo 12** (`PROGETTI_MAX_PER_GIUDICE`), circa
due ore, il tempo che chiediamo. Per le due letture di 80 progetti servono
quindi 14 giudici: i mentor del percorso possono entrare in Commissione
(art. 8, ruolo "Impresa e mentor"). Con meno giudici lo smistamento da
prima una lettura a tutti, poi la seconda fin dove arriva il tetto, e il
pannello dice quanti ne mancano; i giudici aggiunti dopo completano le
seconde letture al giro successivo del cron. "Me ne dia altri" non da mai
una terza lettura. Alla scadenza le schede non chiuse si tolgono e passano
alla riserva. Date, temi e testi stanno in `smistamento.ts`; la regola, pura e
provata, in `lib/eventi/licei-smistamento.ts`; il lavoro in
`lib/eventi/licei-commissione-auto.ts`; le email in
`lib/eventi/licei-commissione-email.ts`.

- **Temi.** Alla consegna la squadra sceglie uno o due temi da un elenco
  chiuso di otto (`TEMI_PROGETTO`); il giudice sceglie i suoi nella sua
  area. Lo smistamento li usa per dare a ciascuno soprattutto progetti del
  suo campo, senza superare la media piu uno.
- **Riserva.** Nel pannello, la spunta "Riserva" su un giudice con voto: la
  riserva interna non entra nello smistamento e riceve progetti solo se
  servono.
- **Il giudice** vede in alto i suoi progetti, le schede chiuse e la
  scadenza (`SCADENZA_GIUDICI`, giovedi 3 dicembre alle 23:59). Sotto ogni
  criterio, tre fasce di punteggio (`LIVELLI_CRITERI`), perche giudici
  diversi usino lo stesso metro. "Conosco questa squadra" passa il progetto
  a un collega; "Ho tempo, me ne dia altri" ne affida fino a 5, 10, 15 o 20 in tutto, scelti
  dalla regola fra quelli con meno schede.

Il cron `/api/cron/licei-commissione` (ogni giorno alle 7 UTC, le 8 in
Italia) esegue i passi di `PASSI_AUTOMATICI`, ognuno una volta sola:

| Quando | Passo |
|---|---|
| lunedi 16 novembre | aggiornamento a studenti e docenti (date, temi, organizzare l'uscita) |
| lunedi 16 novembre | invito ai mentor approvati a fare anche da giudici, con il pulsante "Si, partecipo come giudice" |
| venerdi 20 novembre | promemoria ai mentor che non hanno ancora risposto |
| lunedi 23 novembre | promemoria agli studenti senza consegna; ai docenti l'elenco delle squadre in bozza |
| martedi 24 novembre | ai giudici che votano e non hanno scelto i temi (non a chi e in Commissione da meno di 24 ore, ne a chi ha appena avuto o sta per avere il promemoria di accesso); a chi non e mai entrato, anche il link per la password |
| mercoledi 25 novembre | ultimo giorno, agli studenti delle squadre in bozza |
| giovedi 26 novembre | smistamento, apertura delle schede, email a giudici, riserva, scuole, studenti, staff |
| lunedi 30 novembre | promemoria ai giudici indietro; chi non ha iniziato e avvisato |
| lunedi 30 novembre | questionario di fine percorso a studenti confermati e docenti, ognuno con il suo link; allo staff i numeri |
| martedi 1 dicembre | annuncio dell'attestato di 80 ore agli studenti delle squadre che hanno consegnato (con le lezioni che mancano) e ai loro docenti |
| mercoledi 2 dicembre | i progetti di chi non ha salvato nemmeno una scheda passano alla riserva |
| mercoledi 2 dicembre | promemoria del questionario a chi non ha risposto (almeno 20 ore dopo l'invito) |
| giovedi 3 dicembre | ultimo giorno per i giudici |
| venerdi 4 dicembre | i progetti con meno di due schede chiuse alla riserva; allo staff l'8°-13° posto da rivedere |
| sabato 5 dicembre (o domenica 6) | sondaggio "Che cosa vorresti da noi?" agli studenti confermati, ognuno con il suo link; ai docenti referenti un avviso per conoscenza; allo staff i numeri |
| mercoledi 9 dicembre | promemoria del sondaggio agli studenti che non hanno risposto (fino alle 19; chiude alle 20) |
| venerdi 11 dicembre | rilascio degli attestati: a chi ha i requisiti il link personale al PDF, ai docenti l'avviso |

**Altri progetti a chi ha finito.** Fino al 2 dicembre ogni giro del cron
scrive ai giudici che hanno chiuso tutte le schede (una volta per giudice,
chiave `giudice_altri_<id>`), se ci sono almeno 5 progetti da offrire:
"ha tempo per altri? 5, 10, 15 o 20". Il pulsante apre l'area con il
numero scelto (`?altri=N`); si affida solo alla conferma, fino al totale
scelto (due clic non raddoppiano), fra i progetti che hanno piu bisogno di
una lettura: finche la ridistribuzione del 2 dicembre non e fatta, la
lettura di un giudice che non ha ancora iniziato non conta, quindi i
volontari prendono i progetti che andrebbero alla riserva. Se il giudice
fermo riprende prima di mercoledi, quel progetto ha una terza lettura: un
parere in piu, che la media assorbe. Chi e fermo non puo chiederne altri. Si chiede fino a giovedi 3 dicembre alle 12 (`ALTRI_FINO`),
con un blocco suo (`altri_in_corso`) e mai mentre gira il calendario.

Ogni invio ha la sua prenotazione in `licei_config`, quindi un giro in piu
non manda email doppie; un passo mancato si recupera il giorno dopo, se e
ancora nella sua finestra. Dopo lo smistamento ogni giro ridà un giudice ai
progetti che l'hanno perso (giudice disattivato, conflitto). L'annuncio dei
finalisti resta allo staff, dal pannello Progetti.

**Mentor come giudici.** Il pulsante dell'email porta a
`commissione/diventa-giudice?t=...`: il link e firmato (HMAC dell'id del
mentor, chiave derivata da quella di servizio, `lib/eventi/licei-mentor-giudici.ts`),
quindi non serve l'accesso. Un clic, una spunta sul conflitto di interessi,
e il mentor entra in Commissione con il ruolo "Impresa e mentor", con il
suo account se ne ha uno, e riceve l'email di accesso (la stessa funzione
del pannello, `aggiungiCommissario`). Fino al 30 novembre; dopo il 26
riceve subito le seconde letture che mancano.

**Il video per i giudici.** `public/assets/video/commissione/tutorial-giudici.mp4`
(2 minuti e 17 secondi, senza audio, con le didascalie, 2,1 MB) e la sua
copertina: la candidatura dal link di invito, email, la pagina per scegliere
la password, il login delle volte successive, primi passi,
temi, una scheda compilata e chiusa, "Conosco questa squadra". E nella guida all'ancora `#video`
(`VIDEO_GIUDICI_ANCORA`), linkato dall'area, dall'email di accesso, da
quella del 26 novembre, dall'invito ai mentor e dalla loro pagina di
conferma. E stato registrato con Playwright sul sito, con dati di esempio
e le API simulate: se l'area cambia molto, va rifatto.

**Chi entra in Commissione e chi no.** L'area scrive in `licei_config` la
prima visita di ogni giudice (`giudice_visto_<id>`, solo id e data) e la
saluta con "Le diamo il benvenuto" e i "Primi passi" (temi, guida, 26
novembre). Il pannello mostra accanto a ogni giudice "Entrato" o "Non ancora
entrato". Ogni mattina il cron manda, una volta sola
(`giudice_promemoria_<id>`), a chi e in Commissione da almeno 20 ore e non
e ancora entrato l'email di accesso con l'apertura "le riscriviamo perche
non risulta ancora entrato": con "Accedi" a chi usa gia il sito, con il link
per la password a chi non e mai entrato.

**Le candidature dal link di invito.** Nel pannello, scheda "Commissione",
il riquadro "Link di invito per i giudici" da un link
(`commissione/candidatura?c=...`) da mandare anche su WhatsApp: chi lo apre
lascia nome, email, ruolo e organizzazione e dichiara di non avere
conflitti. Non entra in Commissione: diventa una riga di
`licei_commissari` con `attivo = false`, segnata come candidatura da
`giudice_richiesta_<id>` in `licei_config` (solo id, data e se l'account e
nato con la candidatura). Lo staff riceve un'email su info@ e la trova in
"Candidature da approvare": "Approva" la rende attiva e manda l'email di
accesso, "Rifiuta" la cancella (e cancella l'account, se era nato con la
candidatura). "Crea un link nuovo" cambia il codice
(`commissione_invito_codice`) e il link vecchio smette di funzionare. Le
candidature si chiudono con le adesioni dei mentor, il 30 novembre. Il
codice sta in `lib/eventi/licei-candidature-giudici.ts`; nessuna
migrazione.

Nel pannello, scheda "Commissione": il calendario con lo stato di ogni
passo, le anteprime e le prove di tutte le email, "Invia adesso
l'aggiornamento", "Esegui ora i passi dovuti" (se il cron non e partito) e,
per ogni giudice, temi, avanzamento, media e "Ridistribuisci".

Serve la migrazione `20261231100000_licei_smistamento.sql`: senza, il
modulo non chiede i temi, l'area dei giudici resta com'era e il cron salta
aggiornamento e smistamento, dicendolo nel pannello. Senza `CRON_SECRET`
il cron non parte, e il pannello lo segnala.

## Questionario di fine percorso

Un questionario breve, anonimo e facoltativo: 10 domande agli studenti
(come e andato il percorso, che cosa cambierebbero, che cosa si aspettano
dall'evento), 6 ai docenti. Parte da solo lunedi 30 novembre alle 8 con il
calendario (passo `questionario`), il promemoria mercoledi 2 dicembre a chi
non ha risposto (`questionario_promemoria`); si risponde fino a giovedi 3
dicembre alle 23:59 (`QUESTIONARIO_CHIUDE`), prima dell'annuncio dei
finalisti.

**A chi.** Gli studenti con l'iscrizione confermata nelle scuole che
partecipano, e i loro docenti (referente e docenti del progetto). Una
email per indirizzo: chi e referente di due scuole ne riceve una.

**Il link.** Ognuno ha il suo: `questionario?t=<id dell'invito>.<firma>`,
firmato con una chiave derivata da `SUPABASE_SERVICE_ROLE_KEY` (come i link
dei mentor). Nel database non c'e nessun token; il promemoria ricostruisce
lo stesso link. Niente accesso: chi apre il link vede solo il ruolo, mai un
nome. La pagina non si indicizza, non passa l'indirizzo ad altri siti ed e
fuori da Analytics (`components/cookie-banner.tsx`).

**L'anonimato.** `licei_questionario_inviti` dice a chi e stato mandato e
se ha risposto, senza la data della risposta. `licei_questionario_risposte`
ha solo ruolo, versione delle domande e risposte: niente nome, account,
data o riferimento all'invito, e l'id e casuale. Le due righe si scrivono
insieme in `licei_questionario_rispondi()`, una volta sola per invito; ogni
chiamata riscrive anche tutti gli inviti gia risposti e tutte le risposte,
in ordine casuale, cosi nemmeno le colonne di sistema (`xmin`) o l'ordine
fisico delle righe dicono quale risposta e di chi, a chi legge il database.
Nessuna domanda chiede scuola, classe o squadra: con pochi studenti per
istituto basterebbero a riconoscere qualcuno. Il pannello non divide per
scuola e non mostra date; i log non contengono token, email o risposte.

**Il pannello.** Scheda "Questionari": invitati, risposte, tasso; le
risposte chiuse contate (media e indice di raccomandazione sulle scale), le
aperte in ordine casuale; il CSV per ruolo (con la protezione dalle
formule); l'anteprima delle domande. Le email si vedono e si provano dal
calendario, scheda "Commissione".

**Cambiare le domande.** Gli id e i valori finiscono nel database: non si
rinominano. Una domanda nuova o tolta vuol dire `VERSIONE_QUESTIONARIO`
nuova; il pannello conta solo la versione corrente.

Serve la migrazione `20261231500000_licei_questionario.sql`: senza, il
passo non parte (riprova ogni mattina fino al 1 dicembre) e il pannello lo
dice. Gli inviti e le risposte si cancellano con la chiusura del percorso:
prima, esportare il CSV.

**Il salvataggio, corretto il 2 dicembre.** Fino ad allora nessuna risposta
si salvava: la funzione riscrive tutte le risposte in ordine casuale con un
`DELETE` senza `WHERE` dentro una `WITH`, e Supabase puo bloccare UPDATE e
DELETE senza condizione sulle richieste che arrivano dall'API
(pg-safeupdate). In locale, senza l'estensione, le prove passavano. La
migrazione `20261231600000_licei_questionario_salvataggio.sql` scrive
`where true` (stesso effetto) e la chiave `questionario_salvataggio_corretto`
in `licei_config` (applicata il 2 dicembre: sul progetto `authenticator` ha
`session_preload_libraries=supautils, safeupdate`). Il passo
`questionario_riapertura` parte solo con quella chiave: dal 2 dicembre
(«Esegui ora» nel Calendario, o il giro delle 8 del 3), a chi non ha ancora
risposto, le scuse e lo stesso link. La chiusura, che era il 3 dicembre, e
stata allungata di due giorni: sabato 5 dicembre alle 23:59. Regola per le
funzioni nuove:
nessun UPDATE o DELETE senza `WHERE`, nemmeno dentro una `WITH`.

## Sondaggio: che cosa vorresti da noi?

Un sondaggio breve e facoltativo agli studenti confermati (gli stessi del
questionario, solo studenti): che cosa vorrebbero dalla Fondazione dopo il
percorso e che cosa vorrebbero ricevere se vincessero un premio. Parte
sabato 5 dicembre sera con «Esegui ora» dal pannello, oppure da solo al giro
delle 8 di domenica 6 (passo `sondaggio`, finestra fino a martedi 8 alle
23:59), con l'avviso per conoscenza ai docenti referenti; il promemoria
mercoledi 9 alle 8 (`sondaggio_promemoria`, fino alle 19) a chi non ha
risposto, se l'invito agli studenti e partito (conta la chiave
`auto_sondaggio_studenti`: un avviso ai referenti o un riepilogo allo staff
non riuscito non lo blocca). Si risponde fino a mercoledi 9 dicembre alle 20, ora di Roma
(`SONDAGGIO_CHIUDE`): lo decidono la pagina e la rotta con l'orologio del
server.

**Non e anonimo.** A differenza del questionario, la risposta e legata
all'iscrizione: `licei_sondaggio` ha una riga per invito (id casuale,
firmato nel link come per il questionario, con una chiave sua) e, quando lo
studente risponde, le risposte con una fotografia di nome, email, istituto,
classe e squadra. Una risposta per studente, una volta sola (la pagina lo
dice): la riga si aggiorna solo se non ha ancora risposte.

**Le domande.** Tutte facoltative, ma non si invia un sondaggio vuoto. La
sezione "Il tuo progetto" compare solo se la squadra ha un progetto
consegnato, e lo dice il database. Le opzioni della 3 e della 5 sono in
ordine casuale, stabile per lo studente (il seme e l'id dell'invito), con
"Altro" in fondo e un campo di 200 caratteri; la 4 e la 6 ripropongono
quegli elenchi senza l'opzione gia scelta (la 6 con "Nient'altro mi
interessa" subito prima di "Altro", che resta in fondo). Nella 7 "Per me e uguale" sta da solo.

**Riservatezza fino al podio.** Finche in `licei_config` la chiave
`sondaggio_nomi_visibili` non vale `true`, la rotta dello staff restituisce
solo i totali per domanda: nessuna riga per studente o per squadra, nessun
testo libero, e le colonne personali non si leggono nemmeno dal database
(`datiPannelloSondaggio`). Il CSV risponde 403. La chiave la scrive il
pulsante della scheda "Sondaggio", con la conferma "Solo dopo il verbale del
podio"; da li si puo anche rispegnere.

**La conservazione.** La chiave esterna verso l'iscrizione e `on delete set
null`: con la chiusura del percorso la risposta resta, con la sua
fotografia, fino al 30 giugno 2027 come dice l'informativa della pagina; la
chiusura non tocca `licei_sondaggio`. Dopo quella data si salvano i totali e
si cancellano le righe a mano (la query e in fondo alla migrazione).

Serve la migrazione `20261231900000_licei_sondaggio.sql`: senza, il passo
non parte e lo dice, la pagina risponde "non riusciamo ad aprire il
sondaggio" e il pannello indica la migrazione.

## Attestato di partecipazione

Un attestato di 80 ore (`ORE_ATTESTATO`) in PDF, A4 orizzontale, a chi ha i
due requisiti (regola in `lib/eventi/licei-attestato.ts`, `statoAttestato`):
le lezioni del percorso completate, cioe le 18 comuni e almeno una delle
tre di indirizzo, come chiede il corso (`lessonProgress().complete`), e una
squadra con il progetto consegnato; iscrizione confermata in una scuola che
partecipa. Ai finalisti una riga in piu. Deciso dalla Fondazione il 26
novembre 2026. Le lezioni si contano per slug fra quelle del corso, e una
lettura non riuscita da "non disponibile", mai "non idoneo".

Si scarica da venerdi 11 dicembre alle 8 (`ATTESTATO_DAL`): dall'area dello
studente (scheda «Il tuo attestato», che prima mostra i requisiti), dal
link personale dell'email del rilascio (firmato, senza accesso, funziona
anche a percorso chiuso finche i dati non si cancellano), dalla console dei
docenti (sezione «Attestati», un PDF per studente del proprio istituto) e
dalla scheda «Attestati» dello staff (numeri, elenco CSV, anteprima).

Il calendario manda l'annuncio martedi 1 dicembre (`attestato_annuncio`:
agli studenti delle squadre che hanno consegnato, in due versioni, e ai loro
docenti) e il rilascio venerdi 11 dicembre (`attestati`, con il link).

Il PDF (`lib/eventi/attestato/pdf.ts`, jsPDF sul server) si genera a ogni
richiesta e non si conserva. Font e loghi sono moduli base64
(`lib/eventi/attestato/asset.ts`, rigenerato da
`scripts/genera-asset-attestato.mjs`). Senza firme scansionate, per scelta:
le firme non vanno nel repository, che e pubblico. Il codice
`BIA-2026-XXXXXX` e un HMAC dell'iscrizione: sempre lo stesso, non
indovinabile, nessuna tabella. Nessuna verifica pubblica, per non tenere i
nomi dei minori oltre la cancellazione dei dati.

Con la disattivazione degli accessi i docenti non scaricano piu gli
attestati; gli studenti si, dal link dell'email. Con la cancellazione dei
dati del percorso non si generano piu, per nessuno: l'email del rilascio
chiede di scaricarli per tempo. L'elenco CSV della scheda «Attestati» serve
alle verifiche durante il percorso e non va conservato dopo la
cancellazione: l'informativa promette che i dati del corso si cancellano
entro un mese dalla conclusione.

### Attestato dei docenti

Deciso dal Presidente il 12 dicembre 2026. Un attestato di partecipazione,
rilasciato dalla Fondazione con SafesPro, con lo stesso modello di quello
degli studenti (`generaAttestatoDocentePdf` in `lib/eventi/attestato/pdf.ts`):
sotto il nome il ruolo e l'istituto, poi il ruolo, il percorso, gli enti,
l'anno scolastico e l'evento finale, le attivita (dagli impegni del bando e
dalla dichiarazione con cui il referente indica un collega) e due numeri
dell'istituto: gli studenti confermati e i progetti consegnati. **Senza
ore**: il tempo dei docenti non e stato rilevato, e l'attestato non si
presenta come formazione del personale riconosciuta ai sensi della
Direttiva MIUR 170/2016; l'istituto valuta se e come riconoscerlo. Per una
prossima edizione con ore riconosciute, verificare per tempo, prima
dell'avvio, modalita e scadenze di accreditamento e riconoscimento
(Direttiva 170/2016, piattaforma S.O.F.I.A.).

Lo ricevono il docente referente di ogni scuola che partecipa con almeno uno
studente confermato e i docenti del progetto `attivo` della stessa scuola;
non i revocati, ne chi non ha mai accettato le istruzioni. Un docente del
progetto con l'email del referente non si ripete. La regola e i testi sono
in `app/eventi/vivere-piu-a-lungo/licei/attestato/docenti.ts` (si provano da
soli, `tests/licei-attestato-docenti.test.mjs`); letture, codice
`BIA-2026-DOC-XXXXXX` e link firmato in `lib/eventi/licei-attestato-docenti.ts`,
con chiavi proprie, diverse da quelle degli studenti.

Il rilascio e un avviso una tantum del pannello («Adesioni e iscrizioni»,
scheda «Attestato di partecipazione, ai docenti»): prima la prova a se
stessi, con il pulsante che apre l'attestato di esempio, poi l'invio, una
volta sola, anche a percorso chiuso. Ognuno riceve il suo link personale
(`/api/eventi/licei/attestato/docente?t=`), che funziona fino alla
cancellazione dei dati. Da quando l'email parte, l'attestato compare anche
in cima all'area docenti (a percorso chiuso l'email non la nomina, perche
non si apre piu) («Il Suo attestato»,
`/api/eventi/licei/referente/attestato`), finche l'accesso e attivo. Nella
scheda «Attestati» dello staff: quanti, l'elenco CSV, le due anteprime e il
PDF di una persona (`?referente=<adesione>`, `?docente=<id>`).
L'informativa per scuole e docenti lo dice dal 12 dicembre 2026.

## Consegna tardiva, solo per le scuole indicate

Deciso dalla Fondazione il 4 dicembre 2026 per una scuola che non era
riuscita a consegnare. Senza annunci: per quella scuola squadre e consegna
restano aperte fino a giovedi 10 dicembre alle 23:59
(`SCADENZA_CONSEGNA_TARDIVA`), come una fase normale, con il suo termine.
Per tutte le altre scuole non cambia niente.

- Prima di tutto la migrazione `20261231800000_licei_consegna_tardiva_riservata`:
  rende la chiave illeggibile dal pubblico (`licei_config` per il resto resta
  pubblica) e toglie ai giudici la lettura diretta dei progetti fuori
  concorso. VERIFICA.sql la controlla.
- Quali scuole: la chiave `consegna_tardiva_adesioni` in `licei_config`, con
  gli id delle adesioni separati da virgola. Si scrive a mano nell'editor
  SQL, solo dopo la migrazione. `consegnaTardivaDi` la legge con il client di
  servizio e dice due cose: `elencata` (la scuola e nell'elenco) e `aperta`
  (elencata e la finestra non e chiusa). I cancelli `verificaSquadreAperte`
  e `verificaConsegneAperte` fanno passare solo `aperta`; i testi usano
  `elencata`, cosi anche dopo il 10 dicembre quella scuola legge il suo
  termine e non il 25 novembre. Alle altre scuole la risposta non cambia:
  `consegna_tardiva` viaggia solo per quella. La chiusura dei dati la
  cancella insieme alle altre chiavi per istituto.
- Fuori concorso, senza dirlo: un progetto con `consegnato_at` dal 4
  dicembre (`FUORI_CONCORSO_DAL`, `consegnaFuoriConcorso`) non va ai giudici
  (lista dei progetti del calendario, console della Commissione, salvataggio
  delle schede, lettura diretta dal database), non entra in classifica,
  normalizzato, esportazione e designazione dei finalisti, e non puo essere
  spuntato come finalista. Nel pannello dello staff sta in un riquadro a
  parte, con «Leggi il progetto». Il confine e il 4 dicembre e non il 25
  novembre alle 23:59:59: una consegna partita all'ultimo istante puo essere
  scritta qualche millisecondo dopo il termine, ed era in tempo.
- Testi: per quella scuola niente "la Commissione leggera" (conferma,
  avviso sui dati personali, scheda del progetto consegnato, email di
  ricevuta a squadra e referente, messaggio a consegne chiuse); i temi non si
  chiedono, perche servono solo ad affidare il progetto ai giudici.
- Attestato: il progetto conta. Il PDF dice "realizzato e consegnato
  nell'ambito del percorso" invece di "valutato dalla Commissione".

## Classifica dello staff: media del bando e normalizzato

La classifica ufficiale e quella del bando: la media semplice delle schede
chiuse dei commissari attivi con diritto di voto (`licei_classifica()`).
Accanto, solo per lo staff, c'e il punteggio **normalizzato**
(`lib/eventi/licei-normalizza.ts`): ogni scheda e il valore del progetto piu
il metro abituale del giudice, e i due si stimano insieme confrontando i
giudici sugli stessi progetti. Cosi un giudice che ha avuto progetti deboli
non passa per severo. Un giudice con poche schede si corregge meno (come se
avesse anche tre schede nella media). Si corregge il livello, non
l'ampiezza.

Il normalizzato si calcola a ogni richiesta nella rotta dello staff e non si
salva: contiene il metro di ciascun giudice, che i giudici non devono vedere
e che non deve arrivare a studenti e docenti, che leggono le righe di
`licei_progetti`. «Designa i primi 10» e la casella «Finalista» restano sulla
media del bando; il pannello si apre ordinato per normalizzato (con la
media del bando accanto, e il posto nel bando), dice chi entrerebbe e chi
uscirebbe dai primi dieci con il normalizzato, e la scelta resta dello
staff. Prova:
`npm run test:licei`.

«Leggi il progetto» apre, dentro la classifica, i testi consegnati come li
legge la Commissione, il link ai materiali e le schede chiuse dei giudici,
ognuna con il punteggio corretto del metro del suo giudice
(`admin/progetti/contenuto`). Solo progetti consegnati (la bozza resta della
squadra) e solo schede chiuse (la bozza di una scheda e un appunto del
giudice).

## Finalisti: designare e iscrivere sono due comandi

**Designare** propone i primi dieci in base ai punteggi di quel momento e
azzera i finalisti precedenti. Non e un automatismo cieco: fra la classifica e
il palco puo esserci una ragione che il database non conosce, e lo staff
corregge a mano. Serve a evitare che qualcuno ricopi dieci righe da una
classifica, che e il modo piu facile di sbagliare l'unica cosa che non si puo
sbagliare. Un progetto senza nessuna scheda chiusa resta fuori: non e ultimo,
e non classificato, e non deve salire sul palco solo perche la classifica e
corta.

**Iscrivere** manda i componenti confermati delle squadre finaliste dentro
`event_registrations` per il giorno 1, riusando la RPC `event_register`, e poi
forza `is_waitlist = false`: la capienza vale per il pubblico, non per chi e
in programma. L'operazione e ripetibile, chi c'e gia resta dov'e, e l'email
parte solo ai nuovi.

Sono due comandi separati perche fra il calcolo e l'iscrizione ci deve essere
il momento in cui qualcuno guarda l'elenco.

L'iscrizione d'ufficio si regge su cose gia acquisite: i ragazzi sono nel
database con nome, cognome ed email, l'istituto si e impegnato nell'art. 4 a
favorire la partecipazione all'evento finale, l'autorizzazione dei genitori e
in segreteria e il loro progetto e in programma. Rimandarli a un modulo
pubblico significherebbe mettere un ostacolo fra loro e una sedia che e gia
la loro, e rischiare che qualcuno non lo compili e resti fuori dalla
presentazione del proprio lavoro. Non viene chiesto ne dato alcun consenso
marketing: un'iscrizione d'ufficio non e l'occasione per darselo da soli.

## Il bando dentro il corso

Squadra e progetto vivono in due posti: la pagina `/licei/studente`, che le
mostra entrambe, e due lezioni del corso, che ne mostrano una ciascuna.

- `lesson-4-4` mostra la **squadra**, perche e la lezione che chiede di
  formarla;
- `course-closing` mostra la **consegna**, perche e l'ultima cosa che si fa.

Non e ridondanza. Chiedere a uno studente di sedici anni di ricordarsi un
indirizzo nel momento esatto in cui la lezione gli dice di fare una cosa
diversa e il modo piu affidabile di non farsi trovare.

L'aggancio e uno **slot**, `extra`, non un condizionale dentro
`LessonPageClient`: quel file non deve sapere che esiste un bando licei. Chi
decide che cosa attaccare e la pagina, che ha gia il contesto dell'utente. Il
giorno che un secondo percorso deve attaccarsi a una lezione, si aggiunge una
riga a `LEZIONI_LICEI` e nient'altro.

Il controllo "questo utente e uno studente confermato" si fa **lato server**
(`studenteLiceiConfermato`), non nel browser. Il corso lo segue anche chi con
il bando non c'entra: una chiamata che a loro risponde 403 farebbe comparire
e sparire un riquadro d'errore su un bando che non li riguarda.

Il riquadro si presenta per quello che e, invece di confondersi con la
lezione: il corso e in inglese e aperto a chiunque, quel pezzo e in italiano
e riguarda un bando a cui si aderisce tramite la scuola.

## Il podio si decide dopo il palco

L'evento dura due giorni: il 10 dicembre i dieci gruppi presentano, l'11 c'e
la premiazione. Fra i due momenti la Commissione rivede il criterio "Qualita
della presentazione", che sui materiali consegnati si puo solo stimare e dal
vivo si vede davvero. Per questo le schede si **riaprono**, e per questo il
commissario legge un avviso su quel criterio: senza, darebbe un voto
definitivo su una cosa che non ha ancora visto.

Ne segue che **finalista e premiato non sono la stessa cosa**: sul palco
salgono in dieci, il premio lo prendono in tre. Il pannello li tiene
distinti, e il premio non e una colonna a database ma si deriva dalla
posizione (`premioPerPosizione`), cosi le due cose non possono dissentire.

Assegnare un premio a una squadra che ne aveva gia un altro le **scambia**,
invece di lasciare la precedente senza posizione: durante una premiazione si
corregge un ordine, non si toglie qualcuno dall'elenco per sbaglio.

## Dati degli istituti nella fase 1

In questa fase il sito **non tocca alcun dato di minori**. Il modulo raccoglie
quanti studenti l'istituto prevede di coinvolgere per anno di corso, non i
nomi. I tre anni si contano separati perche l'art. 2 rende prioritarie quarte e
quinte: serve la platea reale, non solo il totale.

Le autorizzazioni dei genitori restano cartacee e in custodia alla scuola: il
sito non le raccoglie e non le conserva. L'impegno a raccoglierle e custodirle
e una delle quattro spunte del modulo, ed e l'unica che non viene dal testo
dell'art. 4: discende dall'art. 4 e dal fatto che gli studenti del triennio
sono in larga parte minorenni.

Quando arrivera l'iscrizione degli studenti, il disegno previsto e: nome,
cognome, classe, anno di corso ed email, e nient'altro. Niente data di
nascita, niente codice fiscale, niente contatti dei genitori. L'anno di corso
sostituisce l'eta ed e meno identificante.

## Le edizioni

`licei_adesioni.edizione` (migrazione `20270101000000_licei_edizione.sql`, da
applicare **prima** di rilasciare il sito) dice a quale edizione aderisce una
scuola. E l'unica colonna: iscrizioni, squadre, progetti, docenti, inviti e
accettazioni puntano a un'adesione, e la loro edizione e la sua. I valori e
le funzioni stanno in `lib/eventi/licei-edizione.ts`:

- `EDIZIONE_CONCLUSA` = `2026`: attestati, foto, ringraziamento, questionario,
  finalisti, commissione e chiusura guardano solo questa;
- `EDIZIONE_IN_CORSO` = `2027`: l'anno dell'evento finale, etichetta interna.
  Alle scuole si dice "nuova edizione", senza anno. Le adesioni nuove, le
  iscrizioni degli studenti e gli avvisi sui talk sono solo sue.

**Il codice della scuola e nuovo.** Ogni adesione ne ha uno suo. Un codice del
2026 non iscrive piu nessuno (410, "edizione conclusa"): il docente trova
quello nuovo nella sua area.

**Chi e in due edizioni.** `requireDocente` lavora su un'edizione per volta: la
piu recente, o quella scelta nella console, che la ricorda nel cookie
`licei_edizione`. Il cookie sceglie solo fra le adesioni che sono gia della
persona. Lo studente entra nell'edizione piu recente in cui e confermato.

**Date.** Il modulo di adesione, le email e l'area dei docenti della nuova
edizione non hanno date: data, luogo, termine di consegna e moduli su foto e
video arrivano quando sono decisi. Per ora `stato_squadre` e le altre fasi in
`licei_config` sono comuni alle due edizioni, e le consegne restano chiuse.

## Un istituto, un'adesione per edizione

La chiave di deduplicazione e il **codice meccanografico** con l'edizione, non
l'email del referente: due docenti della stessa scuola devono collidere, non
creare due adesioni. Una scuola del 2026 aderisce di nuovo, anche con un altro
docente e senza accedere, e la sua adesione del 2026 non cambia. Chi ci riprova riceve un 409 con l'invito ad accedere.

Aggiornare un'adesione esistente puo farlo solo chi l'ha inviata, autenticato:
senza quel controllo basterebbe conoscere un codice meccanografico, che e un
dato pubblicamente reperibile, per riscrivere l'adesione di un altro istituto.
Se il referente cambia, il cambio lo fa lo staff.

Il modulo e pubblico e lega l'account che trova per email. Per questo
un'adesione **nuova** si rifiuta (409, "Non è possibile registrare
l'adesione con questa email del referente. Scrivi a info@bioergotech.org e
sistemiamo noi.") quando quell'account, o l'account con cui si e entrati, e
gia referente di un'altra adesione o docente del progetto non revocato di un
altro istituto nella stessa edizione: altrimenti chiunque conosca l'email di un docente potrebbe
fargli rispondere 409 dalla guardia e togliergli l'accesso alla sua scuola.
Lo staff non passa da questo controllo; un docente che segue davvero due
scuole lo sistemiamo a mano.

L'aggiornamento non scrive mai `user_id`: lo completa solo se e vuoto e chi
scrive non e staff. Prima, quando lo staff correggeva un'adesione dal modulo
pubblico, l'adesione passava al suo account e il referente vero perdeva
l'accesso senza accorgersene.

L'aggiornamento non tocca `stato` e `note_staff`: la verifica gia fatta non si
azzera perche il referente corregge un numero.

## La conferma manuale e la difesa

Un'adesione nasce `ricevuta` e non e attiva finche lo staff non la porta a
`confermata`. Non e burocrazia: il modulo e pubblico, il codice meccanografico
e reperibile online e nel sito non c'e rate limiting. La conferma manuale e
la vera difesa contro le adesioni finte.

## Instagram, e perche non un'email a tutti gli studenti

La Fondazione vuole che studenti e docenti seguano il profilo Instagram
(`SOCIAL.instagram` in `lib/social.ts`). Il profilo e collegato, senza widget
ne script di Instagram, in questi punti:

- `SeguiInstagram.tsx`, sotto i talk, nell'area dello studente ("Segui") e
  nella console dei docenti ("condivida il profilo con i suoi studenti");
- la pagina del bando, sopra le note dei contatti;
- il piede di tutte le email del percorso (`chiusura()` in `licei-email.ts`);
- il footer del sito e i dati strutturati (`sameAs`).

Un'email "seguiteci su Instagram" a tutti gli iscritti invece no: il
consenso dato all'iscrizione copre il corso, e newsletter e informazioni su
iniziative future sono una scelta separata e facoltativa (informativa
studenti, `CONSENSO_NEWSLETTER_STUDENTE_TESTO`). A tutti va invece
un'email sul percorso, le "Notizie dal percorso" (vedi "Avvisi una
tantum"), che dentro ha anche gli ultimi post: purche parlino del percorso. Chi l'ha scelta e in
`newsletter_subscribers` con `source = 'corso-licei'`: un invio a loro e
possibile, ma ogni email deve permettere di revocare la scelta, e oggi il
sito non ha un link di cancellazione.

## Pannello staff

`/eventi/vivere-piu-a-lungo/licei/admin`, accesso `partnership_level = admin`.

- In cima, lo stato della raccolta: e da li che si pubblica la scadenza quando
  il consorzio la comunica, senza un rilascio.
- Elenco con ricerca e filtri. **La ricerca la fa il database**, non la
  memoria: con tutti i licei della provincia, scaricare tutto e filtrare in JS
  non regge.
- Conteggi: istituti, confermati, studenti previsti, attesi al PalaMazzola.
  Gli ultimi due servono a dimensionare il percorso e i posti dell'evento.
- Stato e note interne per adesione, export CSV.
- Nel dettaglio di un'adesione, sotto "Referente", i "Docenti del progetto"
  con stato, date e il bottone Revoca.
- Le card degli avvisi una tantum, ognuna con l'anteprima del testo e il
  bottone che lo invia una volta sola: "Avviso ai docenti sulle squadre" e
  "Avviso agli studenti sulle riflessioni" (vedi sotto e sopra).

### Avvisi una tantum

Un'email che lo staff manda a tutti con un bottone, una volta sola. La
parte comune sta in `lib/eventi/licei-avvisi.ts`, le card in
`admin/Avvisi.tsx`, i testi in `content.ts` (li usano sia l'email sia
l'anteprima: chi preme legge esattamente quello che parte).

- Due chiavi per avviso in `licei_config`, fuori da `CONFIG_CHIAVI`: la data
  dell'invio, scritta PRIMA di mandare qualsiasi email (la chiave primaria
  fa passare un solo clic, anche fra due persone dello staff), e l'esito in
  soli numeri. Se non parte nessuna email la prenotazione si toglie e si
  puo riprovare.
- Un'email per persona, a blocchi di 50 con una pausa, una chiave di
  idempotenza per blocco e un solo nuovo tentativo sui rifiuti passeggeri.
  I fallimenti vanno nei log con un riferimento (`iscrizione <id>`,
  `adesione <id>`, `docente <id>`), mai con l'email. Le risposte vanno a
  info@bioergotech.org.
- **Avviso ai docenti sulle squadre** (`avviso_squadre_docenti_inviato_at`,
  `avviso_squadre_docenti_esito`): ai referenti delle adesioni confermate e
  attive e ai docenti del progetto invitati o attivi di quelle adesioni, un
  indirizzo per persona (chi e sia referente sia docente riceve un'email
  sola, con il nome da referente). Dice che le squadre vanno da 1 a 6,
  elenca i problemi segnalati e risolti, chiede un riscontro. Il bottone
  "Invia una prova a me" manda la stessa email solo a chi lo preme, con
  "[Prova]" nell'oggetto, senza prenotare niente.
- **Notizie dal percorso agli studenti** (`avviso_notizie_<edizione>_inviato_at`
  e `_esito`, edizione in `EDIZIONE_NOTIZIE`): agli iscritti confermati e in
  attesa (`righeStudentiAvviso`). In ordine: il prossimo talk
  (`prossimoTalk`, con immagine e pagina, mai il link della riunione), che e
  anche l'oggetto ("Lunedì 9 novembre: talk con Emanuele Memmola, e altre
  novità"); un riquadro scuro "Segui il percorso su Instagram" con cosa si
  trova sul profilo, fino a tre post con la loro immagine e un bottone
  grande; le squadre fino a 6; a chi dire se qualcosa non va. Un testo di
  anteprima nascosto accompagna l'oggetto nella casella di posta.
  - I link passano da `leggiPostInstagram` (`lib/social.ts`) sia nel
    pannello sia nella rotta: solo post e reel, in forma canonica, senza
    `?igsh=`. Le descrizioni passano da `esc`.
  - Le immagini: Instagram non le da senza le sue API, quindi lo staff
    carica la grafica del post. Il pannello la riduce a 600 px in JPEG e la
    carica con un URL firmato chiesto a `/api/eventi/licei/admin/immagine`
    (solo staff, percorso deciso dalla rotta) nel bucket pubblico
    `licei-notizie` (migrazione `20261222000000`: solo JPEG, al piu 1 MB).
    `immagineNotizie` accetta solo URL di quel bucket. Senza la migrazione
    il caricamento dice di applicarla e i post restano link.
  - La prova a se stessi parte con i post scritti in quel momento.
  - Per una nuova edizione si cambia `EDIZIONE_NOTIZIE` (e i testi, se
    serve): le chiavi cambiano e il bottone torna attivo.
  - Il riquadro dice che sul profilo "annunciamo i talk, raccontiamo il
    dietro le quinte e, a dicembre, l'evento finale": va tenuto vero.
- **Avviso agli studenti sulle riflessioni**: vedi "Riflessioni e domande,
  da ora in avanti".
- **Ringraziamento dopo l'evento, agli studenti**
  (`avviso_ringraziamento_studenti_inviato_at` e `_esito`): agli studenti
  con l'iscrizione confermata delle adesioni che accettano iscrizioni, gli
  stessi del questionario (`righeStudentiConfermati`). Il grazie per le due
  giornate, le foto in arrivo con un'email a parte, la call sul progetto, i
  risultati del questionario e un pulsante per scaricare il riepilogo in
  PDF (`public/assets/docs/licei-questionario-fine-percorso-2026.pdf`: solo
  numeri complessivi e citazioni anonime). Non e un allegato perche l'API a
  blocchi di Resend non li accetta. La parte sui volontari per la prossima
  edizione va solo agli indirizzi attivi in `newsletter_subscribers`, con
  sotto la riga per revocare la scelta. Testo e regole in
  `lib/eventi/licei-ringraziamento.ts`, provati in
  `tests/licei-ringraziamento.test.mjs`. Parte anche a percorso chiuso: si
  ferma solo dopo la cancellazione dei dati.
- **Le foto dell'evento, a studenti e docenti** (`avviso_foto_evento_inviato_at`
  e `avviso_foto_evento_esito`): l'email con le foto promessa dal
  ringraziamento. Due pulsanti, uno per giornata, che aprono le
  sottocartelle di Google Drive del 10 dicembre (PalaMazzola) e dell'11
  dicembre (Teatro Fusco), condivise con chiunque abbia il link; la richiesta di avere il consenso delle persone
  riconoscibili prima di pubblicare; come chiedere di togliere una foto
  (a `CONTATTO_PRIVACY`, con oggetto «Rimozione foto»).
  - A chi: gli studenti con l'iscrizione confermata
    (`righeStudentiConfermati`, gli stessi del ringraziamento) e i docenti:
    i referenti delle adesioni che accettano iscrizioni e i docenti del
    progetto attivi (`righeDocentiAvviso` con `soloAttivi`), senza gli
    invitati che non hanno mai accettato le istruzioni, come per
    l'attestato ai docenti.
    Un'email per indirizzo: chi e in tutti e due i gruppi la riceve una
    volta, e conta fra gli studenti.
  - Una volta sola, anche a percorso chiuso, con la prova a se stessi prima.
  - **I link non sono nel codice**: chi li ha vede foto di minori e il
    repository e pubblico. Lo staff incolla nella scheda i link delle due
    sottocartelle (non quello della cartella principale, che contiene anche
    la cena), e passano da `leggiLinkFoto` sia nel pannello sia nella rotta: solo
    `https:` su `drive.google.com`, `photos.google.com` o
    `photos.app.goo.gl`, senza credenziali ne porta, al piu 500 caratteri.
    Con un link sbagliato o mancante non parte niente, nemmeno la prova.
  - **I link non si salvano**: vanno solo nell'email, non in `licei_config`
    (leggibile da chiunque: li restano la data e i numeri dell'esito) ne
    nei log.
  - Prima di inviare, controllare le cartelle: nessuno studente
    riconoscibile che nell'elenco della sua scuola non ha la scelta A
    dell'informativa sulle immagini, e nessun link che porti a foto da non
    mostrare, come quelle della cena (la cartella principale le contiene:
    non va linkata).
  - Testo e regole in `lib/eventi/licei-foto.ts`, provati in
    `tests/licei-foto.test.mjs`.

Non parte niente a percorso chiuso (salvo il ringraziamento, le foto e l'attestato ai docenti) o senza `RESEND_API_KEY`. Per un nuovo
avviso: due chiavi in `licei-server.ts`, il testo in `content.ts`, il
modello in `licei-email.ts`, un'azione nella rotta e una card in
`Avvisi.tsx` sopra `AvvisoUnaTantum`.

## Chiusura dell'edizione 2026

**Tocca solo l'edizione conclusa.** Le adesioni alla nuova edizione, con i loro
docenti, studenti, squadre e inviti, restano, e le loro aree restano aperte.

La regola e per edizione (decisa dalla Fondazione il 31 dicembre 2026):
l'account resta finche la persona lo usa; i dati di ogni edizione si cancellano
o si rendono anonimi entro un mese dalla sua conclusione; chi torna non crea un
altro account, accetta i nuovi testi e si unisce di nuovo alla scuola con il
codice nuovo. L'accesso di docenti (referenti e docenti del progetto) e
commissari si spegne a fine corso. La scheda
**Chiusura** del pannello staff le mantiene, con due comandi separati e la
parola `CHIUDI` da scrivere per ciascuno (il controllo e ripetuto nella rotta,
non solo nel browser).

1. **Disattiva gli accessi.** Scrive `percorso_chiuso_at` in `licei_config`.
   Da quel momento `requireDocente`, `requireStudente` e
   `requireCommissario` rispondono 403 con "Il percorso si è concluso e
   l'accesso è stato disattivato." a chi e solo nel 2026. Chi e anche nella
   nuova edizione entra in quella. Adesioni e iscrizioni alla nuova edizione
   non cambiano. Si annulla con
   "Riattiva gli accessi", ma solo finche i dati ci sono.
2. **Cancella i dati del percorso.** Abilitata solo dopo il passo 1. In
   quest'ordine: riflessioni delle lezioni (`lesson_submissions`), account,
   talk, commissari con le loro schede, risposte al questionario, e per ultime
   le adesioni con `edizione = '2026'` (la cascata porta via iscrizioni,
   squadre, progetti, docenti, inviti e accettazioni). Senza la colonna
   `edizione` la rotta si rifiuta e non cancella niente.
   Le tabelle che non esistono ancora si saltano. Gli account vanno prima
   delle righe perche le righe sono l'unico registro di quali account
   appartengono al percorso: se un account non si cancella, la rotta si ferma
   con le righe ancora al loro posto e il comando si puo ripetere.

Rotta: `app/api/eventi/licei/admin/chiusura/route.ts` (GET anteprima, POST
`disattiva`, `riattiva`, `cancella`).

**Quali account si cancellano.** Solo quelli che nessuno usa piu e che il
database mostra usati dal percorso licei e da nient'altro (referenti, docenti del progetto,
revocati compresi, studenti, commissari). Un account resta se e staff
(`partnership_level = admin`), se e membro o partner del portale o ha una
domanda di adesione, se compare in
`applications`, `projects`, `knowledge_documents`, `equipment_proposals`,
`event_attendees`, `events`, `coin_transactions`, `redemption_requests`, nelle
tabelle `universita_*`, in `bando_applications` o in `event_registrations`
(per id o per email), o se la persona e nella nuova edizione (per id o per
email). Resta anche se e **ancora in uso**: dalla fine dell'edizione
(`CHIUSURA_SBLOCCATA_DAL`, il 12 dicembre 2026) la persona e entrata o e tornata
con la sessione aperta, ha inviato una riflessione o ha accettato i nuovi testi
(`profiles.consensi`). L'ultimo uso lo legge `account_ultimo_uso`, migrazione
`20270103000000_account_ultimo_uso.sql`: senza, l'anteprima fallisce e non si
cancella niente. Chi entra solo per scaricare l'attestato conta come in uso.
Di chi resta si cancellano comunque i dati del percorso. Le riflessioni non
hanno un'edizione: di uno studente che resta si cancellano quelle non piu
toccate dalla fine dell'edizione, anche se e nella nuova; restano tutte solo a
chi segue il corso per un'altra via (staff, portale, percorso universitario).
Chi segue le lezioni senza una scuola non e in nessuna edizione, e la chiusura
non lo tocca.
A chi e nella nuova edizione resta anche l'accettazione delle istruzioni,
staccata dall'adesione del 2026. Se una qualsiasi
di queste verifiche va in errore, la cancellazione si rifiuta: una tabella
assente conta come vuota, una query fallita no.

Fra le tabelle cancellate ci sono anche `licei_questionario_inviti` e
`licei_questionario_risposte` (il questionario di fine percorso): le
risposte vanno esportate prima, dalla scheda "Questionari". Le risposte sono
anonime e senza edizione: si cancellano solo finche nessun invito e della
nuova edizione. I commissari non hanno un'edizione: sono del 2026, tranne chi
ha gia progetti della nuova da valutare. Conviene quindi chiudere il 2026
prima di nominare la nuova commissione o di mandare un nuovo questionario.

**Che cosa resta.** `event_registrations` (i finalisti iscritti all'evento
seguono la conservazione dell'evento), `newsletter_subscribers` (consenso a
parte) e `licei_sondaggio` (le risposte al sondaggio "Che cosa vorresti da
noi?", con nome, email, istituto, classe e squadra: si conservano fino al 30
giugno 2027, poi si cancellano a mano con la query commentata in fondo alla
migrazione `20261231900000_licei_sondaggio.sql`).

**Il registro.** `dati_cancellati_at` e `dati_cancellati_esito` (JSON con i
soli conteggi: `licei_config` e leggibile da chiunque, quindi niente email
ne id). Il pannello mostra "Dati cancellati il ..." con i numeri.

Nessuna migrazione per la chiusura: le chiavi vivono in `licei_config`, che e gia chiave/valore.
Le tre chiavi non stanno in `CONFIG_CHIAVI`, quindi la rotta generica della
configurazione non le puo scrivere. Riguardano l'edizione 2026 e **non** vanno
tolte per la nuova: adesioni e iscrizioni nuove non le guardano. Quando si
chiudera l'edizione successiva serviranno chiavi sue, e `EDIZIONE_CONCLUSA`,
`EDIZIONE_IN_CORSO` e `CHIUSURA_SBLOCCATA_DAL` da aggiornare: l'ultima e anche la
data da cui un account conta come ancora in uso.

## Debito noto

Le primitive del form (`FieldLabel`, `AreaTesto`, `Consenso`, l'indicatore dei
passi, l'honeypot) sono duplicate da `BandoForm.tsx`, e `LiceiIndice` e quasi
identico a `BandoIndice`. E deliberato: la pagina del bando era in lavorazione
mentre questo modulo nasceva, e condividerle allora avrebbe significato
toccarla. Vanno estratte quando quella si sara assestata, insieme a
`generateCodice(prefix)`, oggi in tre copie fra `registration.ts`, `bando.ts` e
`licei.ts`, e a `csvCell`, oggi in tre rotte di export.

## Variabili d'ambiente

Le stesse gia in uso: `NEXT_PUBLIC_SUPABASE_URL`,
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`,
`RESEND_API_KEY`, `NEXT_PUBLIC_SITE_URL`.

## Che cosa manca

Sul codice, niente di strutturale. Il percorso e completo da capo a fondo:
adesione, iscrizione, squadra, progetto, valutazione, podio, evento.

Quello che resta e operativo e non si puo anticipare da qui:

1. **Provare la catena con dati veri.** Il procedimento passo per passo,
   con i dati finti che passano le validazioni, la trappola delle finestre
   loggate, che cosa deve succedere a ogni passo e la pulizia dopo, sta in
   [`COLLAUDO.md`](./COLLAUDO.md). Serve mezz'ora e va fatto prima che ci
   siano dentro trecento ragazzi.
2. **Il calendario**, qui sotto.

## Il vincolo di calendario, che resta

Contando all'indietro dal 10 dicembre: la consegna chiude a meta novembre, la
valutazione ha bisogno di due settimane, quindi le squadre vanno formate entro
meta ottobre e le iscrizioni aperte a settembre, a scuole appena riaperte.
Sono circa dieci settimane di corso. O il percorso si comprime, o alcune fasi
si sovrappongono.

E' una decisione del consorzio, non del sito, ma condiziona quando i quattro
interruttori vanno messi su `aperte`, e vanno messi in quest'ordine:
`stato_iscrizioni`, `stato_squadre`, `stato_consegne`, `stato_valutazione`.

## Conferma automatica delle adesioni

`conferma_adesioni` in `licei_config`, modificabile dal pannello staff:
`automatica` (default) oppure `manuale`. In automatico un'adesione nuova
nasce `confermata`: il codice accetta subito le iscrizioni e il referente
riceve insieme l'email di adesione e quella di conferma. La verifica dello
staff si sposta dopo: un'adesione non autentica si mette su `ritirata`, e il
codice smette di accettare iscrizioni. La guida del docente mostra il passo
giusto per la modalità in uso. Le adesioni gia esistenti non cambiano stato.

## Uno spazio che sparisce nel testo JSX

Con il compilatore di Next, un testo JSX che segue un'espressione, inizia
con uno spazio, va a capo e contiene un'entita (`&apos;`, `&#8599;`) perde
lo spazio iniziale: `fino a {SQUADRA_MAX} componenti, ... l&apos;ha` su piu
righe diventava "fino a 6componenti". Sulla stessa riga, o senza entita, lo
spazio resta. Nel dubbio si scrive `{SQUADRA_MAX}{" "}componenti`. Il
3 novembre 2026 i punti cosi erano undici (avviso delle squadre, pagina del
bando, console dei docenti, pagine delle aree): ora nessuno.
