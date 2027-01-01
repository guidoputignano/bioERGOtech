// Run with: npm run test:tracking   (node --test, Node 22.15+ for registerHooks)
//
// Each form sends its conversion event once when it succeeds, none when it
// fails, and never what the person wrote.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";

const window = new Window({ url: "https://www.bioergotech.org/" });
globalThis.self = window;
for (const k of ["window", "document", "localStorage", "sessionStorage", "HTMLElement", "Node", "MutationObserver"]) globalThis[k] = k === "window" ? window : window[k];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
await import("./support/pages.mjs");
const { act, createElement: h } = await import("react");
const { createRoot } = await import("react-dom/client");
const { AppRouterContext } = (await import("next/dist/shared/lib/app-router-context.shared-runtime.js")).default;
const { PathnameContext, SearchParamsContext } = (await import("next/dist/shared/lib/hooks-client-context.shared-runtime.js")).default;
const { SignUpForm } = await import("../components/sign-up-form.tsx");
const { JoinSchool } = await import("../app/auth/join/join-school.tsx");
const { AdesioneForm } = await import("../app/eventi/vivere-piu-a-lungo/licei/AdesioneForm.tsx");
const { MentorForm } = await import("../app/eventi/vivere-piu-a-lungo/universita/mentor/MentorForm.tsx");
const volontari = await import("../app/volontari/VolontariForm.tsx");
const VolontariForm = volontari.default ?? volontari.VolontariForm;
const { AmbassadorForm } = await import("../components/site/ambassador-form.tsx");
const { default: JoinUs } = await import("../app/join-us/page.tsx");
const { default: Contact } = await import("../app/contact/page.tsx");
const { default: NewsletterPopup } = await import("../components/newsletter-popup.tsx");

const CODE = "LIC-ABCD2345";
let root, page, sent, log, reply, signUp;
beforeEach(() => {
  sent = [];
  log = [];
  signUp = { data: { user: null, session: null }, error: null };
  localStorage.clear();
  localStorage.setItem("bioergotech_cookie_consent", JSON.stringify({ necessary: true, functional: false, analytics: true, marketing: false }));
  window.gtag = (command, name, params) => (sent.push([name, params]), log.push("event"));
  globalThis.fetch = async (url, init) => Response.json(...(init?.method === "POST" ? [reply.body, { status: reply.status ?? 200 }] : [{ exists: false, istituto: "Liceo di prova", comune: "Taranto" }]));
  globalThis.__browserClient = () => ({ auth: { getUser: async () => ({ data: { user: null } }), updateUser: async () => ({}), signUp: async () => signUp } });
});

