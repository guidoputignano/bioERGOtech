-- Consegna tardiva: due letture da chiudere prima di attivarla.
--
-- Il 4 dicembre 2026 la Fondazione ha deciso di riaprire squadre e consegna,
-- fino al 10 dicembre, per una scuola che non era riuscita a consegnare.
-- Senza annunci: per gli studenti e una fase come le altre, e i progetti
-- consegnati cosi sono fuori concorso (niente giudici, niente classifica).
-- Il sito lo fa nel codice; restano due strade dirette verso il database.
--
-- 1. licei_config e leggibile da chiunque (policy "Licei config is public"):
--    la chiave consegna_tardiva_adesioni, con gli id delle scuole indicate,
--    non deve esserlo. Le rotte del sito la leggono con service_role, che
--    non passa da RLS: per loro non cambia niente.
--
-- 2. Un giudice, con il suo accesso, puo leggere da PostgREST tutti i
--    progetti consegnati (policy "Commissari can view consegnati"). Da qui
--    in poi solo quelli consegnati prima del 4 dicembre, cioe in concorso:
--    lo stesso confine di consegnaFuoriConcorso (FUORI_CONCORSO_DAL in
--    app/eventi/vivere-piu-a-lungo/licei/content.ts). La console dei giudici
--    legge con service_role e non dipende da questa policy.
--
-- Non tocca dati: cambia solo due policy di lettura. Si esegue tutto il file
-- nell'editor SQL di Supabase, prima di scrivere la chiave. Si puo rieseguire.

do $$
begin
  if to_regclass('public.licei_config') is null
     or to_regclass('public.licei_progetti') is null
     or to_regclass('public.licei_commissari') is null then
    raise exception 'Mancano le tabelle dei licei: esegua prima 20261204000000 e 20261206000000.';
  end if;
end $$;

begin;

drop policy if exists "Licei config is public" on public.licei_config;
create policy "Licei config is public"
  on public.licei_config for select
  using (chiave <> 'consegna_tardiva_adesioni');

drop policy if exists "Commissari can view consegnati" on public.licei_progetti;
create policy "Commissari can view consegnati"
  on public.licei_progetti for select
  using (
    stato = 'consegnato'
    and (consegnato_at is null or consegnato_at < timestamptz '2026-12-04 00:00:00+01')
    and exists (
      select 1 from public.licei_commissari c
      where c.user_id = auth.uid() and c.attivo
    )
  );

commit;

-- Controllo: due righe, entrambe con ok = true.
select 'licei_config: la chiave della consegna tardiva non e pubblica' as controllo,
       exists (select 1 from pg_policies
               where schemaname = 'public' and tablename = 'licei_config'
                 and policyname = 'Licei config is public'
                 and qual like '%consegna_tardiva_adesioni%') as ok
union all
select 'licei_progetti: i giudici non leggono i progetti fuori concorso',
       exists (select 1 from pg_policies
               where schemaname = 'public' and tablename = 'licei_progetti'
                 and policyname = 'Commissari can view consegnati'
                 and qual like '%consegnato_at%');
