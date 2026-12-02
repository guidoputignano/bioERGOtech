-- Le candidature come volontario della Fondazione (pagina /volontari).
--
-- Il 10 dicembre 2026 il Presidente annuncia dal palco di "Vivere piu a
-- lungo" che la Fondazione cerca fino a 8 volontari. Il modulo e per i
-- maggiorenni: si registra la dichiarazione, non la data di nascita.
--
-- Chi legge: solo il server con la chiave di servizio (il modulo scrive, lo
-- staff legge dalle rotte protette da requireAdmin). Nessun account per chi
-- si candida, nessuna lettura pubblica.
--
-- Una tabella nuova di proposito: "applications" e per le adesioni delle
-- organizzazioni (e da accesso all'area riservata), "universita_mentor"
-- alimenta la pagina pubblica dei mentor.
--
-- Si esegue tutto il file nell'editor SQL di Supabase. Si puo rieseguire.

begin;

create table if not exists public.volontari_candidature (
  id                   uuid        primary key default gen_random_uuid(),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),

  nome                 text        not null check (char_length(nome) between 2 and 60),
  cognome              text        not null check (char_length(cognome) between 2 and 60),
  email                text        not null check (char_length(email) between 5 and 200),
  telefono             text        check (telefono is null or char_length(telefono) <= 20),
  profilo              text        not null
    check (profilo in ('studente_superiori', 'universitario', 'docente', 'professionista', 'altro')),
  organizzazione       text        check (organizzazione is null or char_length(organizzazione) <= 160),
  aree                 text[]      not null default '{}'
    check (cardinality(aree) between 1 and 6),
  tempo                text        not null check (tempo in ('fino_2', 'da_3_a_5', 'oltre_5')),
  motivazione          text        not null check (char_length(motivazione) between 20 and 800),

  -- La dichiarazione di maggiore eta e il consenso, con i testi esatti accettati.
  maggiorenne          boolean     not null check (maggiorenne),
  consenso_privacy     boolean     not null check (consenso_privacy),
  consenso_privacy_ts  timestamptz not null default now(),
  dichiarazioni_testo  jsonb       not null,

  -- Da dove arriva: il QR della slide, l'email dell'attestato, un'email, il sito.
  origine              text        not null default 'sito' check (origine in ('qr', 'attestato', 'email', 'sito')),

  -- Il lavoro dello staff.
  stato                text        not null default 'ricevuta'
    check (stato in ('ricevuta', 'contattata', 'selezionata', 'non_selezionata')),
  note_staff           text
);

create unique index if not exists volontari_candidature_email_key
  on public.volontari_candidature (lower(email));

create or replace function public.volontari_candidature_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists volontari_candidature_updated_at on public.volontari_candidature;
create trigger volontari_candidature_updated_at
  before update on public.volontari_candidature
  for each row execute function public.volontari_candidature_updated_at();

-- Chiusa a tutti tranne la chiave di servizio: lo staff legge dalle rotte
-- protette da requireAdmin, che usano quella chiave.
alter table public.volontari_candidature enable row level security;
revoke all on table public.volontari_candidature from public, anon, authenticated;
grant all on table public.volontari_candidature to service_role;

revoke all on function public.volontari_candidature_updated_at() from public, anon, authenticated;

commit;

-- ── Controllo (solo lettura) ───────────────────────────────────────────
-- Atteso: tabella true, rls true, anon_legge false, candidature 0.
select
  to_regclass('public.volontari_candidature') is not null as tabella,
  (select relrowsecurity from pg_class where oid = to_regclass('public.volontari_candidature')) as rls,
  has_table_privilege('anon', 'public.volontari_candidature', 'SELECT') as anon_legge,
  (select count(*) from public.volontari_candidature) as candidature;
