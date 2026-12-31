// Run with: npm run test:portal   (node --test, Node 22.15+ for registerHooks)
//
// The consent of an account: who is asked, when, and what is saved. The real
// pages and routes, against the mock of Supabase in tests/support.
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { open } from "./support/pages.mjs";
import { SCHOOL, createMock } from "./support/supabase-mock.mjs";

const { CONSENT_TEXT, afterConsent, consentPath } = await import("../lib/auth/consent.ts");
const { versioniInVigore } = await import("../app/eventi/vivere-piu-a-lungo/licei/versioni.ts");
const { default: MySpace } = await import("../app/member-portal/page.tsx");
const { default: JoinStep } = await import("../app/auth/join/page.tsx");
const { default: ConsentPage } = await import("../app/auth/consent/page.tsx");
const { default: SignUp } = await import("../app/auth/sign-up/page.tsx");
const { POST } = await import("../app/api/auth/consent/route.ts");
const { withNewSignUp } = await import("../lib/auth/google.ts");
const { GET: callback } = await import("../app/auth/callback/route.ts");

let mock, user;
const SHOWN = { testo: CONSENT_TEXT, versioni: versioniInVigore() };
const MY_SPACE_GATE = "/auth/consent?returnTo=%2Fmember-portal";
const JOIN = `/auth/join?school=${SCHOOL.codice}`;
const tables = () => mock.db.tables;
const profile = () => tables().profiles.find((p) => p.id === user.id);
const account = (data = {}) => (user = mock.createUser({ email: "giulia.verdi@gmail.com", data: { full_name: "Giulia Verdi", ...data }, confirmed: true }));
const accept = async (body = SHOWN) => {
  const res = await POST(new Request("http://site.test/api/auth/consent", { method: "POST", body: JSON.stringify(body) }));
  return { status: res.status, ...(await res.json()) };
};

