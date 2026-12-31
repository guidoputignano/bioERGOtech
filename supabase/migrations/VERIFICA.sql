-- =========================================================
-- VERIFICA: quali migrazioni sono davvero applicate a questo database
--
-- Le migrazioni di questo repository si eseguono a mano, una per una, e
-- niente tiene il conto di quali sono passate. Dopo qualche mese la domanda
-- "ho applicato tutto?" non ha piu una risposta che si possa ricordare, e
-- l'unico modo onesto di rispondere e chiederlo al database.
--
-- COME SI USA
--   1. Apra l'editor SQL di Supabase, sul progetto di produzione.
--   2. Incolli questo file per intero ed esegua.
--   3. Legga la colonna `esito`. Esce una tabella sola: in cima le voci
--      da sistemare, poi le migrazioni, poi gli altri controlli.
--
-- Non scrive niente e non modifica niente: sono solo letture del catalogo.
-- Si puo rieseguire quante volte si vuole.
--
-- COME SI LEGGE L'ESITO
--   OK          la migrazione risulta applicata
--   DA ESEGUIRE manca del tutto
--   PARZIALE    alcuni oggetti ci sono e altri no. Va guardata a mano: di
--               solito vuol dire che l'esecuzione si e interrotta a meta,
--               oppure che qualcuno ha cancellato qualcosa dopo.
--
-- Le migrazioni che portano solo dati, e non struttura, non si possono
-- verificare da qui: sono elencate in fondo con quello che si puo guardare
-- al loro posto.
-- =========================================================

