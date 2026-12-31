# Migrations

Run manually against Supabase (SQL editor or `supabase db push`) — nothing here executes automatically. Files are numbered chronologically; run them in filename order.

## Which ones have actually been applied?

Nothing here records that, so the only honest answer comes from the database
itself. **`VERIFICA.sql`** asks it: paste the whole file into the Supabase SQL
editor and read the `esito` column. It reports `OK`, `DA ESEGUIRE` or
`PARZIALE` per migration, names the missing objects, and then checks the
things that are easy to get wrong (the column privileges that keep a mentor's
phone number and a candidate's email out of an anonymous `select *`, and the
function privileges that keep the staff reports out of reach of an anonymous
caller).

It only reads the catalogue: no writes, safe to run as often as you like, and
it is **not** a migration, so do not run it "in filename order" with the rest.

## Two fixes that apply to the whole database, not one feature

Both were found by running the migrations against a scratch PostgreSQL and
probing them as `anon`, which is the only way these show up: neither breaks
anything visibly, and the site works with both bugs present.

**`20261212000000_revoca_execute_public.sql`.** Every migration that wanted to
keep a `security definer` reporting function to staff wrote
`revoke all on function ... from anon, authenticated`. That line does nothing.
PostgreSQL grants `EXECUTE` to `PUBLIC` when a function is created, and the two
roles inherit it from there, so revoking their own grant leaves the inherited
one untouched. Eleven functions were affected, across the bando, the events,
the licei and the universita tracks. Because Supabase exposes `public` schema
functions over PostgREST as `/rest/v1/rpc/<name>`, the site's anonymous key was
enough to call them, and being `security definer` they are not filtered by RLS.
The migration revokes from `PUBLIC` and re-grants to `service_role`, which is
what the admin routes actually use.

**`20261213000000_profiles_ricorsione.sql`.** The policy `Admins can view all
profiles` checked for admin rights by selecting from `profiles`, the table the
policy guards, so reading it as an authenticated user raised
`42P17 infinite recursion detected in policy`. Eighteen policies on twelve
tables run that same admin check, so all of them failed the same way. It stayed
invisible because the server routes use the `service_role` key and never go
through RLS, which means the failure was in the fallback layer, the one that
matters only once the first one is bypassed. The fix is a `security definer`
helper, `public.e_admin()`, so the lookup no longer re-enters the policy.

## Navigator: which file to run

The Grant & Funding Eligibility Navigator's data has gone through a few passes. If you're setting up a **fresh** database:

1. **`20260714000000_navigator.sql`** — required first. Creates `navigator_rules`, `navigator_sessions`, and the linking columns on `outreach_contacts`.
2. **`20260714000001_navigator_seed.sql`** — ⚠️ **historical/superseded, do not run.** Illustrative placeholder rows only, kept for migration history.
3. **`20260716000000_navigator_subregion.sql`** — superseded for fresh setups by the file below, which folds in the same schema change with verified data. Safe to skip; harmless if run anyway (its `sub_region` column add is idempotent, and step 4 fully reloads the table's data regardless).
4. **`20260717000000_navigator_consolidated_authoritative.sql`** — ✅ **run this.** The real, Director-approved eligibility data as verified live in production on 17 July 2026. Supersedes step 2 entirely and includes step 3's schema change.

If you're just checking what's already live (not setting up fresh), skip straight to the verification `SELECT` at the bottom of the consolidated file.

## Profile privileges: what actually protects the columns

`20261203000000_protect_profile_privileges.sql` stops an authenticated user
from promoting themselves to admin straight through PostgREST. Two things about
it are easy to get wrong, and both cost time when verifying.

**The trigger is the only layer that works.** The migration also revokes column
level `UPDATE` on the privileged columns, and that revoke has no effect:
Supabase grants table wide `UPDATE` on `public.profiles` to `authenticated` and
`anon`, and in PostgreSQL a role's privilege on a column is the union of the
column specific grant and the whole table grant. So the column privilege query
returns 8, not 0, and that is expected. Making it effective would mean revoking
the table grant and re-granting column by column, which leaves every future
column silently unwritable until someone adds it to the grant list. The trigger
covers the same columns without that trap. The statement stays in the file
because it was run in production, and the file should record what was run.

**You cannot test the behaviour from the SQL editor.** It runs as `postgres`,
which the trigger lets through on purpose, otherwise legitimate promotions from
the admin panel would break too. An `UPDATE ... SET partnership_level` from
there succeeds, and that is correct. From the editor, check the structure
instead:

```sql
select count(*) from pg_trigger
where tgrelid = 'public.profiles'::regclass
  and tgname = 'trg_profiles_guard_privileged';   -- must be 1
```

The behaviour can only be checked from the browser with the anon key, signed in
as an ordinary user: the update raises no error, and the level stays put.

## Licei survey: answers that outlive the course data

`20261231900000_licei_sondaggio.sql` adds `licei_sondaggio`, the named survey
"Che cosa vorresti da noi?". Unlike the anonymous end-of-course questionnaire,
each answer is tied to a student. Two things differ from the other licei
tables:

- **It survives the course closure.** The foreign key to `licei_iscrizioni` is
  `on delete set null`, and the row keeps a snapshot of name, email, school,
  class and team taken when the student answers. The closure command does not
  list this table, on purpose: the page's privacy notice promises to keep the
  answers until 30 June 2027 and then only the totals. The delete statement for
  that date is at the bottom of the migration, commented out.
- **Names are hidden from staff until the podium.** The admin API returns only
  per-question counts until `licei_config.sondaggio_nomi_visibili` is `true`.
  That rule is enforced in `lib/eventi/licei-sondaggio.ts`, not by RLS: the
  routes use the service role.

## Licei editions: apply before merging

`20270101000000_licei_edizione.sql` adds `licei_adesioni.edizione` and moves
the unique key from the school code alone to school code plus edition, so a
2026 school can join the new edition without touching its 2026 row.

**Order: migration first, then the site.** Vercel deploys on every merge to
`main`, so apply the file before merging the pull request that uses it.

- The old site keeps working on the new schema: it writes no edition, the
  default is `'2026'`, and the new unique key still stops a duplicate.
- The new site does not work without the column. Applications, the teachers'
  area and student enrolment all read it.
- After the first application to the new edition, do not go back to the old
  site: its closure command deletes every edition.

The default stays `'2026'` on purpose. The new site always writes the edition,
so a row inserted without one never lands in the open edition by accident.

## Account consent: apply before merging

`20270102000000_account_consensi.sql` adds `profiles.consensi`, the proof that
an account declared to be at least 14 and accepted the privacy notice and the
rules. It only adds: one column, two functions, two triggers.

**Order: migration first, then the site**, like the editions one above.

- The old site ignores the column and keeps working.
- The new site without the column still lets people register and sign in, but
  it cannot save the consent, so nobody can join a school.

Users can update their own `profiles` row, so a trigger keeps this column as it
was for every write that does not come from the server. As with the privileges,
the SQL editor runs as `postgres` and is let through: the block only shows from
the browser. The second trigger is on `auth.users`. Registration with an email
goes from the browser straight to Supabase Auth, so the database is the only
server that sees it. An error there never stops a registration: the site asks
again at the first access.

## Last use of an account: apply before closing an edition

`20270103000000_account_ultimo_uso.sql` adds one read-only function, callable
only with the service role: the last sign-in or session refresh of the given
accounts. The licei closure uses it to keep the accounts people still use.
Without it the closure refuses to run, and nothing else on the site changes.
