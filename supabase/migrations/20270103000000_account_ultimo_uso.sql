-- =========================================================
-- Account: quando e stato usato l'ultima volta
--
-- Un account resta finche la persona lo usa, anche quando i dati della sua
-- edizione del percorso licei si cancellano. La chiusura dell'edizione deve
-- quindi sapere chi usa ancora il sito, e `last_sign_in_at` da solo non basta:
-- cambia quando si entra con la password o con Google, non quando si torna con
-- la sessione gia aperta. Le sessioni invece si rinnovano a ogni uso.
--
-- Solo lettura, e solo per il server: `auth` non e esposto da PostgREST.
-- Aggiunge una funzione e non cambia niente di quello che c'e. Senza, il
-- pannello "Chiusura" non calcola l'anteprima e non cancella niente; il resto
-- del sito non la usa. Si puo rieseguire.
-- =========================================================

create or replace function public.account_ultimo_uso(p_utenti uuid[])
returns table (user_id uuid, ultimo_uso timestamptz)
language sql
stable
security definer set search_path = ''
as $$
  -- `greatest` salta i null. `refreshed_at` e senza fuso, in UTC.
  select u.id, greatest(u.last_sign_in_at, s.ultima)
  from auth.users u
  left join lateral (
    select max(greatest(x.created_at, x.updated_at, x.refreshed_at at time zone 'utc')) as ultima
    from auth.sessions x
    where x.user_id = u.id
  ) s on true
  where u.id = any (p_utenti);
$$;

comment on function public.account_ultimo_uso(uuid[]) is
  'Ultimo accesso o rinnovo di sessione degli account indicati. Null: mai entrato. Solo service_role, per la chiusura di un''edizione dei licei.';

-- Da PUBLIC, non solo dai due ruoli: vedi 20261212000000.
revoke all on function public.account_ultimo_uso(uuid[]) from public, anon, authenticated;
grant execute on function public.account_ultimo_uso(uuid[]) to service_role;

notify pgrst, 'reload schema';