with oggetti as (
  -- Ogni riga: una migrazione, un oggetto che quella migrazione crea, e il
  -- tipo di oggetto. `colonna` e valorizzata solo per le verifiche di colonna.
  select * from (values
    -- ── Fondamenta e portale ──────────────────────────────────────────
    ('20260308000000_create_profiles',            'tabella',  'profiles',                     null),
    ('20260308000000_create_profiles',            'funzione', 'handle_new_user',              null),
    ('20260324000001_add_membership_application', 'colonna',  'profiles',                     'application_status'),
    ('20260324000001_add_membership_application', 'colonna',  'profiles',                     'organisation_name'),
    ('20260324000001_add_membership_application', 'colonna',  'profiles',                     'what_you_bring'),
    ('20260607000000_create_member_benefits',     'tabella',  'member_benefits',              null),

    -- ── Outreach e MOU ────────────────────────────────────────────────
    ('20260711000000_add_mou_followup_system',    'tabella',  'mou_followups',                null),
    ('20260711000000_add_mou_followup_system',    'tabella',  'mou_followup_log',             null),
    ('20260711000000_add_mou_followup_system',    'funzione', 'handle_mou_funnel_stage_change', null),

    -- ── Navigator ─────────────────────────────────────────────────────
    ('20260714000000_navigator',                  'tabella',  'navigator_rules',              null),
    ('20260714000000_navigator',                  'tabella',  'navigator_sessions',           null),
    ('20260716000000_navigator_subregion',        'colonna',  'navigator_rules',              'sub_region'),

    -- ── Evento ────────────────────────────────────────────────────────
    ('20261001000000_create_event_registrations', 'tabella',  'event_registrations',          null),
    ('20261001000000_create_event_registrations', 'tabella',  'event_sessions',               null),
    ('20261001000000_create_event_registrations', 'tabella',  'event_registration_sessions',  null),
    ('20261001000000_create_event_registrations', 'funzione', 'event_register',               null),
    ('20261001000000_create_event_registrations', 'funzione', 'event_seats_remaining',        null),

    -- ── Bando startup ─────────────────────────────────────────────────
    ('20261202000000_create_bando_applications',  'tabella',  'bando_applications',           null),
    ('20261202000000_create_bando_applications',  'funzione', 'bando_stats',                  null),
    ('20261202000000_create_bando_applications',  'funzione', 'bando_touch_updated_at',       null),

    -- ── Protezione dei privilegi del profilo ──────────────────────────
    ('20261203000000_protect_profile_privileges', 'funzione', 'profiles_guard_privileged',    null),
    ('20261203000000_protect_profile_privileges', 'trigger',  'trg_profiles_guard_privileged', null),

    -- ── Consenso dell'account (prima di rilasciare il sito che lo usa) ─
    ('20270102000000_account_consensi',           'colonna',  'profiles',                     'consensi'),
    ('20270102000000_account_consensi',           'trigger',  'trg_profiles_guard_consensi',  null),
    ('20270102000000_account_consensi',           'trigger',  'on_auth_user_created_consenso', null),
    ('20270103000000_account_ultimo_uso',         'funzione', 'account_ultimo_uso',           null),

    -- ── Percorso licei ────────────────────────────────────────────────
    ('20261204000000_create_licei_adesioni',      'tabella',  'licei_adesioni',               null),
    ('20261204000000_create_licei_adesioni',      'tabella',  'licei_config',                 null),
    ('20261204000000_create_licei_adesioni',      'funzione', 'licei_stats',                  null),
    ('20261204000000_create_licei_adesioni',      'funzione', 'licei_touch_updated_at',       null),
    ('20261205000000_create_licei_iscrizioni',    'tabella',  'licei_iscrizioni',             null),
    ('20261205000000_create_licei_iscrizioni',    'funzione', 'licei_iscrizioni_per_istituto', null),
    ('20261206000000_create_licei_squadre',       'tabella',  'licei_squadre',                null),
    ('20261206000000_create_licei_squadre',       'tabella',  'licei_progetti',               null),
    ('20261206000000_create_licei_squadre',       'tabella',  'licei_commissari',             null),
    ('20261206000000_create_licei_squadre',       'tabella',  'licei_valutazioni',            null),
    ('20261206000000_create_licei_squadre',       'funzione', 'licei_classifica',             null),
    ('20261206000000_create_licei_squadre',       'funzione', 'licei_squadra_capienza',       null),
    ('20261206000000_create_licei_squadre',       'funzione', 'licei_squadre_stats',          null),
    ('20261208000000_licei_visibilita',           'funzione', 'licei_iscrizioni_stats',       null),
    ('20261208000000_licei_visibilita',           'funzione', 'licei_accessi_istituto',       null),
    ('20261209000000_licei_accesso_coerente',     'funzione', 'licei_accessi_tutti',          null),

    -- ── Percorso universitario, fase 1 ────────────────────────────────
    ('20261207000000_universita_candidature',     'tabella',  'universita_candidature',       null),
    ('20261207000000_universita_candidature',     'funzione', 'universita_touch_updated_at',  null),

    -- ── Percorso universitario, fase 2 ────────────────────────────────
    ('20261210000000_universita_percorso',        'tabella',  'universita_config',            null),
    ('20261210000000_universita_percorso',        'tabella',  'universita_squadre',           null),
    ('20261210000000_universita_percorso',        'tabella',  'universita_richieste_squadra', null),
    ('20261210000000_universita_percorso',        'tabella',  'universita_progetti',          null),
    ('20261210000000_universita_percorso',        'tabella',  'universita_commissari',        null),
    ('20261210000000_universita_percorso',        'tabella',  'universita_valutazioni',       null),
    ('20261210000000_universita_percorso',        'tabella',  'universita_mentor',            null),
    ('20261210000000_universita_percorso',        'tabella',  'universita_mentor_squadre',    null),
    ('20261210000000_universita_percorso',        'colonna',  'universita_candidature',       'stato'),
    ('20261210000000_universita_percorso',        'colonna',  'universita_candidature',       'squadra_id'),
    ('20261210000000_universita_percorso',        'colonna',  'universita_candidature',       'cerca_squadra'),
    ('20261210000000_universita_percorso',        'colonna',  'universita_candidature',       'consenso_board'),
    ('20261210000000_universita_percorso',        'funzione', 'universita_classifica',        null),
    ('20261210000000_universita_percorso',        'funzione', 'universita_stats',             null),
    ('20261210000000_universita_percorso',        'funzione', 'universita_e_confermato',      null),
    ('20261210000000_universita_percorso',        'funzione', 'universita_squadra_capienza',  null),
    ('20261210000000_universita_percorso',        'funzione', 'universita_config_touch',      null),

    -- ── Percorso universitario, correzioni RLS ────────────────────────
    ('20261211000000_universita_colonne',         'funzione', 'universita_squadra_di',        null),

    -- ── Ricorsione nelle policy di profiles ───────────────────────────
    ('20261213000000_profiles_ricorsione',        'funzione', 'e_admin',                      null),

    -- ── Mentor: contatto per gli studenti e linee guida ───────────────
    ('20261214000000_mentor_contatto',            'colonna',  'universita_mentor',            'contatto_studenti'),
    ('20261214000000_mentor_contatto',            'colonna',  'universita_mentor',            'linee_guida_accettate_at'),
    ('20261214000000_mentor_contatto',            'colonna',  'universita_mentor',            'linee_guida_testo'),

    -- ── Licei: docenti del progetto, istruzioni, riflessioni, ritiro ──
    -- La colonna di `lesson_submissions` su un database nuovo non puo
    -- esserci, perche la tabella stessa non c'e: li l'esito e PARZIALE ed e
    -- giusto cosi. In produzione la tabella c'e, e la colonna deve esserci.
    -- Per le tre policy `colonna` porta il nome della policy, e conta come
    -- presente solo se la policy esclude le adesioni ritirate.
    ('20261215000000_licei_docenti',              'tabella',  'licei_docenti',                null),
    ('20261215000000_licei_docenti',              'tabella',  'licei_accettazioni',           null),
    ('20261215000000_licei_docenti',              'trigger',  'trg_licei_docenti_touch',      null),
    ('20261215000000_licei_docenti',              'colonna',  'lesson_submissions',           'condivisa_referente_at'),
    ('20261215000000_licei_docenti',              'policy',   'licei_iscrizioni',             'Referents can view own school iscrizioni'),
    ('20261215000000_licei_docenti',              'policy',   'licei_squadre',                'Referents can view own school squadre'),
    ('20261215000000_licei_docenti',              'policy',   'licei_progetti',               'Referents can view own school progetti'),

    -- ── Talk con gli esperti ──────────────────────────────────────────
    -- `vincolo` e `policy_lettura` portano in `colonna` il nome del vincolo
    -- e della policy; `indice` porta il nome dell'indice in `oggetto`.
    ('20261216000000_talk_iscrizioni',            'tabella',  'talk_iscrizioni',              null),
    ('20261216000000_talk_iscrizioni',            'indice',   'talk_iscrizioni_slug_idx',     null),
    ('20261216000000_talk_iscrizioni',            'vincolo',  'talk_iscrizioni',              'talk_iscrizioni_una_per_persona'),
    ('20261216000000_talk_iscrizioni',            'policy_lettura', 'talk_iscrizioni',        'Users can view own talk iscrizioni'),
    ('20261216000000_talk_iscrizioni',            'policy_lettura', 'talk_iscrizioni',        'Admins can view all talk iscrizioni')
  ) as t(migrazione, tipo, oggetto, colonna)
),

