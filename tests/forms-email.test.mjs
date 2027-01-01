// Run with: npm run test:forms   (node --test, Node 22.15+ for registerHooks)
//
// The public forms answer truthfully about their emails. The API routes run
// for real, against the mock of Supabase; Resend is answered here.
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { open } from "./support/pages.mjs";
import { createMock } from "./support/supabase-mock.mjs";

const realFetch = globalThis.fetch;
const realError = console.error;
let mock, routes, sent, logged, answer;

const accepted = () => Response.json({ id: "email-1" });
// A refusal that is not retried, answered by Resend without an exception.
const refused = () => Response.json({ name: "validation_error", statusCode: 422, message: "refused" }, { status: 422 });

before(async () => {
  mock = createMock();
  await new Promise((r) => mock.server.listen(0, "127.0.0.1", r));
  process.env.NEXT_PUBLIC_SUPABASE_URL = `http://127.0.0.1:${mock.server.address().port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
  const { createClient } = await import("@supabase/supabase-js");
  globalThis.__sessionClient = () => {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, "anon", { auth: { persistSession: false, autoRefreshToken: false } });
    client.auth.getUser = async () => ({ data: { user: null }, error: null });
    return client;
  };
  globalThis.fetch = async (url, init) => {
    if (!String(url?.url ?? url).startsWith("https://api.resend.com/")) return realFetch(url, init);
    sent.push(JSON.parse(init.body));
    return answer(sent.length);
  };
  routes = {
    contact: await import("../app/api/contact/route.ts"),
    school: await import("../app/api/eventi/licei/adesioni/route.ts"),
    mentor: await import("../app/api/eventi/universita/mentor/route.ts"),
    navigator: await import("../app/api/navigator/submit/route.ts"),
  };
});
after(() => {
  mock.server.close();
  globalThis.fetch = realFetch;
  console.error = realError;
});
beforeEach(() => {
  for (const k of Object.keys(mock.db.tables)) mock.db.tables[k] = [];
  mock.db.users.length = 0;
  mock.db.tables.licei_config = [{ chiave: "stato_adesioni", valore: "aperte" }, { chiave: "conferma_adesioni", valore: "automatica" }];
  sent = [];
  logged = [];
  answer = accepted;
  console.error = (...x) => logged.push(x.map(String).join(" "));
  process.env.RESEND_API_KEY = "re_test";
});

const post = async (name, body) => {
  const res = await routes[name].POST(new Request("http://site.test/api", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));
  return { status: res.status, ...(await res.json()) };
};
const lost = () => logged.filter((l) => l.startsWith("{")).map((l) => JSON.parse(l)).filter((l) => l.event === "contact_message_not_delivered");

/* ── Contact, and the ambassador form behind it ── */

const MESSAGE = { name: "Ada Neri", email: "ada@example.com", organisation: "Lab", subject: "Ambassador Network, Asia", message: "Region: Asia\n\nHello" };

test("contact: an invalid request is a 400, with or without the key", async () => {
  for (const key of ["re_test", undefined]) {
    if (key) process.env.RESEND_API_KEY = key;
    else delete process.env.RESEND_API_KEY;
    for (const bad of ["not json", "null", {}, { ...MESSAGE, email: "ada" }, { ...MESSAGE, name: "  " }, { ...MESSAGE, message: 42 }, ...["name", "email", "subject", "message"].map((k) => ({ ...MESSAGE, [k]: undefined }))]) {
      assert.equal((await post("contact", bad)).status, 400, JSON.stringify(bad));
    }
  }
  assert.equal(sent.length, 0);
});

test("contact: a message that cannot be sent is logged whole, and the visitor gets the address", async () => {
  const failures = {
    "missing key": () => delete process.env.RESEND_API_KEY,
    refused: () => (answer = refused),
  };
  for (const [name, fail] of Object.entries(failures)) {
    logged = [];
    fail();
    const res = await post("contact", MESSAGE);
    assert.equal(res.status, 502, name);
    assert.match(res.error, /info@bioergotech\.org/);
    assert.equal(lost().length, 1, name);
    assert.deepEqual(lost()[0].submission, MESSAGE);
    assert.doesNotMatch(logged.join(), /re_test/);
    process.env.RESEND_API_KEY = "re_test";
  }
});

test("contact: once the staff have it, a failed auto-reply is not an error", async () => {
  assert.deepEqual(await post("contact", MESSAGE), { status: 200, success: true, confirmationSent: true });
  assert.equal(sent.length, 2);
  sent = [];
  answer = (n) => (n === 1 ? accepted() : refused());
  assert.deepEqual(await post("contact", MESSAGE), { status: 200, success: true, confirmationSent: false });
  assert.equal(lost().length, 0);
});

/* ── The saved forms: always a success, and true about the email ── */

const SCHOOL_FORM = {
  istituto_denominazione: "Liceo di prova", codice_meccanografico: "TAPS01000B", istituto_comune: "Taranto", istituto_provincia: "TA", istituto_email: "scuola@example.com",
  referente_nome: "Ada", referente_cognome: "Neri", referente_email: "ada@example.com", referente_telefono: "099123456", studenti_quarta: 20,
  impegno_referente: true, impegno_promozione: true, impegno_evento: true, impegno_consensi: true, dichiarazione_poteri: true, accetta_bando: true, consenso_privacy: true,
};
const MENTOR_FORM = async () => {
  const { AREE_DISCIPLINARI, DISPONIBILITA_MENTOR, RUOLI_MENTOR } = await import("../app/eventi/vivere-piu-a-lungo/universita/content.ts");
  return { nome: "Ada", cognome: "Neri", email: "ada@example.com", ruolo: RUOLI_MENTOR[0].value, organizzazione: "Lab", aree: [AREE_DISCIPLINARI[0].value], bio: "Ricerca.", disponibilita: DISPONIBILITA_MENTOR[0].value, linee_guida_accettate: true, consenso_privacy: true };
};
const NAVIGATOR_FORM = { organisation_name: "Lab", org_type: "ngo", region: "France", stage: "idea", interest_areas: ["other"], existing_support: "no", goals: ["funding"], email: "ada@example.com" };

const outcomes = {
  sent: () => {},
  "missing key": () => delete process.env.RESEND_API_KEY,
  refused: () => (answer = refused),
};
for (const [name, set] of Object.entries(outcomes)) {
  const ok = name === "sent";

  test(`school adhesion, email ${name}`, async () => {
    set();
    const res = await post("school", SCHOOL_FORM);
    assert.deepEqual([res.status, res.success, res.confermata, res.conferma, res.confermaAttivazione], [200, true, true, ok, ok]);
    assert.equal(mock.db.tables.licei_adesioni.length, 1);
  });

  test(`mentor application, email ${name}`, async () => {
    set();
    assert.deepEqual(await post("mentor", await MENTOR_FORM()), { status: 200, success: true, conferma: ok });
    assert.equal(mock.db.tables.universita_mentor.length, 1);
  });

  test(`funding navigator, email ${name}`, async () => {
    set();
    const res = await post("navigator", NAVIGATOR_FORM);
    assert.deepEqual([res.status, res.emailSent, res.eligible], [200, ok, []]);
    assert.equal(mock.db.tables.navigator_sessions.length, 1);
  });
}

test("school adhesion: the two emails are reported one by one", async () => {
  answer = (n) => (n === 1 ? accepted() : refused());
  const res = await post("school", SCHOOL_FORM);
  assert.deepEqual([res.conferma, res.confermaAttivazione], [true, false]);
});

test("funding navigator: a network failure does not lose the submission", async () => {
  answer = () => {
    throw new TypeError("fetch failed");
  };
  const res = await post("navigator", NAVIGATOR_FORM);
  assert.deepEqual([res.status, res.emailSent], [200, false]);
});

/* ── The address people try next to the list of mentors ── */

test("/mentors/candidatura leads to the mentor form", async () => {
  const { default: Page } = await import("../app/mentors/candidatura/page.tsx");
  assert.deepEqual(await open(Page), { redirect: "/eventi/vivere-piu-a-lungo/universita/mentor/candidatura" });
});
