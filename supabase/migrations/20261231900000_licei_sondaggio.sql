-- =========================================================
-- Percorso licei: il sondaggio "Che cosa vorresti da noi?"
--
-- Dal 5 dicembre il calendario automatico manda a ogni studente confermato
-- un link personale a un sondaggio breve e facoltativo: che cosa vorrebbe
-- dalla Fondazione dopo il percorso e che cosa vorrebbe ricevere se
-- vincesse un premio. Il 9 dicembre un promemoria a chi non ha risposto.
-- Si risponde fino a mercoledi 9 dicembre 2026 alle 20 (ora di Roma).
--
-- Le risposte NON sono anonime, a differenza del questionario di fine
-- percorso (20261231500000, che resta com'e): sono legate all'iscrizione.
-- Il pannello staff mostra solo i totali finche in licei_config la chiave
-- sondaggio_nomi_visibili non vale 'true'; lo impone la rotta dello staff.
--
-- CHE COSA AGGIUNGE (in una transazione: o tutto, o niente)
--   1. licei_sondaggio: una riga per studente invitato. L'id e casuale e il
--      sito lo firma nel link: nessun token nel database. Finche lo
--      studente non risponde, la riga ha solo l'iscrizione e la data
--      dell'invito. Quando risponde, una volta sola, la riga prende le
--      risposte e una fotografia di nome, email, istituto, classe e squadra,
--      cosi le risposte restano leggibili anche dopo la cancellazione dei
--      dati del percorso (la chiave esterna e "on delete set null"). Le
--      conserviamo fino al 30 giugno 2027, come dice l'informativa della
--      pagina; dopo si tengono solo i totali (da fare a mano, query in fondo).
--
-- Solo le rotte del sito, con la service role: RLS attiva, nessuna policy
-- per anon e authenticated. Non tocca tabelle esistenti e non scrive dati.
--
-- COME SI USA
--   Editor SQL di Supabase, progetto di produzione: incollare il file intero
--   ed eseguire. Si puo rieseguire: ogni passo controlla quello che c'e gia.
--   Il codice funziona anche prima: senza la tabella il passo "sondaggio"
--   del calendario non parte e lo dice, la pagina risponde "Non riusciamo
--   ad aprire il sondaggio" (la rotta di invio "non ancora disponibile") e
--   il pannello indica la migrazione mancante.
--
-- Dipende da 20261204000000 (licei_config) e 20261205000000 (licei_iscrizioni).
-- =========================================================

do $$
begin
  if to_regclass('public.licei_iscrizioni') is null or to_regclass('public.licei_config') is null then
    raise exception 'Mancano licei_iscrizioni o licei_config: esegua prima 20261204000000 e 20261205000000.';
  end if;
end $$;

begin;

-- ── 1. Inviti e risposte ───────────────────────────────────────────────
create table if not exists public.licei_sondaggio (
  id             uuid        primary key default gen_random_uuid(),
  -- Lo studente invitato. Con la cancellazione dei dati del percorso
  -- diventa nullo: la risposta resta con la sua fotografia.
  iscrizione_id  uuid        references public.licei_iscrizioni (id) on delete set null,
  -- Quando e partito l'invito: uguale per tutti quelli dello stesso giro.
  created_at     timestamptz not null default now(),

  -- La risposta: tutto nullo finche lo studente non risponde.
  risposte       jsonb,
  -- Le domande stanno nel codice (app/eventi/vivere-piu-a-lungo/licei/
  -- sondaggio/regole.ts): una versione nuova se cambiano.
  versione       smallint,
  risposto_at    timestamptz,
  -- La squadra aveva un progetto consegnato quando ha risposto.
  con_progetto   boolean,

  -- La fotografia, scritta con la risposta.
  nome           text,
  cognome        text,
  email          text,
  istituto       text,
  classe         text,
  squadra_id     uuid,
  squadra        text,

  constraint licei_sondaggio_iscrizione_key unique (iscrizione_id),
  constraint licei_sondaggio_risposte_oggetto check (risposte is null or jsonb_typeof(risposte) = 'object'),
  constraint licei_sondaggio_risposta_coerente check ((risposte is null) = (risposto_at is null))
);

create index if not exists licei_sondaggio_risposto_idx on public.licei_sondaggio (risposto_at);

-- ── 2. Row Level Security e privilegi ──────────────────────────────────
alter table public.licei_sondaggio enable row level security;

revoke all on table public.licei_sondaggio from public, anon, authenticated;
grant all on table public.licei_sondaggio to service_role;

commit;

-- ── Controllo (solo lettura) ───────────────────────────────────────────
-- Atteso: inviti 0 e risposte 0 finche il sondaggio non parte; rls true;
-- tutte le colonne "anon_..." e "auth_..." a false; service_scrive true.
select
  (select count(*) from public.licei_sondaggio)                                as inviti,
  (select count(*) from public.licei_sondaggio where risposto_at is not null)  as risposte,
  (select relrowsecurity from pg_class where oid = to_regclass('public.licei_sondaggio')) as rls,
  has_table_privilege('anon', 'public.licei_sondaggio', 'SELECT,INSERT,UPDATE,DELETE')          as anon_accede,
  has_table_privilege('authenticated', 'public.licei_sondaggio', 'SELECT,INSERT,UPDATE,DELETE') as auth_accede,
  has_table_privilege('service_role', 'public.licei_sondaggio', 'SELECT,INSERT,UPDATE')         as service_scrive;

-- ── Dopo il 30 giugno 2027 (NON eseguire ora) ──────────────────────────
-- Prima si salvano i totali dal pannello (scheda «Sondaggio»), poi si
-- cancellano le righe, a mano:
--   delete from public.licei_sondaggio where true;