esiti as (
  select
    o.migrazione,
    o.tipo,
    o.oggetto,
    o.colonna,
    case o.tipo
      when 'tabella' then exists (
        select 1 from information_schema.tables
        where table_schema = 'public' and table_name = o.oggetto
      )
      when 'colonna' then exists (
        select 1 from information_schema.columns
        where table_schema = 'public' and table_name = o.oggetto and column_name = o.colonna
      )
      when 'funzione' then exists (
        select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname = o.oggetto
      )
      when 'trigger' then exists (
        select 1 from pg_trigger where tgname = o.oggetto and not tgisinternal
      )
      -- Le policy dei referenti esistono da prima: qui conta la versione,
      -- cioe che escludano le adesioni ritirate (20261215000000).
      when 'policy' then exists (
        select 1 from pg_policies
        where schemaname = 'public' and tablename = o.oggetto and policyname = o.colonna
          and qual like '%ritirata%'
      )
      when 'indice' then exists (
        select 1 from pg_indexes where schemaname = 'public' and indexname = o.oggetto
      )
      -- `to_regclass` torna null se la tabella non c'e, e allora il vincolo
      -- risulta assente invece di far fallire la query.
      when 'vincolo' then exists (
        select 1 from pg_constraint c
        where c.conrelid = to_regclass('public.' || o.oggetto) and c.conname = o.colonna
      )
      when 'policy_lettura' then exists (
        select 1 from pg_policies
        where schemaname = 'public' and tablename = o.oggetto and policyname = o.colonna
          and cmd = 'SELECT'
      )
      else false
    end as presente
  from oggetti o
)

,

-- Una riga per migrazione: quanti oggetti attesi, quanti trovati, che cosa manca.
migrazioni as (
select
  migrazione,
  count(*)                                  as oggetti_attesi,
  count(*) filter (where presente)          as oggetti_trovati,
  case
    when count(*) filter (where presente) = count(*) then 'OK'
    when count(*) filter (where presente) = 0        then 'DA ESEGUIRE'
    else 'PARZIALE'
  end                                       as esito,
  coalesce(
    string_agg(
      tipo || ' ' || oggetto || coalesce('.' || colonna, ''),
      ', ' order by oggetto
    ) filter (where not presente),
    ''
  )                                         as cosa_manca
from esiti
group by migrazione
),


-- =========================================================
-- SECONDA VERIFICA: i privilegi di colonna del percorso universitario
--
-- Questo blocco NON nomina nessuna tabella in una FROM, di proposito.
-- PostgreSQL risolve le relazioni quando analizza la query, non quando la
-- esegue: una `from public.universita_config` dentro un CASE che non
-- scattera mai fa comunque fallire l'intera esecuzione se quella tabella
-- non c'e. E siccome questo file serve proprio a scoprire che una tabella
-- non c'e, la prima versione moriva nell'unico caso per cui era stata
-- scritta. Qui si usano solo funzioni che prendono il nome come TESTO,
-- protette da `to_regclass`, che torna null invece di sollevare.
-- =========================================================

