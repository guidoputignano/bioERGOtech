// Run with: npm run test:portal   (node --test, Node 22.15+ for registerHooks)
//
// One registration for everyone, then the school code. The API route runs for
// real, against the mock of Supabase in tests/support.
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "./support/pages.mjs";
import { PENDING_SCHOOL, SCHOOL, createMock } from "./support/supabase-mock.mjs";

const ROOT = new URL("../", import.meta.url);

const { accountName, afterSignUp, joinPath, schoolCodeIn } = await import("../lib/auth/join.ts");
const { CONSENT_TEXT } = await import("../lib/auth/consent.ts");
const { versioniInVigore } = await import("../app/eventi/vivere-piu-a-lungo/licei/versioni.ts");
const { annoDaClasse } = await import("../lib/eventi/licei-iscrizioni.ts");

/* ── Where people go ── */

test("the teacher's link becomes ?school=, never ?code=", () => {
  assert.equal(joinPath("lic abcd2345"), "/auth/join?school=LIC-ABCD2345");
  assert.equal(joinPath(), "/auth/join");
  assert.equal(joinPath(["LIC-ABCD2345"]), "/auth/join");
  assert.equal(joinPath("x".repeat(500)).length, "/auth/join?school=".length + 24);
});

test("after registering: the school step only with a code, or for whoever opened it", () => {
  // With a code: a teacher's link, in every form it comes in.
  assert.equal(afterSignUp("/auth/join?school=LIC-ABCD2345"), "/auth/join?school=LIC-ABCD2345");
  assert.equal(afterSignUp("/join?code=lic-abcd2345"), "/auth/join?school=LIC-ABCD2345");
  // Without: straight to where they were going.
  assert.equal(afterSignUp(null), "/member-portal");
  assert.equal(afterSignUp("/member-portal"), "/member-portal");
  assert.equal(afterSignUp("/courses/agentic-ai/lesson/1-1"), "/courses/agentic-ai/lesson/1-1");
  assert.equal(afterSignUp("/eventi/vivere-piu-a-lungo/talk/x"), "/eventi/vivere-piu-a-lungo/talk/x");
  // "Register and add your school code": the step, to write the code there.
  assert.equal(afterSignUp("/auth/join"), "/auth/join");
});

test("an address of another site never survives", () => {
  for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "/api/x", "javascript:alert(1)"]) {
    assert.equal(afterSignUp(bad), "/member-portal", bad);
    assert.equal(schoolCodeIn(bad), "");
  }
});

test("the school code inside a returnTo", () => {
  assert.equal(schoolCodeIn("/auth/join?school=LIC-ABCD2345&next=%2Fx"), "LIC-ABCD2345");
  assert.equal(schoolCodeIn("/join?code=licabcd2345"), "LIC-ABCD2345");
  assert.equal(schoolCodeIn("/elsewhere?school=LIC-ABCD2345"), "");
  assert.equal(schoolCodeIn(null), "");
});

test("first and last name come from the account", () => {
  const is = (metadata, profile, nome, cognome, guessed = false) => assert.deepEqual(accountName(metadata, profile), { nome, cognome, guessed }, JSON.stringify([metadata, profile]));
  // Google: the two parts, when there are, before the whole name.
  is({ given_name: "Maria Teresa", family_name: "De Luca", full_name: "Maria Teresa De Luca" }, "Maria Teresa De Luca", "Maria Teresa", "De Luca");
  is({ given_name: "Maria Teresa", full_name: "Maria Teresa De Luca" }, "", "Maria Teresa", "De Luca");
  is({ family_name: "Rossi", name: "Maria Teresa Rossi" }, "", "Maria Teresa", "Rossi");
  is({ name: "Luca Bianchi" }, "", "Luca", "Bianchi");
  // The sign-up form, and an account that only has a profile.
  is({ full_name: "  Giulia  De Luca " }, "Giulia De Luca", "Giulia", "De Luca", true);
  is({}, "Luca Bianchi", "Luca", "Bianchi");
  is(undefined, " Luca Bianchi ", "Luca", "Bianchi");
  // Corrected in My space: the correction wins, half a name does not.
  is({ given_name: "Lu", family_name: "B", full_name: "Lu B" }, "Luca Bianchi", "Luca", "Bianchi");
  is({ full_name: "Luca Bianchi" }, "Luca", "Luca", "Bianchi");
  // Three words or more in one name: the split is a guess, and the form shows it to check.
  is({ full_name: "Maria Teresa De Luca" }, "Maria Teresa De Luca", "Maria", "Teresa De Luca", true);
  is({ name: "Maria Teresa Rossi" }, "", "Maria", "Teresa Rossi", true);
  is({}, "Maria Teresa De Luca", "Maria", "Teresa De Luca", true);
  is({ given_name: "Maria", family_name: "De Luca" }, "Maria Teresa De Luca", "Maria", "Teresa De Luca", true);
  // What is not known stays empty, and the form asks for it.
  is({ full_name: "Luca" }, "Luca", "Luca", "");
  is({ given_name: "Luca", full_name: "lucab07" }, "", "Luca", "");
  is({}, null, "", "");
  is({ full_name: 42, given_name: null }, undefined, "", "");
  assert.equal(accountName({ full_name: `Luca ${"x".repeat(200)}` }).cognome.length, 80);
});

