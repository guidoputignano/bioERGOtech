// Run with: npm run test:portal   (node --test, Node 22.15+ for registerHooks)
//
// Who gets the full "Join your school" step and who only the small row. The
// real pages, against the mock of Supabase in tests/support.
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { open } from "./support/pages.mjs";
import { SCHOOL, createMock } from "./support/supabase-mock.mjs";

const { CONSENT_TEXT } = await import("../lib/auth/consent.ts");
const { versioniInVigore } = await import("../app/eventi/vivere-piu-a-lungo/licei/versioni.ts");
const { default: MySpace } = await import("../app/member-portal/page.tsx");
const { default: JoinStep } = await import("../app/auth/join/page.tsx");
const { default: TeacherLink } = await import("../app/join/page.tsx");
const { default: OldLink } = await import("../app/eventi/vivere-piu-a-lungo/licei/iscrizione/page.tsx");

let mock, user;
const FULL = 'id="join-title"';
const ROW = "Have a school code?";
const times = (html, text) => html.split(text).length - 1;
const newAccount = (data = {}) => (user = mock.createUser({ email: "giulia.verdi@gmail.com", data: { full_name: "Giulia Verdi", consenso: { testo: CONSENT_TEXT, versioni: versioniInVigore() }, ...data }, confirmed: true }));

/** My space with the full step, or only the row; always one form, never both. */
async function mySpace(shows) {
  const { html } = await open(MySpace);
  assert.deepEqual([times(html, FULL), times(html, ROW)], shows === "full" ? [1, 0] : shows === "row" ? [0, 1] : [0, 0]);
  assert.equal(times(html, 'name="code"'), shows === "nothing" ? 0 : 1);
  return html;
}

before(async () => {
  mock = createMock();
  await new Promise((r) => mock.server.listen(0, "127.0.0.1", r));
  process.env.NEXT_PUBLIC_SUPABASE_URL = `http://127.0.0.1:${mock.server.address().port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
  const { createClient } = await import("@supabase/supabase-js");
  globalThis.__sessionClient = () => {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, "anon", { auth: { persistSession: false, autoRefreshToken: false } });
    client.auth.getUser = async () => ({ data: { user }, error: null });
    client.auth.updateUser = async ({ data }) => {
      user.user_metadata = { ...user.user_metadata, ...data };
      return { data: { user }, error: null };
    };
    return client;
  };
});
after(() => mock.server.close());
beforeEach(() => {
  for (const k of Object.keys(mock.db.tables)) mock.db.tables[k] = [];
  mock.db.users.length = 0;
  mock.db.tables.licei_config = [{ chiave: "stato_iscrizioni", valore: "aperte" }];
  mock.db.tables.licei_adesioni = [{ ...SCHOOL, user_id: "teacher", referente_email: "prof@scuola.it" }];
  user = null;
});

test("the teacher's link and the old address lead to the step, with the code", async () => {
  assert.equal((await open(TeacherLink, { code: SCHOOL.codice })).redirect, `/auth/join?school=${SCHOOL.codice}`);
  assert.equal((await open(OldLink, { codice: SCHOOL.codice })).redirect, `/auth/join?school=${SCHOOL.codice}`);
  assert.equal((await open(TeacherLink)).redirect, "/auth/join");
  // A visitor registers first, and the code goes along.
  assert.equal((await open(JoinStep, { school: SCHOOL.codice })).redirect, `/auth/sign-up?returnTo=${encodeURIComponent(`/auth/join?school=${SCHOOL.codice}`)}`);
});

test("without a code My space has only the small row, with the form inside it", async () => {
  newAccount();
  const html = await mySpace("row");
  const row = /<details class="schoolCode">([\s\S]*?)<\/details>/.exec(html)[1];
  assert.match(row, /Have a school code\?[\s\S]*name="code"/);
  assert.doesNotMatch(html, /<details class="schoolCode" open/);
  assert.doesNotMatch(row, /skip this step/i);
});

test("a code kept by the account puts the full step in front, on any device", async () => {
  newAccount({ school_code: SCHOOL.codice });
  const html = await mySpace("full");
  assert.match(html, new RegExp(`value="${SCHOOL.codice}"`));
  assert.ok(html.indexOf(FULL) < html.indexOf('id="next-title"'));
});

test("Google or an account that was already there: the step keeps the code for My space", async () => {
  newAccount();
  const { html } = await open(JoinStep, { school: SCHOOL.codice });
  assert.match(html, new RegExp(`value="${SCHOOL.codice}"`));
  assert.equal(user.user_metadata.school_code, SCHOOL.codice);
  await mySpace("full");
  // Joined or skipped: the form takes the code away.
  user.user_metadata.school_code = null;
  await mySpace("row");
});

test("the step opened on purpose without a code has an empty field, and changes nothing", async () => {
  newAccount();
  const { html } = await open(JoinStep);
  assert.match(html, /<h1>Join your school<\/h1>/);
  assert.match(html, /name="code"[^>]*value=""/);
  assert.equal(user.user_metadata.school_code, undefined);
  await mySpace("row");
});

test("nothing to join: already in a school, a teacher, or registration closed", async () => {
  newAccount({ school_code: SCHOOL.codice });
  mock.db.tables.licei_iscrizioni = [{ id: "i", user_id: user.id, adesione_id: SCHOOL.id, stato: "in_attesa" }];
  await mySpace("nothing");
  mock.db.tables.licei_iscrizioni = [];
  mock.db.tables.licei_adesioni[0].user_id = user.id;
  await mySpace("nothing");
  mock.db.tables.licei_adesioni[0].user_id = "teacher";
  mock.db.tables.licei_config = [];
  await mySpace("nothing");
});

test("the account has already accepted the documents: the step asks only for the enrolment", async () => {
  const source = readFileSync(new URL("../app/auth/join/join-school.tsx", import.meta.url), "utf8");
  const { DICHIARAZIONE_STUDENTE_TESTO } = await import("../app/eventi/vivere-piu-a-lungo/licei/content.ts");
  assert.equal(DICHIARAZIONE_STUDENTE_TESTO, "Chiedo di essere iscritto/a al percorso.");
  assert.match(source, /<span>\{DICHIARAZIONE_STUDENTE_TESTO\}<\/span>/);
  assert.equal(times(source, 'type="checkbox"'), 1);
});