async function show(element, search = "") {
  await act(async () => root?.unmount());
  document.body.innerHTML = "<main></main>";
  page = document.querySelector("main");
  root = createRoot(page);
  const router = { push: (to) => log.push(to), replace() {}, refresh() {}, prefetch() {} };
  const contexts = [[AppRouterContext, router], [SearchParamsContext, new URLSearchParams(search)], [PathnameContext, "/"]];
  await act(async () => root.render(contexts.reduce((child, [C, value]) => h(C.Provider, { value }, child), element)));
}
const button = (text) => [...page.querySelectorAll("button")].find((b) => b.textContent.trim().startsWith(text));
const click = (el) => act(async () => el.click());
const wait = (ms) => act(async () => new Promise((r) => setTimeout(r, ms)));
const submit = () => act(async () => page.querySelector("form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true })));
const type = (el, value) =>
  act(async () => {
    const kind = { INPUT: "HTMLInputElement", SELECT: "HTMLSelectElement", TEXTAREA: "HTMLTextAreaElement" }[el.tagName];
    Object.getOwnPropertyDescriptor(window[kind].prototype, "value").set.call(el, value);
    el.dispatchEvent(new window.Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
  });
const fill = async (values) => {
  for (const [selector, value] of Object.entries(values)) {
    const el = page.querySelector(selector);
    assert.ok(el, selector);
    await type(el, value);
  }
};
const tickAll = async () => {
  for (const box of page.querySelectorAll('input[type="checkbox"]')) if (!box.checked) await click(box);
};
const pick = (selector) => page.querySelectorAll(`${selector} option`)[1].value;

/** Refused first, then accepted: one event, with no parameter of its own. */
async function once(name, send, body = { success: true }) {
  reply = { status: 500, body: { error: "x" } };
  await send();
  assert.deepEqual(sent, [], `${name} on failure`);
  reply = { body };
  await send();
  assert.deepEqual(sent.map(([n]) => n), [name]);
  // Nothing beside what the helper adds to every event.
  assert.deepEqual(Object.keys(sent[0][1]).sort(), ["page_location", "page_referrer", "send_to"]);
  assert.doesNotMatch(JSON.stringify(sent), /Ada|Neri|example\.com|LIC-|Liceo/);
}

test("sign_up with the email", async () => {
  const send = async () => {
    await show(h(SignUpForm, { versions: { informativa_studenti: "v1", regolamento: "v2" } }), `returnTo=${encodeURIComponent(`/auth/join?school=${CODE}`)}`);
    await fill({ "#full-name": "Ada Neri", "#email": "ada@example.com", "#password": "una-password-1", "#repeat-password": "una-password-1" });
    await tickAll();
    await submit();
  };
  signUp = { data: {}, error: new Error("x") };
  await send();
  // An address already registered: Supabase answers as if it were new.
  signUp = { data: { user: { id: "u", identities: [] }, session: null }, error: null };
  globalThis.__browserClient = ((make) => () => ({ ...make(), from: () => ({ update: () => ({ eq: async () => ({}) }) }) }))(globalThis.__browserClient);
  await send();
  assert.deepEqual(sent, []);
  signUp = { data: { user: { id: "u", identities: [{}] }, session: null }, error: null };
  log = [];
  await send();
  assert.equal(sent.length, 1);
  assert.deepEqual([sent[0][0], sent[0][1].method, sent[0][1].return_to], ["sign_up", "email", "/auth/join"]);
  assert.doesNotMatch(JSON.stringify(sent), /Ada|example|LIC-/);
  assert.equal(log[0], "event");
  assert.match(log[1], /^\/auth\/sign-up-success/);
});

test("licei_student_joined", () =>
  once(
    "licei_student_joined",
    async () => {
      await show(h(JoinSchool, { code: CODE, name: { nome: "Ada", cognome: "Neri", guessed: false } }));
      await wait(300);
      await fill({ '[name="classe"]': "4A" });
      await tickAll();
      await submit();
    },
    { success: true, istituto: "Liceo di prova" },
  ));

const adhere = async () => {
  await show(h(AdesioneForm));
  await fill({ "#denominazione": "Liceo di prova", "#meccanografico": "TAPS01000B", "#comune": "Milano", "#provincia": "mi", "#email_istituto": "scuola@example.com" });
  await click(button("Avanti"));
  await fill({ "#ref_nome": "Ada", "#ref_cognome": "Neri", "#ref_email": "ada@example.com", "#ref_telefono": "099123456", "#anno_4": "20" });
  await click(button("Avanti"));
  await tickAll();
  await submit();
};
test("licei_school_adhesion, only for a new one", async () => {
  reply = { body: { success: true, codice: CODE, aggiornata: true } };
  await adhere();
  assert.match(page.textContent, /Adesione aggiornata/);
  await once("licei_school_adhesion", adhere, { success: true, codice: CODE, aggiornata: false });
});

test("mentor_application", () =>
  once("mentor_application", async () => {
    await show(h(MentorForm));
    await fill({ "#mn-nome": "Ada", "#mn-cognome": "Neri", "#mn-email": "ada@example.com", "#mn-ruolo": pick("#mn-ruolo"), "#mn-organizzazione": "Lab", "#mn-bio": "Ricerca.", "#mn-disponibilita": pick("#mn-disponibilita") });
    await click(page.querySelector("button[aria-pressed]"));
    await tickAll();
    await submit();
  }));

test("volunteer_application", () =>
  once("volunteer_application", async () => {
    await show(h(VolontariForm, { origine: "sito" }));
    await fill({ "#vo-nome": "Ada", "#vo-cognome": "Neri", "#vo-email": "ada@example.com" });
    for (const el of page.querySelectorAll("select")) await type(el, el.querySelectorAll("option")[1].value);
    for (const el of page.querySelectorAll("textarea")) await type(el, "Vorrei dare una mano agli eventi.");
    await click(page.querySelector('input[type="radio"]'));
    await tickAll();
    await submit();
  }));

test("ambassador_application", () =>
  once("ambassador_application", async () => {
    await show(h(AmbassadorForm));
    await fill({ "#ambassador-name": "Ada Neri", "#ambassador-email": "ada@example.com", "#ambassador-region": pick("#ambassador-region"), "#ambassador-profile": pick("#ambassador-profile"), "#ambassador-message": "I know many people in my region." });
    await submit();
  }));

test("contact_form_submitted, before leaving the page", async () => {
  await once("contact_form_submitted", async () => {
    await show(h(Contact));
    await fill({ '[name="name"]': "Ada Neri", '[name="email"]': "ada@example.com", '[name="subject"]': "General Enquiry", '[name="message"]': "A question about your programmes." });
    await click(button("Send Message"));
  });
  assert.deepEqual(log, ["event", "/contact/thank-you"]);
});

test("newsletter_signup", () =>
  once("newsletter_signup", async () => {
    localStorage.removeItem("newsletter_popup_shown");
    await show(h(NewsletterPopup));
    await wait(4100);
    await fill({ 'input[type="email"]': "ada@example.com" });
    await tickAll();
    await click(button("Subscribe"));
  }));

test("partner_application", () =>
  once("partner_application", async () => {
    await show(h(JoinUs));
    // Each step only shows once the one before is complete.
    await click(page.querySelector("#apply button[type=button]"));
    for (let step = 0; step < 4; step++) {
      // Twice: the details of an organisation show after its name.
      for (let k = 0; k < 2; k++) {
        for (const el of page.querySelectorAll("#apply input, #apply textarea")) if (!el.value) await type(el, el.type === "email" ? "ada@example.com" : "Ada Neri");
        for (const el of page.querySelectorAll("#apply select")) if (!el.value) await type(el, el.querySelectorAll("option")[1].value);
      }
      if (step === 3) await click(page.querySelector('#apply button[aria-pressed="false"]'));
      await click(button("Continue"));
    }
    await click(button("Submit"));
  }));