before(async () => {
  mock = createMock();
  await new Promise((r) => mock.server.listen(0, "127.0.0.1", r));
  process.env.NEXT_PUBLIC_SUPABASE_URL = `http://127.0.0.1:${mock.server.address().port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
  const { createClient } = await import("@supabase/supabase-js");
  globalThis.__sessionClient = () => {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, "anon", { auth: { persistSession: false, autoRefreshToken: false } });
    client.auth.getUser = async () => ({ data: { user }, error: null });
    client.auth.updateUser = async () => ({ data: { user }, error: null });
    client.auth.exchangeCodeForSession = async () => ({ data: { user }, error: null });
    return client;
  };
});
after(() => mock.server.close());
beforeEach(() => {
  for (const k of Object.keys(tables())) tables()[k] = [];
  mock.db.users.length = 0;
  tables().licei_config = [{ chiave: "stato_iscrizioni", valore: "aperte" }];
  tables().licei_adesioni = [{ ...SCHOOL, user_id: "teacher", referente_email: "prof@scuola.it" }];
  user = null;
});

test("an account without a consent is stopped at My space and at the school step", async () => {
  account();
  assert.equal((await open(MySpace)).redirect, MY_SPACE_GATE);
  assert.equal((await open(JoinStep, { school: SCHOOL.codice })).redirect, consentPath(JOIN));
  const { html } = await open(ConsentPage, { returnTo: JOIN });
  assert.match(html, /<h1>Before you continue<\/h1>/);
  assert.match(html, /type="checkbox"[^>]*required/);
  assert.match(html, /href="\/eventi\/vivere-piu-a-lungo\/licei\/informativa-studenti"/);
  assert.match(html, /href="\/eventi\/vivere-piu-a-lungo\/licei\/regolamento"/);
});

test("once accepted it is saved with text, versions and time, and nobody asks again", async () => {
  account();
  assert.deepEqual(await accept(), { status: 200, success: true });
  const [saved, ...others] = profile().consensi;
  assert.equal(others.length, 0);
  assert.deepEqual({ ...saved, ts: 0 }, { ...SHOWN, ts: 0, origine: "accesso" });
  assert.equal(saved.versioni.informativa_studenti, "2026-12-31-nuova-edizione");
  assert.ok(Date.now() - Date.parse(saved.ts) < 60_000);
  assert.match((await open(MySpace)).html, /Welcome, Giulia/);
  assert.match((await open(JoinStep, { school: SCHOOL.codice })).html, /<h1>Join your school<\/h1>/);
  assert.equal((await open(ConsentPage, { returnTo: JOIN })).redirect, JOIN);
  // Twice, or in two tabs: one entry, the first.
  await accept();
  assert.deepEqual(profile().consensi, [saved]);
});

test("an account registered with the box ticked never meets the step", async () => {
  account({ consenso: SHOWN });
  assert.ok((await open(MySpace)).html);
  assert.ok((await open(JoinStep, { school: SCHOOL.codice })).html);
});

test("only the sentence and the versions in force count, and an older consent is kept", async () => {
  assert.equal((await accept()).status, 401);
  const old = { ...SHOWN, versioni: { informativa_studenti: "2026-12-31", regolamento: "2026-12-31" } };
  account({ consenso: old });
  for (const bad of [null, {}, { ...SHOWN, testo: "yes" }, old]) assert.equal((await accept(bad)).status, 409, JSON.stringify(bad));
  assert.equal((await open(MySpace)).redirect, MY_SPACE_GATE);
  await accept();
  assert.deepEqual(profile().consensi.map((c) => c.versioni), [old.versioni, SHOWN.versioni]);
});

test("staff, members, partners, teachers and judges go on to My space", async () => {
  account();
  for (const level of ["admin", "member", "partner"]) {
    profile().partnership_level = level;
    assert.ok((await open(MySpace)).html, level);
  }
  // The tools of the staff are drawn in the browser: here it is enough that nobody is sent away.
  profile().partnership_level = "admin";
  const tools = await open(MySpace, { admin: "overview" }).catch((err) => ({ err }));
  assert.equal(tools.redirect, undefined);
  profile().partnership_level = "viewer";
  tables().licei_adesioni[0].user_id = user.id;
  assert.ok((await open(MySpace)).html, "referente");
  assert.match((await open(JoinStep, { school: SCHOOL.codice })).html, /This page is for students/);
  tables().licei_adesioni[0].user_id = "teacher";
  tables().licei_docenti = [{ id: "d", user_id: user.id, stato: "attivo" }];
  assert.ok((await open(MySpace)).html, "project teacher");
  tables().licei_docenti = [];
  for (const table of ["licei_commissari", "universita_commissari"]) {
    tables()[table] = [{ id: "c", user_id: user.id, attivo: true }];
    assert.ok((await open(MySpace)).html, table);
    tables()[table] = [];
  }
  assert.equal((await open(MySpace)).redirect, MY_SPACE_GATE);
});

test("a student of 2026 is not asked again in My space, but is for a school of the new edition", async () => {
  account();
  const old = { ...SCHOOL, id: "old", codice: "LIC-OLDD2345", edizione: "2026" };
  tables().licei_adesioni.push(old);
  const row = { id: "i", user_id: user.id, adesione_id: "old", stato: "confermata", dichiarazioni_testo: { combinata: "Ho almeno 14 anni...", privacy: true, eta_14: true, regolamento: true } };
  tables().licei_iscrizioni = [row];
  assert.ok((await open(MySpace)).html);
  assert.equal((await open(JoinStep, { school: SCHOOL.codice })).redirect, consentPath(JOIN));
  // The first declarations of October have the sentence of each box.
  row.dichiarazioni_testo = { privacy: "Ho letto", eta_14: "Ho almeno", regolamento: "Accetto" };
  assert.ok((await open(MySpace)).html);
  // Before those there was no age and no rules, and a withdrawn registration proves nothing.
  row.dichiarazioni_testo = null;
  assert.equal((await open(MySpace)).redirect, MY_SPACE_GATE);
  Object.assign(row, { stato: "ritirata", dichiarazioni_testo: { privacy: true, eta_14: true, regolamento: true } });
  assert.equal((await open(MySpace)).redirect, MY_SPACE_GATE);
});

test("the way back from Google saves the box ticked before leaving", async () => {
  const back = async (cookies) => {
    const jar = new Map(Object.entries(cookies));
    globalThis.__cookies = { get: (k) => (jar.has(k) ? { value: jar.get(k) } : undefined), delete: (k) => jar.delete(k) };
    const { redirect } = await open(() => callback({ url: "https://www.bioergotech.org/auth/callback?code=x" }));
    assert.equal(jar.has("oauth_consent"), false);
    return redirect;
  };
  const LESSON = "/courses/agentic-ai/lesson/1-1";
  account();
  assert.equal(await back({ oauth_next: LESSON, oauth_consent: JSON.stringify(SHOWN) }), LESSON);
  assert.equal(profile().consensi[0].origine, "google");

  // A new account from the sign-in page, where there is no box: asked now, lessons included.
  mock.db.users.length = 0;
  tables().profiles = [];
  account();
  assert.equal(await back({ oauth_next: LESSON }), consentPath(LESSON));
  assert.equal(await back({ oauth_next: LESSON, oauth_consent: JSON.stringify({ ...SHOWN, testo: "forged" }) }), consentPath(LESSON));
  assert.deepEqual(profile().consensi, []);
  // Made with Google: the same step, and the flag of the sign_up event goes along to the page after it.
  user.app_metadata = { provider: "google" };
  const flagged = withNewSignUp(LESSON, Date.parse(user.created_at));
  assert.equal(await back({ oauth_next: LESSON }), consentPath(flagged));
  assert.ok((await open(ConsentPage, { returnTo: flagged })).html);
  await accept();
  assert.equal((await open(ConsentPage, { returnTo: flagged })).redirect, flagged);
  user.app_metadata = { provider: "email" };
  // An account that was already there signs in as always.
  user.created_at = "2026-10-20T10:00:00Z";
  assert.equal(await back({ oauth_next: LESSON }), LESSON);
  // A teacher invited a minute ago too.
  user.created_at = new Date().toISOString();
  tables().licei_docenti = [{ id: "d", user_id: user.id, stato: "invitato" }];
  assert.equal(await back({}), "/member-portal");
});

test("the step only leads to a page of the site, and never to itself", async () => {
  assert.equal(afterConsent("/courses/agentic-ai"), "/courses/agentic-ai");
  for (const bad of [null, "https://evil.example", "//evil.example", "/auth/consent", "/auth/consent/?returnTo=%2Fauth%2Fconsent"]) assert.equal(afterConsent(bad), "/member-portal", String(bad));
  assert.equal((await open(ConsentPage)).redirect, `/auth/login?returnTo=${encodeURIComponent(MY_SPACE_GATE)}`);
});

test("the sign-up page passes the versions in force to its form", async () => {
  const { props } = await SignUp({ searchParams: Promise.resolve({}) });
  assert.deepEqual(props.children.props.versions, versioniInVigore());
});