-- Una riga per controllo: il nome e l'esito.
controlli (controllo, esito) as (

select 'mentor: il telefono e protetto da anon' as controllo,
       case
         when to_regclass('public.universita_mentor') is null
           then 'DA ESEGUIRE: manca universita_mentor (migrazione 20261210000000)'
         when has_column_privilege('anon', 'public.universita_mentor', 'telefono', 'SELECT')
           then 'NO: anon legge ancora il telefono, esegua 20261211000000'
         else 'OK'
       end as esito

union all

select 'bacheca: l''email e protetta dagli altri partecipanti',
       case
         when to_regclass('public.universita_candidature') is null
           then 'DA ESEGUIRE: manca universita_candidature (migrazione 20261207000000)'
         when has_column_privilege('authenticated', 'public.universita_candidature', 'email', 'SELECT')
           then 'NO: un utente autenticato legge ancora l''email, esegua 20261211000000'
         else 'OK'
       end

union all

select 'squadre: il codice e protetto',
       case
         when to_regclass('public.universita_squadre') is null
           then 'DA ESEGUIRE: manca universita_squadre (migrazione 20261210000000)'
         when has_column_privilege('authenticated', 'public.universita_squadre', 'codice', 'SELECT')
           then 'NO: un utente autenticato legge ancora il codice, esegua 20261211000000'
         else 'OK'
       end

union all

-- Il contatto professionale dei mentor lo vedono solo i partecipanti del
-- percorso, e lo ricevono dalla rotta /api/eventi/mentor, che legge con la
-- service role. Nessuno dei due ruoli del browser deve poterlo leggere: non
-- anon, e nemmeno authenticated, perche un account del sito non e per
-- questo un partecipante. `has_column_privilege` tiene conto anche del
-- privilegio di tabella, che e il caso da scoprire: se qualcuno ha ridato a
-- mano il SELECT sull'intera tabella, qui esce NO.
select 'mentor: il contatto per gli studenti e protetto da anon e authenticated',
       case
         when to_regclass('public.universita_mentor') is null
           then 'DA ESEGUIRE: manca universita_mentor (migrazione 20261210000000)'
         when not exists (
           select 1 from information_schema.columns
           where table_schema = 'public' and table_name = 'universita_mentor'
             and column_name = 'contatto_studenti'
         )
           then 'DA ESEGUIRE: manca la colonna, esegua 20261214000000'
         when has_column_privilege('anon', 'public.universita_mentor', 'contatto_studenti', 'SELECT')
           or has_column_privilege('authenticated', 'public.universita_mentor', 'contatto_studenti', 'SELECT')
           then 'NO: il contatto e leggibile dal browser. Controlli che il SELECT di tabella sia revocato (20261211000000) ed esegua 20261214000000'
         else 'OK'
       end

union all

-- Attenzione al ruolo PUBLIC. Le migrazioni fino alla 20261211000000
-- scrivevano `revoke all ... from anon, authenticated`, che non toglie
-- niente: il permesso i due ruoli lo ereditano da PUBLIC, e finche PUBLIC
-- ce l'ha continuano ad averlo. Per questo si interroga il ruolo, non
-- l'ACL: `has_function_privilege` tiene conto anche di cio che si eredita.
select 'classifica NON eseguibile da authenticated',
       case
         when to_regprocedure('public.universita_classifica()') is null
           then 'DA ESEGUIRE: manca la funzione'
         when has_function_privilege('authenticated', 'public.universita_classifica()', 'EXECUTE')
           then 'NO: eseguibile da chiunque sia loggato, esegua 20261212000000'
         else 'OK'
       end

union all

select 'statistiche licei NON eseguibili da anon',
       case
         when to_regprocedure('public.licei_stats()') is null
           then 'DA ESEGUIRE: manca la funzione'
         when has_function_privilege('anon', 'public.licei_stats()', 'EXECUTE')
           then 'NO: un visitatore non autenticato legge i numeri del bando, esegua 20261212000000'
         else 'OK'
       end

union all

select 'accessi licei NON eseguibili da anon',
       case
         when to_regprocedure('public.licei_accessi_tutti()') is null
           then 'DA ESEGUIRE: manca la funzione'
         when has_function_privilege('anon', 'public.licei_accessi_tutti()', 'EXECUTE')
           then 'NO: esegua 20261212000000'
         else 'OK'
       end

union all

-- Il rovescio della medaglia: la revoca non deve aver colpito la chiave
-- che usano davvero le rotte admin. Se qui esce NO, il pannello staff
-- smette di funzionare.
select 'le rotte admin (service_role) eseguono ancora la classifica',
       case
         when to_regprocedure('public.universita_classifica()') is null
           then 'DA ESEGUIRE: manca la funzione'
         when has_function_privilege('service_role', 'public.universita_classifica()', 'EXECUTE')
           then 'OK'
         else 'NO: revoca troppo larga, il pannello staff non funzionera'
       end

union all

select 'profiles: ricorsione nelle policy risolta',
       case
         when to_regprocedure('public.e_admin()') is null
           then 'DA ESEGUIRE: manca e_admin, esegua 20261213000000'
         when not has_function_privilege('authenticated', 'public.e_admin()', 'EXECUTE')
           then 'NO: e_admin non e eseguibile, le policy falliranno'
         else 'OK'
       end

union all

-- Questa invece NON va revocata: la usano le policy RLS, che girano con i
-- privilegi di chi interroga. Revocarla romperebbe la bacheca.
select 'universita_e_confermato ESEGUIBILE da authenticated',
       case
         when to_regprocedure('public.universita_e_confermato(uuid)') is null
           then 'DA ESEGUIRE: manca la funzione'
         when has_function_privilege('authenticated', 'public.universita_e_confermato(uuid)', 'EXECUTE')
           then 'OK'
         else 'NO: e stata revocata per errore, la bacheca non funzionera'
       end

union all

-- I docenti del progetto: le righe le scrive solo il server. Dal browser
-- nessuno le scrive, e anon non le legge nemmeno.
select 'licei docenti: nessuna scrittura dal browser, nessuna lettura da anon',
       case
         when to_regclass('public.licei_docenti') is null
           then 'DA ESEGUIRE: manca licei_docenti (migrazione 20261215000000)'
         when has_table_privilege('anon', 'public.licei_docenti', 'SELECT')
           or has_table_privilege('authenticated', 'public.licei_docenti', 'INSERT,UPDATE,DELETE')
           then 'NO: privilegi troppo larghi, esegua 20261215000000'
         else 'OK'
       end

union all

select 'licei accettazioni: nessuna scrittura dal browser, nessuna lettura da anon',
       case
         when to_regclass('public.licei_accettazioni') is null
           then 'DA ESEGUIRE: manca licei_accettazioni (migrazione 20261215000000)'
         when has_table_privilege('anon', 'public.licei_accettazioni', 'SELECT')
           or has_table_privilege('authenticated', 'public.licei_accettazioni', 'INSERT,UPDATE,DELETE')
           then 'NO: privilegi troppo larghi, esegua 20261215000000'
         else 'OK'
       end

union all

-- Le riflessioni delle lezioni non si leggono con la chiave anonima del
-- sito. Tutte le rotte usano la service role, che RLS non la vede.
select 'lesson_submissions: RLS attiva',
       case
         when to_regclass('public.lesson_submissions') is null
           then 'ASSENTE: la tabella non esiste in questo database'
         when (select c.relrowsecurity from pg_class c
               where c.oid = to_regclass('public.lesson_submissions'))
           then 'OK'
         else 'NO: le riflessioni sono leggibili con la chiave anonima, esegua 20261215000000'
       end

union all

-- Le iscrizioni ai talk: le scrive solo il server, dopo aver controllato
-- chi puo iscriversi. Dal browser nessuno le scrive, e anon non le legge.
select 'talk iscrizioni: nessuna scrittura dal browser, nessuna lettura da anon',
       case
         when to_regclass('public.talk_iscrizioni') is null
           then 'DA ESEGUIRE: manca talk_iscrizioni (migrazione 20261216000000)'
         when has_table_privilege('anon', 'public.talk_iscrizioni', 'SELECT')
           or has_table_privilege('authenticated', 'public.talk_iscrizioni', 'INSERT,UPDATE,DELETE')
           then 'NO: privilegi troppo larghi, esegua 20261216000000'
         else 'OK'
       end

union all

select 'talk iscrizioni: RLS attiva',
       case
         when to_regclass('public.talk_iscrizioni') is null
           then 'DA ESEGUIRE: manca talk_iscrizioni (migrazione 20261216000000)'
         when (select c.relrowsecurity from pg_class c
               where c.oid = to_regclass('public.talk_iscrizioni'))
           then 'OK'
         else 'NO: RLS spenta, ogni utente autenticato leggerebbe tutte le iscrizioni. Esegua 20261216000000'
       end

union all

-- Lo smistamento dei progetti alla Commissione (migrazione 20261231100000):
-- senza, il modulo non chiede i temi e il cron del 26 novembre non smista.
select 'licei smistamento: temi, riserva e assegnazioni',
       case
         when to_regclass('public.licei_assegnazioni') is null
           then 'DA ESEGUIRE: 20261231100000_licei_smistamento, il cron del 26 novembre non smista senza'
         when not exists (select 1 from information_schema.columns
                          where table_schema = 'public' and table_name = 'licei_progetti' and column_name = 'temi')
           or not exists (select 1 from information_schema.columns
                          where table_schema = 'public' and table_name = 'licei_commissari' and column_name = 'riserva')
           then 'PARZIALE: rieseguire 20261231100000_licei_smistamento per intero'
         when not (select c.relrowsecurity from pg_class c where c.oid = to_regclass('public.licei_assegnazioni'))
           or has_table_privilege('anon', 'public.licei_assegnazioni', 'SELECT')
           or has_table_privilege('authenticated', 'public.licei_assegnazioni', 'INSERT,UPDATE,DELETE')
           then 'NO: RLS o privilegi di licei_assegnazioni troppo larghi, rieseguire 20261231100000'
         else 'OK'
       end

union all

-- Il questionario di fine percorso (migrazione 20261231500000): senza, il
-- passo del 30 novembre non parte e riprova ogni mattina. Le risposte sono
-- anonime e solo le rotte del sito (service_role) le leggono.
select 'licei questionario: inviti, risposte e funzione',
       case
         when to_regclass('public.licei_questionario_inviti') is null
           or to_regclass('public.licei_questionario_risposte') is null
           or to_regprocedure('public.licei_questionario_rispondi(uuid, jsonb, integer)') is null
           then 'DA ESEGUIRE: 20261231500000_licei_questionario, il questionario del 30 novembre non parte senza'
         when not (select c.relrowsecurity from pg_class c where c.oid = to_regclass('public.licei_questionario_inviti'))
           or not (select c.relrowsecurity from pg_class c where c.oid = to_regclass('public.licei_questionario_risposte'))
           or has_table_privilege('anon', 'public.licei_questionario_inviti', 'SELECT,INSERT,UPDATE,DELETE')
           or has_table_privilege('anon', 'public.licei_questionario_risposte', 'SELECT,INSERT,UPDATE,DELETE')
           or has_table_privilege('authenticated', 'public.licei_questionario_inviti', 'SELECT,INSERT,UPDATE,DELETE')
           or has_table_privilege('authenticated', 'public.licei_questionario_risposte', 'SELECT,INSERT,UPDATE,DELETE')
           or has_function_privilege('anon', 'public.licei_questionario_rispondi(uuid, jsonb, integer)', 'EXECUTE')
           or has_function_privilege('authenticated', 'public.licei_questionario_rispondi(uuid, jsonb, integer)', 'EXECUTE')
           then 'NO: RLS o privilegi del questionario troppo larghi, rieseguire 20261231500000'
         when not has_table_privilege('service_role', 'public.licei_questionario_inviti', 'SELECT,INSERT,UPDATE,DELETE')
           or not has_table_privilege('service_role', 'public.licei_questionario_risposte', 'SELECT,DELETE')
           or not has_function_privilege('service_role', 'public.licei_questionario_rispondi(uuid, jsonb, integer)', 'EXECUTE')
           then 'NO: service_role non scrive, il questionario non funzionera'
         else 'OK'
       end

union all

-- Il salvataggio del questionario (migrazione 20261231600000): senza, ogni
-- risposta fallisce sulle richieste dall'API, perche pg-safeupdate blocca il
-- DELETE senza WHERE della prima versione.
select 'licei questionario: salvataggio corretto',
       case
         when to_regprocedure('public.licei_questionario_rispondi(uuid, jsonb, integer)') is null
           then 'DA ESEGUIRE: prima 20261231500000_licei_questionario'
         when position('where true' in (select p.prosrc from pg_proc p
                 where p.oid = to_regprocedure('public.licei_questionario_rispondi(uuid, jsonb, integer)'))) = 0
           then 'DA ESEGUIRE: 20261231600000_licei_questionario_salvataggio, le risposte non si salvano'
         when not exists (select 1 from public.licei_config where chiave = 'questionario_salvataggio_corretto')
           then 'PARZIALE: manca la chiave questionario_salvataggio_corretto, rieseguire 20261231600000'
         else 'OK'
       end

union all

-- Le candidature come volontario (migrazione 20261231700000): senza, il
-- modulo di /volontari risponde 503. Solo il server (service_role) legge.
select 'volontari: candidature',
       case
         when to_regclass('public.volontari_candidature') is null
           then 'DA ESEGUIRE: 20261231700000_volontari_candidature, il modulo di /volontari non salva'
         when not (select c.relrowsecurity from pg_class c where c.oid = to_regclass('public.volontari_candidature'))
           or has_table_privilege('anon', 'public.volontari_candidature', 'SELECT,INSERT,UPDATE,DELETE')
           or has_table_privilege('authenticated', 'public.volontari_candidature', 'SELECT,INSERT,UPDATE,DELETE')
           then 'NO: RLS o privilegi delle candidature troppo larghi, rieseguire 20261231700000'
         when not has_table_privilege('service_role', 'public.volontari_candidature', 'SELECT,INSERT,UPDATE')
           then 'NO: service_role non scrive, il modulo non funzionera'
         else 'OK'
       end

union all

-- La consegna tardiva (migrazione 20261231800000): senza, la chiave con le
-- scuole indicate e leggibile da chiunque e i giudici leggono dal database
-- anche i progetti fuori concorso. Va eseguita prima di scrivere la chiave.
select 'licei consegna tardiva: chiave e progetti riservati',
       case
         when not exists (select 1 from pg_policies
                          where schemaname = 'public' and tablename = 'licei_config'
                            and policyname = 'Licei config is public'
                            and qual like '%consegna_tardiva_adesioni%')
           or not exists (select 1 from pg_policies
                          where schemaname = 'public' and tablename = 'licei_progetti'
                            and policyname = 'Commissari can view consegnati'
                            and qual like '%consegnato_at%')
           then 'DA ESEGUIRE: 20261231800000_licei_consegna_tardiva_riservata, prima di attivare la consegna tardiva'
         else 'OK'
       end

union all

-- L'edizione delle adesioni (migrazione 20270101000000): senza la colonna il
-- sito nuovo non legge adesioni e iscrizioni; con la chiave vecchia una scuola
-- del 2026 non puo aderire di nuovo.
select 'licei adesioni: una per scuola e per edizione',
       case
         when to_regclass('public.licei_adesioni') is null
           then 'DA ESEGUIRE: manca licei_adesioni (migrazione 20261204000000)'
         when not exists (select 1 from information_schema.columns
                          where table_schema = 'public' and table_name = 'licei_adesioni'
                            and column_name = 'edizione')
           then 'DA ESEGUIRE: 20270101000000_licei_edizione, prima di rilasciare il sito che la usa'
         when not exists (select 1 from pg_constraint
                          where conrelid = to_regclass('public.licei_adesioni')
                            and conname = 'licei_adesioni_meccanografico_edizione_unique')
           or exists (select 1 from pg_constraint
                      where conrelid = to_regclass('public.licei_adesioni')
                        and conname = 'licei_adesioni_meccanografico_unique')
           then 'PARZIALE: chiave unica da sistemare, rieseguire 20270101000000_licei_edizione'
         else 'OK'
       end

union all

-- Il sondaggio "Che cosa vorresti da noi?" (migrazione 20261231900000):
-- senza, il passo del sondaggio non parte e lo dice. Le risposte portano
-- il nome dello studente: solo le rotte del sito (service_role) le leggono.
select 'licei sondaggio: inviti e risposte con nome',
       case
         when to_regclass('public.licei_sondaggio') is null
           then 'DA ESEGUIRE: 20261231900000_licei_sondaggio, il sondaggio non parte senza'
         when not (select c.relrowsecurity from pg_class c where c.oid = to_regclass('public.licei_sondaggio'))
           or has_table_privilege('anon', 'public.licei_sondaggio', 'SELECT,INSERT,UPDATE,DELETE')
           or has_table_privilege('authenticated', 'public.licei_sondaggio', 'SELECT,INSERT,UPDATE,DELETE')
           then 'NO: RLS o privilegi del sondaggio troppo larghi, rieseguire 20261231900000'
         when not has_table_privilege('service_role', 'public.licei_sondaggio', 'SELECT,INSERT,UPDATE')
           then 'NO: service_role non scrive, il sondaggio non funzionera'
         else 'OK'
       end

union all

-- I talk aperti a tutti iscrivono chi non segue il percorso come `ospite`
-- (migrazione 20261231000000): senza, la loro iscrizione risponde 503.
select 'talk iscrizioni: il ruolo ospite e ammesso',
       case
         when to_regclass('public.talk_iscrizioni') is null
           then 'DA ESEGUIRE: manca talk_iscrizioni (migrazione 20261216000000)'
         when exists (select 1 from pg_constraint
                      where conrelid = to_regclass('public.talk_iscrizioni')
                        and conname = 'talk_iscrizioni_ruolo_check'
                        and pg_get_constraintdef(oid) like '%ospite%')
           then 'OK'
         else 'DA ESEGUIRE: 20261231000000_talk_ospiti, senza chi non segue il percorso non si iscrive ai talk aperti a tutti'
       end

union all

-- Il rovescio: la revoca non deve aver tolto la scrittura alle rotte, che
-- usano la service role. Se qui esce NO, nessuno riesce a iscriversi.
select 'talk iscrizioni: le rotte (service_role) scrivono',
       case
         when to_regclass('public.talk_iscrizioni') is null
           then 'DA ESEGUIRE: manca talk_iscrizioni (migrazione 20261216000000)'
         when has_table_privilege('service_role', 'public.talk_iscrizioni', 'SELECT,INSERT,DELETE')
           then 'OK'
         else 'NO: service_role non scrive, le iscrizioni ai talk non funzioneranno'
       end

union all

-- Le squadre dei licei vanno da 1 a 6 (migrazione 20261221000000): il
-- trigger deve fermarsi a 6, altrimenti il sesto componente si rifiuta.
select 'squadre licei: fino a 6 componenti',
       case
         when to_regprocedure('public.licei_squadra_capienza()') is null
           then 'DA ESEGUIRE: manca licei_squadra_capienza (migrazione 20261206000000)'
         when pg_get_functiondef('public.licei_squadra_capienza()'::regprocedure) like '%v_membri >= 6%'
           then 'OK'
         else 'DA ESEGUIRE: la squadra si ferma ancora a 5, esegua 20261221000000'
       end

union all


-- Le immagini dei post nelle notizie agli studenti (migrazione
-- 20261222000000): un bucket pubblico, solo JPEG, al piu 1 MB.
select 'notizie licei: bucket delle immagini',
       case
         when not exists (select 1 from storage.buckets where id = 'licei-notizie')
           then 'DA ESEGUIRE: manca il bucket licei-notizie, esegua 20261222000000'
         when exists (
           select 1 from storage.buckets
           where id = 'licei-notizie' and public and allowed_mime_types = array['image/jpeg']
         )
           then 'OK'
         else 'DA RIVEDERE: il bucket licei-notizie esiste ma non e pubblico o accetta altri formati'
       end
)