test("the year is read from the class", () => {
  assert.deepEqual(["4A", "4^ a", "IV B", "5", "3 C liceo"].map(annoDaClasse), [4, 4, 4, 5, 3]);
  assert.deepEqual(["2A", "A", "", "41", "scientifico"].map(annoDaClasse), [null, null, null, null, null]);
});

test("no page of the site links to the old form any more", () => {
  for (const file of ["components/site/school-note.tsx", "app/courses/AvvisoStudentiLicei.tsx", "app/member-portal/participant-space.tsx", "lib/eventi/licei-email.ts", "app/sitemap.ts"]) {
    assert.doesNotMatch(readFileSync(new URL(file, ROOT), "utf8"), /licei\/iscrizione/, file);
  }
});

/* ── The route ── */

let mock, route, user;
const body = { codice: "lic-abcd2345", nome: " Giulia ", cognome: "Verdi", classe: "4A", anno_corso: 4, accetta_dichiarazione: true };
const call = async (method, payload) => {
  const url = `http://site.test/api/eventi/licei/iscrizioni${method === "GET" ? `?codice=${payload}` : ""}`;
  const res = await route[method](new Request(url, method === "POST" ? { method, body: JSON.stringify(payload) } : {}));
  return { status: res.status, ...(await res.json()) };
};
const rows = () => mock.db.tables.licei_iscrizioni;

