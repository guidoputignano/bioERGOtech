// Run with: npm run test:forms   (node --test, Node 22.15+ for registerHooks)
//
// The forms as a person uses them, in a small DOM: the last screen says that an
// email was sent only when the server says so.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { Window } from "happy-dom";

const window = new Window({ url: "https://www.bioergotech.org/" });
globalThis.self = window;
for (const k of ["window", "document", "HTMLElement", "Node", "MutationObserver"]) globalThis[k] = k === "window" ? window : window[k];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
await import("./support/pages.mjs");
const { act, createElement: h } = await import("react");
const { createRoot } = await import("react-dom/client");
const { AppRouterContext } = (await import("next/dist/shared/lib/app-router-context.shared-runtime.js")).default;
const forms = "../app/eventi/vivere-piu-a-lungo";
const load = async (path) => {
  const m = await import(path);
  return m.default ?? Object.values(m).find((x) => typeof x === "function");
};
const AdesioneForm = await load(`${forms}/licei/AdesioneForm.tsx`);
const MentorForm = await load(`${forms}/universita/mentor/MentorForm.tsx`);
const NavigatorPage = await load("../app/navigator/page.tsx");
const { AmbassadorForm } = await import("../components/site/ambassador-form.tsx");

globalThis.__browserClient = () => ({ auth: { getUser: async () => ({ data: { user: null } }) } });
let root, page, reply, posted;
beforeEach(() => {
  posted = [];
  globalThis.fetch = async (url, init) => {
    posted.push([String(url), JSON.parse(init.body)]);
    return Response.json(reply.body, { status: reply.status ?? 200 });
  };
});

