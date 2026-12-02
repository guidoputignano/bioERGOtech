-- Questionario di fine percorso: il salvataggio delle risposte non riusciva.
--
-- Il sintomo: dal 30 novembre nessuna risposta arrivata, e chi arrivava in
-- fondo leggeva "Non è stato possibile salvare le risposte". La pagina si
-- apriva (la lettura dell'invito funziona), falliva solo la funzione che
-- salva.
--
-- La causa: per l'anonimato, licei_questionario_rispondi() riscrive tutte le
-- risposte in ordine casuale con un DELETE senza WHERE dentro una WITH.
-- Supabase, sulle richieste che arrivano dall'API, puo bloccare UPDATE e
-- DELETE senza WHERE (estensione pg-safeupdate): "DELETE requires a WHERE
-- clause". In locale, senza l'estensione, la funzione passava le prove.
-- Il controllo in fondo dice se l'estensione e attiva su questo progetto.
--
-- La correzione: "where true". Stesso effetto (tutte le righe), e il
-- controllo lo accetta. Il resto della funzione non cambia. Non tocca
-- inviti ne risposte: chi non e riuscito a rispondere usa lo stesso link.
--
-- In fondo scrive in licei_config la chiave questionario_salvataggio_corretto:
-- il calendario manda l'avviso a chi non ha ancora risposto solo dopo
-- questa migrazione, mai prima.
--
-- Si esegue tutto il file nell'editor SQL di Supabase. Si puo rieseguire.

do $$
begin
  if to_regclass('public.licei_questionario_risposte') is null
     or to_regprocedure('public.licei_questionario_rispondi(uuid, jsonb, integer)') is null then
    raise exception 'Manca il questionario: esegua prima 20261231500000_licei_questionario.sql.';
  end if;
end $$;

begin;

create or replace function public.licei_questionario_rispondi(
  p_invito   uuid,
  p_risposte jsonb,
  p_versione integer
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ruolo text;
begin
  if p_risposte is null or jsonb_typeof(p_risposte) <> 'object' then
    raise exception 'Risposte non valide.';
  end if;
  if p_versione is null or p_versione < 1 or p_versione > 100 then
    raise exception 'Versione non valida.';
  end if;

  select i.ruolo into v_ruolo
    from public.licei_questionario_inviti i
    where i.id = p_invito and not i.risposto
    for update;

  if not found then
    if exists (select 1 from public.licei_questionario_inviti i where i.id = p_invito) then
      return 'gia_risposto';
    end if;
    return 'non_trovato';
  end if;

  update public.licei_questionario_inviti
    set risposto = true
    where risposto or id = p_invito;

  insert into public.licei_questionario_risposte (ruolo, versione, risposte)
    values (v_ruolo, p_versione::smallint, p_risposte);

  -- "where true": tutte le righe, come prima, ma con una condizione scritta,
  -- che pg-safeupdate richiede anche dentro una WITH.
  with tolte as (
    delete from public.licei_questionario_risposte
    where true
    returning ruolo, versione, risposte
  )
  insert into public.licei_questionario_risposte (ruolo, versione, risposte)
    select t.ruolo, t.versione, t.risposte from tolte t order by random();

  return 'ok';
end;
$$;

revoke all on function public.licei_questionario_rispondi(uuid, jsonb, integer) from public, anon, authenticated;
grant execute on function public.licei_questionario_rispondi(uuid, jsonb, integer) to service_role;

insert into public.licei_config (chiave, valore)
  values ('questionario_salvataggio_corretto', to_char(now() at time zone 'Europe/Rome', 'YYYY-MM-DD"T"HH24:MI:SS'))
  on conflict (chiave) do update set valore = excluded.valore, aggiornato_at = now();

commit;

-- ── Controllo (solo lettura) ───────────────────────────────────────────
-- Atteso: funzione_corretta true, segnale_calendario valorizzato.
-- impostazioni_api: se contiene "safeupdate", era questa la causa.
-- risposte: quante ne sono arrivate finora (0 prima della correzione).
select
  (select position('where true' in prosrc) > 0
     from pg_proc
    where oid = to_regprocedure('public.licei_questionario_rispondi(uuid, jsonb, integer)')) as funzione_corretta,
  (select valore from public.licei_config where chiave = 'questionario_salvataggio_corretto') as segnale_calendario,
  (select rolconfig from pg_roles where rolname = 'authenticator') as impostazioni_api,
  (select count(*) from public.licei_questionario_risposte) as risposte;