before(async () => {
  mock = createMock();
  await new Promise((r) => mock.server.listen(0, "127.0.0.1", r));
  process.env.NEXT_PUBLIC_SUPABASE_URL = `http://127.0.0.1:${mock.server.address().port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
  delete process.env.RESEND_API_KEY;
  const { createClient } = await import("@supabase/supabase-js");
  globalThis.__sessionClient = () => {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, "anon", { auth: { persistSession: false, autoRefreshToken: false } });
    client.auth.getUser = async () => ({ data: { user }, error: null });
    return client;
  };
  route = await import("../app/api/eventi/licei/iscrizioni/route.ts");
});
after(() => mock.server.close());
beforeEach(() => {
  for (const k of Object.keys(mock.db.tables)) mock.db.tables[k] = [];
  mock.db.users.length = 0;
  mock.db.tables.licei_config = [{ chiave: "stato_iscrizioni", valore: "aperte" }];
  mock.db.tables.licei_adesioni = [{ ...SCHOOL, user_id: "teacher", referente_email: "prof@scuola.it" }, { ...PENDING_SCHOOL }];
  user = mock.createUser({ email: "Giulia.Verdi@gmail.com", data: { full_name: "Giulia Verdi", consenso: { testo: CONSENT_TEXT, versioni: versioniInVigore() } }, confirmed: true });
});

test("the code shows the school", async () => {
  assert.deepEqual(await call("GET", SCHOOL.codice), { status: 200, istituto: SCHOOL.istituto_denominazione, comune: "Taranto" });
  assert.equal((await call("GET", "LIC-ZZZZ9999")).code, "codice_sconosciuto");
  assert.equal((await call("GET", PENDING_SCHOOL.codice)).code, "scuola_in_verifica");
});

test("joining writes the same row a teacher has always confirmed", async () => {
  assert.deepEqual(await call("POST", body), { status: 200, success: true, istituto: SCHOOL.istituto_denominazione });
  const [row] = rows();
  assert.equal(rows().length, 1);
  assert.equal(row.adesione_id, SCHOOL.id);
  assert.equal(row.user_id, user.id);
  assert.equal(row.email, "giulia.verdi@gmail.com");
  assert.deepEqual([row.nome, row.cognome, row.classe, row.anno_corso], ["Giulia", "Verdi", "4A", 4]);
  // Left to the database, which starts every registration as in_attesa.
  assert.equal(row.stato, "in_attesa");
  assert.equal(row.consenso_privacy, true);
  assert.ok(row.consenso_privacy_ts);
});

test("the request is saved in full, with the consent of the account and its versions", async () => {
  const [consent] = mock.db.tables.profiles[0].consensi;
  consent.ts = "2026-12-31T15:00:00.000Z";
  await call("POST", body);
  const { ts, versioni, ...rest } = rows()[0].dichiarazioni_testo;
  assert.deepEqual(rest, {
    iscrizione: "Chiedo di essere iscritto/a al percorso.",
    consenso_account: { testo: "I am at least 14 years old, I have read the privacy notice and I accept the rules.", ts: consent.ts, origine: "registrazione" },
    privacy: true,
    eta_14: true,
    regolamento: true,
    newsletter: null,
  });
  assert.equal(rows()[0].consenso_privacy_ts, consent.ts);
  assert.ok(Date.now() - Date.parse(ts) < 60_000);
  assert.deepEqual(versioni, { informativa_studenti: "2026-12-31-nuova-edizione", regolamento: "2026-12-31-nuova-edizione" });
});

test("the email is the one of the account, whatever is sent", async () => {
  await call("POST", { ...body, email: "someone.else@gmail.com" });
  assert.equal(rows()[0].email, "giulia.verdi@gmail.com");
});

test("nobody joins without an account, a consent or a class of years 3 to 5", async () => {
  for (const missing of ["accetta_dichiarazione", "classe", "nome", "cognome", "anno_corso"]) {
    assert.equal((await call("POST", { ...body, [missing]: undefined })).status, 400, missing);
  }
  assert.equal((await call("POST", { ...body, anno_corso: 2 })).status, 400);
  // The consent is a real true, and the fields of the old three boxes do not stand in for it.
  for (const no of [false, "true", 1, null]) assert.equal((await call("POST", { ...body, accetta_dichiarazione: no })).status, 400, String(no));
  assert.equal((await call("POST", { ...body, accetta_dichiarazione: undefined, consenso_privacy: true, dichiara_14_anni: true, accetta_regolamento: true })).status, 400);
  user = null;
  assert.deepEqual([(await call("POST", body)).status, (await call("GET", SCHOOL.codice)).status], [401, 401]);
  assert.equal(rows().length, 0);
});

test("nobody joins before the account has accepted the documents in force", async () => {
  const profile = mock.db.tables.profiles[0];
  const [good] = profile.consensi;
  for (const consensi of [[], null, [{ ...good, testo: "ok" }], [{ ...good, versioni: { ...good.versioni, regolamento: "2026-12-31" } }]]) {
    profile.consensi = consensi;
    const { status, code } = await call("POST", body);
    assert.deepEqual([status, code], [403, "consenso"], JSON.stringify(consensi));
  }
  assert.equal(rows().length, 0);
  profile.consensi = [{ ...good, versioni: { informativa_studenti: "old", regolamento: "old" } }, good];
  assert.equal((await call("POST", body)).status, 200);
});

test("the same account joins a school once", async () => {
  await call("POST", body);
  assert.equal((await call("POST", body)).code, "gia_iscritto");
  assert.equal(rows().length, 1);
});

test("closed registration stops students, and lets staff try", async () => {
  mock.db.tables.licei_config = [];
  assert.equal((await call("GET", SCHOOL.codice)).code, "chiuse");
  assert.equal((await call("POST", body)).code, "chiuse");
  mock.db.tables.profiles[0].partnership_level = "admin";
  assert.equal((await call("POST", body)).status, 200);
});

test("teachers, judges and members of the Foundation do not become students", async () => {
  const refused = async (why) => {
    assert.equal((await call("POST", body)).code, "altro_ruolo", why);
    assert.equal(rows().length, 0, why);
  };
  mock.db.tables.licei_adesioni[1].referente_email = "giulia.verdi@gmail.com";
  await refused("referente by email");
  mock.db.tables.licei_adesioni[1].referente_email = null;
  mock.db.tables.licei_docenti = [{ id: "d", user_id: user.id, email: "x@y.it", stato: "attivo" }];
  await refused("project teacher by account");
  mock.db.tables.licei_docenti = [];
  mock.db.tables.licei_commissari = [{ id: "c", user_id: user.id }];
  await refused("judge");
  mock.db.tables.licei_commissari = [];
  mock.db.tables.profiles[0].partnership_level = "member";
  await refused("member");
});