async function show(form) {
  await act(async () => root?.unmount());
  document.body.innerHTML = "<main></main>";
  page = document.querySelector("main");
  root = createRoot(page);
  const router = { push() {}, replace() {}, refresh() {}, prefetch() {} };
  await act(async () => root.render(h(AppRouterContext.Provider, { value: router }, h(form))));
}
const button = (text) => [...page.querySelectorAll("button")].find((b) => b.textContent.includes(text));
const click = (el) => act(async () => el.click());
const submit = () => act(async () => page.querySelector("form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true })));
const type = (selector, value) =>
  act(async () => {
    const el = page.querySelector(selector);
    assert.ok(el, selector);
    const kind = { INPUT: "HTMLInputElement", SELECT: "HTMLSelectElement", TEXTAREA: "HTMLTextAreaElement" }[el.tagName];
    Object.getOwnPropertyDescriptor(window[kind].prototype, "value").set.call(el, value);
    el.dispatchEvent(new window.Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  });
const fill = async (values) => {
  for (const [selector, value] of Object.entries(values)) await type(selector, value);
};
const tickAll = async () => {
  for (const box of page.querySelectorAll('input[type="checkbox"]')) if (!box.checked) await click(box);
};
const pick = (selector) => page.querySelectorAll(`${selector} option`)[1].value;
const text = () => page.textContent.replace(/\s+/g, " ");

/* ── School adhesion ── */

async function adhere(body) {
  posted = [];
  reply = { body: { success: true, codice: "LIC-ABCD2345", aggiornata: false, ...body } };
  await show(AdesioneForm);
  await fill({ "#denominazione": "Liceo di prova", "#meccanografico": "TAPS01000B", "#comune": "Milano", "#provincia": "mi", "#email_istituto": "scuola@example.com" });
  await click(button("Avanti"));
  await fill({ "#ref_nome": "Ada", "#ref_cognome": "Neri", "#ref_email": "ada@example.com", "#ref_telefono": "099123456", "#anno_4": "20" });
  await click(button("Avanti"));
  await tickAll();
  await submit();
  assert.equal(posted.length, 1, text());
  assert.match(text(), /LIC-ABCD2345/);
}

test("school adhesion: the email is mentioned only when it was sent", async () => {
  await adhere({ confermata: true, conferma: true, confermaAttivazione: true });
  assert.match(text(), /Le abbiamo inviato un'email di conferma.*nella seconda email trova il link/);
  await adhere({ confermata: true, conferma: false, confermaAttivazione: false });
  assert.match(text(), /La conferma per email non è partita/);
  assert.doesNotMatch(text(), /abbiamo inviato|seconda email/);
  await adhere({ confermata: true, conferma: true, confermaAttivazione: false });
  assert.match(text(), /abbiamo inviato.*L'email con il link di iscrizione per gli studenti non è partita/);
  await adhere({ confermata: true, conferma: false, confermaAttivazione: true });
  assert.match(text(), /non è partita.*nell'email che le abbiamo inviato trova il link/);
  await adhere({ confermata: false, conferma: false, confermaAttivazione: false });
  assert.match(text(), /non è partita.*Verifichiamo l'adesione/);
});

/* ── Mentor application ── */

test("mentor application: the email is mentioned only when it was sent", async () => {
  for (const conferma of [true, false]) {
    reply = { body: { success: true, conferma } };
    await show(MentorForm);
    await fill({ "#mn-nome": "Ada", "#mn-cognome": "Neri", "#mn-email": "ada@example.com", "#mn-ruolo": pick("#mn-ruolo"), "#mn-organizzazione": "Lab", "#mn-bio": "Ricerca.", "#mn-disponibilita": pick("#mn-disponibilita") });
    await click(page.querySelector("button[aria-pressed]"));
    await tickAll();
    await submit();
    assert.match(text(), /Candidatura ricevuta/);
    assert.equal(/Le abbiamo mandato una email di conferma/.test(text()), conferma);
    assert.equal(/La conferma per email non è partita/.test(text()), !conferma);
  }
});

/* ── Funding navigator ── */

test("funding navigator: a copy is mentioned only when it was sent", async () => {
  const scheme = { scheme_name: "Scheme", scheme_description: "For everyone, Open." };
  for (const emailSent of [true, false]) {
    for (const eligible of [[scheme], []]) {
      reply = { body: { eligible, emailSent } };
      await show(NavigatorPage);
      for (let step = 0; step < 12 && posted.length === 0; step++) {
        const next = button("Next →") ?? button("See my results");
        if (page.querySelector("input")) await type("input", page.querySelector('input[type="email"]') ? "ada@example.com" : "Lab");
        else if (page.querySelector("select")) await type("select", "France");
        else await click([...page.querySelectorAll("button")].find((b) => !b.textContent.includes("←") && b !== next));
        await click(button("Next →") ?? button("See my results"));
      }
      assert.match(text(), eligible.length ? /1 scheme matched/ : /No exact match/);
      assert.equal(/sent a copy|email we just sent/.test(text()), emailSent, text());
      assert.equal(/could not email you a copy/.test(text()), !emailSent);
      posted = [];
    }
  }
});

/* ── Ambassador, through /api/contact ── */

test("ambassador: an error keeps the answers and gives the address", async () => {
  const apply = async (r) => {
    reply = r;
    await show(AmbassadorForm);
    await fill({ "#ambassador-name": "Ada Neri", "#ambassador-email": "ada@example.com", "#ambassador-region": pick("#ambassador-region"), "#ambassador-profile": pick("#ambassador-profile"), "#ambassador-message": "I know many people in my region." });
    await submit();
  };
  await apply({ status: 502, body: { error: "x" } });
  assert.match(page.querySelector('[role="alert"]').textContent, /could not be sent.*info@bioergotech\.org/);
  assert.equal(page.querySelector("#ambassador-name").value, "Ada Neri");
  await apply({ body: { success: true, confirmationSent: true } });
  assert.match(text(), /A confirmation is on its way to ada@example\.com/);
  await apply({ body: { success: true, confirmationSent: false } });
  assert.match(text(), /Application sent\. The confirmation email could not be sent/);
});

test("partner application: nobody is subscribed to the newsletter by default", () => {
  assert.match(readFileSync(new URL("../app/join-us/page.tsx", import.meta.url), "utf8"), /^ {2}newsletter_consent: false,$/m);
});
