-- =========================================================
-- Account: il consenso dato alla registrazione
--
-- Chi crea un account dichiara di avere almeno 14 anni, di aver letto
-- l'informativa privacy e di accettare il regolamento. Qui si salva la prova:
-- la frase mostrata, la versione dei due documenti, l'ora e da dove viene.
--
-- CHE COSA FA (in una transazione: o tutto, o niente)
--   1. `profiles.consensi`, jsonb, default []. Un elemento per ogni versione
--      accettata: { testo, versioni, ts, origine }. Gli account che ci sono
--      gia partono da [], cioe "mai chiesto".
--   2. Un trigger su `profiles` che impedisce al browser di scrivere la
--      colonna. La policy "Users can update own profile" non limita le colonne:
--      senza, un account potrebbe riscrivere ora e testo del suo consenso. Le
--      scritture del server (service_role) passano. E un trigger a parte:
--      `profiles_guard_privileged` non si tocca.
--   3. Un trigger su auth.users che, quando nasce un account con email e
--      password, copia nel profilo il consenso arrivato con la registrazione,
--      con l'ora del database. La registrazione va dal browser direttamente a
--      Supabase Auth, quindi questo e l'unico punto del server che la vede.
--
-- Solo aggiunte: nessuna colonna, funzione, policy o riga di prima cambia.
--
-- ORDINE: PRIMA QUESTA MIGRAZIONE, POI IL SITO NUOVO
--   - Il sito vecchio funziona uguale: non manda il consenso, e non legge la
--     colonna.
--   - Il sito nuovo senza la colonna fa registrare ed entrare, ma non salva il
--     consenso e nessuno riesce a unirsi a una scuola.
--
-- Si puo rieseguire.
-- =========================================================

begin;

alter table public.profiles
  add column if not exists consensi jsonb not null default '[]'::jsonb;

comment on column public.profiles.consensi is
  'Consensi dell''account (14 anni, informativa, regolamento): [{testo, versioni, ts, origine}], uno per versione accettata. Lo scrive solo il server.';

-- ── Il browser non scrive la colonna ──
-- SECURITY INVOKER (il default), come in profiles_guard_privileged: dentro una
-- funzione DEFINER `current_user` sarebbe sempre il proprietario.
create or replace function public.profiles_guard_consensi()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('service_role', 'postgres', 'supabase_admin') then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.consensi := '[]'::jsonb;
  else
    new.consensi := old.consensi;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_profiles_guard_consensi on public.profiles;
create trigger trg_profiles_guard_consensi
  before insert or update on public.profiles
  for each row execute function public.profiles_guard_consensi();

-- ── Il consenso arrivato con la registrazione ──
create or replace function public.registra_consenso_account()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  c jsonb := new.raw_user_meta_data -> 'consenso';
begin
  if jsonb_typeof(c -> 'testo') = 'string' and jsonb_typeof(c -> 'versioni') = 'object' then
    -- Solo i campi previsti e di lunghezza limitata: i metadati li scrive il
    -- browser. Se la frase e le versioni sono quelle in vigore lo controlla il
    -- sito quando legge.
    update public.profiles
    set consensi = jsonb_build_array(jsonb_build_object(
      'testo', left(c ->> 'testo', 500),
      'versioni', jsonb_build_object(
        'informativa_studenti', left(c -> 'versioni' ->> 'informativa_studenti', 60),
        'regolamento', left(c -> 'versioni' ->> 'regolamento', 60)
      ),
      'ts', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
      'origine', 'registrazione'
    ))
    where id = new.id;
  end if;
  return new;
exception when others then
  -- Un consenso non salvato si richiede al primo accesso. Una registrazione
  -- bloccata no.
  raise warning 'registra_consenso_account: %', sqlerrm;
  return new;
end;
$$;

revoke all on function public.registra_consenso_account() from public, anon, authenticated;

-- A parita di momento i trigger partono in ordine alfabetico: questo viene dopo
-- `on_auth_user_created`, che crea il profilo.
drop trigger if exists on_auth_user_created_consenso on auth.users;
create trigger on_auth_user_created_consenso
  after insert on auth.users
  for each row execute function public.registra_consenso_account();

commit;

-- PostgREST tiene in memoria lo schema.
notify pgrst, 'reload schema';

-- ── Verifica (sola lettura) ──
--   select tgname from pg_trigger
--   where tgname in ('trg_profiles_guard_consensi', 'on_auth_user_created_consenso');   -- 2 righe
--   select count(*) filter (where consensi <> '[]') as con_consenso, count(*) from public.profiles;