-- =========================================================
-- IL RISULTATO: una sola tabella
--
-- L'editor di Supabase, quando si esegue un file con piu query, mostra
-- solo il risultato dell'ultima. Per questo le verifiche sopra sono una
-- query sola: in cima le voci da sistemare (tutto quello che non e OK),
-- poi le migrazioni, poi i controlli.
-- =========================================================

select
  tipo,
  voce,
  esito,
  oggetti_attesi,
  oggetti_trovati,
  cosa_manca
from (
  select 'migrazione' as tipo, migrazione as voce, esito, oggetti_attesi, oggetti_trovati, cosa_manca
  from migrazioni
  union all
  select 'controllo', controllo, esito, null::bigint, null::bigint, ''
  from controlli
) verifica
order by (esito not like 'OK%') desc, tipo desc, voce;


-- =========================================================
-- TERZA VERIFICA: il contenuto
--
-- Da eseguire SOLO quando la prima verifica dice OK sulle migrazioni
-- 20261207000000 e 20261210000000. Prima di allora queste tabelle non
-- esistono e la query fallisce: e la ragione per cui sta in un blocco a
-- parte e non insieme al resto.
--
-- Si selezioni da qui in giu e si prema Run.
-- =========================================================

-- select 'chiavi di configurazione' as controllo,
--        count(*)::text || ' su 7 attese' as esito
-- from public.universita_config
-- union all
-- select 'stato delle fasi',
--        'squadre=' || coalesce(max(valore) filter (where chiave = 'stato_squadre'), '?')
--        || ' bacheca=' || coalesce(max(valore) filter (where chiave = 'stato_board'), '?')
--        || ' consegne=' || coalesce(max(valore) filter (where chiave = 'stato_consegne'), '?')
--        || ' valutazione=' || coalesce(max(valore) filter (where chiave = 'stato_valutazione'), '?')
--        || ' conferma_automatica=' || coalesce(max(valore) filter (where chiave = 'conferma_automatica'), '?')
-- from public.universita_config
-- union all
-- select 'candidature raccolte',
--        count(*)::text || ' in tutto, di cui '
--        || count(*) filter (where user_id is not null)::text || ' con account'
-- from public.universita_candidature;


