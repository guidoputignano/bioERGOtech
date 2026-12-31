-- =========================================================
-- Percorso licei: l'edizione dell'adesione
--
-- Fino a oggi una scuola poteva aderire una volta sola: la chiave unica di
-- `licei_adesioni` era il codice meccanografico. Con la nuova edizione aperta,
-- una scuola del 2026 deve poter aderire di nuovo senza toccare la sua
-- adesione del 2026.
--
-- CHE COSA FA (in una transazione: o tutto, o niente)
--   1. `licei_adesioni.edizione`, testo, obbligatoria, default '2026'. Le
--      righe che ci sono gia diventano tutte '2026'.
--   2. La chiave unica passa da (codice_meccanografico) a
--      (codice_meccanografico, edizione): un'adesione per scuola e per
--      edizione. Il codice della scuola (`codice`) resta unico in assoluto:
--      ogni adesione ha il suo, quindi un codice del 2026 non apre mai la
--      nuova edizione.
--   3. Un indice per leggere una sola edizione.
--
-- Nessun'altra tabella cambia: iscrizioni, squadre, progetti, docenti,
-- accettazioni e inviti puntano gia a un'adesione, quindi a un'edizione.
-- Non cancella e non riscrive nessun dato.
--
-- ORDINE: PRIMA QUESTA MIGRAZIONE, POI IL SITO NUOVO
--   - Il sito vecchio continua a funzionare sullo schema nuovo. Non conosce la
--     colonna, quindi scrive solo righe '2026' (il default), e per una scuola
--     che c'e gia trova la chiave unica e risponde "ha gia aderito", come oggi.
--   - Il sito nuovo senza la colonna NON funziona: adesioni, area dei docenti
--     e iscrizioni leggono `edizione`. Il rilascio parte da solo quando si
--     unisce la pull request, quindi la migrazione si applica prima di unirla.
--   - Dopo la prima adesione alla nuova edizione non si torna al sito vecchio:
--     il suo comando di chiusura cancella tutte le edizioni, e due righe con
--     lo stesso meccanografico rompono le sue letture.
--
-- Il default resta '2026' di proposito: il sito nuovo scrive sempre l'edizione,
-- e una riga scritta senza dirla non deve finire per errore in quella nuova.
--
-- Si puo rieseguire.
-- =========================================================

begin;

do $$
begin
  if to_regclass('public.licei_adesioni') is null then
    raise exception 'Manca public.licei_adesioni: esegua prima 20261204000000_create_licei_adesioni.sql.';
  end if;
end $$;

alter table public.licei_adesioni
  add column if not exists edizione text not null default '2026';

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.licei_adesioni'::regclass and conname = 'licei_adesioni_edizione_check'
  ) then
    alter table public.licei_adesioni
      add constraint licei_adesioni_edizione_check check (edizione ~ '^20[0-9]{2}$');
  end if;

  -- La chiave nuova prima di togliere la vecchia: in nessun momento la
  -- tabella resta senza un vincolo sulla scuola.
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.licei_adesioni'::regclass and conname = 'licei_adesioni_meccanografico_edizione_unique'
  ) then
    alter table public.licei_adesioni
      add constraint licei_adesioni_meccanografico_edizione_unique unique (codice_meccanografico, edizione);
  end if;
end $$;

alter table public.licei_adesioni
  drop constraint if exists licei_adesioni_meccanografico_unique;

-- In produzione la stessa chiave e stata creata come indice unico autonomo
-- (non come constraint). DROP CONSTRAINT non lo vede e lo lascia attivo:
-- aggiungere il vincolo composto sopra non basta, perche l'indice vecchio
-- continuerebbe a impedire alla scuola di aderire una seconda volta.
drop index if exists public.licei_adesioni_meccanografico_unique;

create index if not exists licei_adesioni_edizione_idx on public.licei_adesioni (edizione);

comment on column public.licei_adesioni.edizione is
  'Edizione del percorso, con l''anno dell''evento finale (etichetta interna). Una riga per scuola e per edizione.';

commit;

-- PostgREST tiene in memoria lo schema: senza questo, per qualche istante
-- risponderebbe che la colonna non esiste.
notify pgrst, 'reload schema';

-- ── Verifica (sola lettura) ──
-- Tutte le righe di prima devono risultare '2026', e la chiave deve essere una sola:
--   select edizione, count(*) from public.licei_adesioni group by 1;
--   select conname from pg_constraint
--   where conrelid = 'public.licei_adesioni'::regclass and contype = 'u';
--   (attesi: licei_adesioni_codice_key e licei_adesioni_meccanografico_edizione_unique)