-- =========================================================
-- L'ORDINE DELLE MIGRAZIONI DA ESEGUIRE
--
-- Sono otto e vanno eseguite in questo ordine, perche ognuna si
-- appoggia alla precedente:
--
--   1. 20261207000000_create_universita_candidature.sql
--      Crea la tabella delle candidature e la funzione
--      `universita_touch_updated_at()`.
--
--   2. 20261210000000_universita_percorso.sql
--      USA quella funzione per i trigger delle nuove tabelle, e AGGIUNGE
--      colonne a `universita_candidature`. Senza la prima fallisce con
--      "function public.universita_touch_updated_at() does not exist".
--
--   3. 20261211000000_universita_colonne_e_ricorsione.sql
--      Corregge le policy e toglie il select di colonna su email,
--      telefono e codice.
--
--   4. 20261212000000_revoca_execute_public.sql
--      Rende efficaci le revoche sulle funzioni dello staff. Non riguarda
--      solo il percorso universitario: vale anche per il bando, per gli
--      eventi e per i licei, che avevano tutti la stessa revoca inefficace.
--
--   5. 20261213000000_profiles_ricorsione.sql
--      Toglie la ricorsione dalle policy di `profiles`, che bloccava ogni
--      lettura con RLS su dodici tabelle.
--
--   6. 20261214000000_mentor_contatto_linee_guida.sql
--      Aggiunge a `universita_mentor` il contatto per gli studenti e
--      l'accettazione delle linee guida. Va DOPO la 3: si appoggia alla
--      revoca del SELECT di tabella che quella fa, e senza il contatto
--      sarebbe leggibile da chiunque.
--
--   7. 20261215000000_licei_docenti_accettazioni_riflessioni.sql
--      Docenti del progetto, accettazione delle istruzioni, colonna
--      `condivisa_referente_at` sulle riflessioni e policy dei referenti
--      che escludono le adesioni ritirate. Va DOPO la 5: le policy nuove
--      usano `public.e_admin()`, e senza si ferma subito con un messaggio.
--      Il sito regge anche prima che sia eseguita: le funzioni nuove
--      risultano "in attivazione".
--
--   8. 20261216000000_talk_iscrizioni.sql
--      Le iscrizioni ai "Talk con gli esperti". Va DOPO la 5, per
--      `public.e_admin()`, e ha bisogno di `licei_adesioni` (20261204000000):
--      senza, si ferma subito con un messaggio. Il sito regge anche prima:
--      la pagina del talk dice "Le iscrizioni aprono a breve.".
--
-- La 4 e la 5 si possono eseguire anche su un database dove le prime
-- non sono state applicate: saltano da sole cio che non trovano.
--
-- =========================================================

-- =========================================================
-- QUELLO CHE DA QUI NON SI VEDE
--
-- Tre migrazioni portano dati e non struttura, quindi non compaiono
-- nell'elenco sopra. Al loro posto si guarda il contenuto:
--
--   20260714000001_navigator_seed
--     Storica e SUPERSEDUTA: non va eseguita. La sostituisce per intero
--     20260717000000_navigator_consolidated_authoritative.
--
--   20260717000000_navigator_consolidated_authoritative
--     select count(*) from public.navigator_rules;
--
--   20260711000001_backfill_mou_followups
--     select count(*) from public.mou_followups;
--
--   20261101000000_update_event_sessions
--   20261201000000_update_event_sessions_palamazzola
--     select id, titolo from public.event_sessions order by id;
--
-- Una nota sul trigger dei privilegi del profilo: il file 20261203000000
-- contiene anche una revoca di colonna che NON ha effetto, ed e previsto.
-- Il README della cartella lo spiega. Quello che conta e il trigger, che
-- la prima verifica controlla.
-- =========================================================
