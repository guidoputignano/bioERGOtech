// Run with: npm run test:tracking   (node --test, Node 22.15+ for registerHooks)
//
// The helper of the conversion events and the sign_up of a new Google account:
// only with the analytics consent, never from the excluded pages, once.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";

const window = new Window({ url: "https://www.bioergotech.org/" });
globalThis.self = window;
for (const k of ["window", "document", "localStorage", "sessionStorage", "HTMLElement", "Node", "Event", "MutationObserver"]) globalThis[k] = k === "window" ? window : window[k];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { open } = await import("./support/pages.mjs");
const { act, createElement: h, Fragment } = await import("react");
const { createRoot } = await import("react-dom/client");
const { PathnameContext } = (await import("next/dist/shared/lib/hooks-client-context.shared-runtime.js")).default;
const { eventPath, trackEvent } = await import("../lib/track-event.ts");
const { EVENTO_APRI_COOKIE } = await import("../app/cookie-policy/content.ts");
const { default: CookieBanner } = await import("../components/cookie-banner.tsx");
const { default: GoogleSignUpEvent } = await import("../components/google-sign-up-event.tsx");
const { withNewSignUp } = await import("../lib/auth/google.ts");
const { GET: callback } = await import("../app/auth/callback/route.ts");
const { GA_MEASUREMENT_ID: GA } = await import("../lib/tracking.ts");

const SITE = "https://www.bioergotech.org";
let root, sent;
const at = (path) => window.happyDOM.setURL(`${SITE}${path}`);
const consent = (analytics, marketing) => localStorage.setItem("bioergotech_cookie_consent", JSON.stringify({ necessary: true, functional: false, analytics, marketing }));
const events = () => (window.dataLayer ?? []).map((e) => [...e]).filter(([command]) => command === "event").map(([, name, params]) => [name, params]);

beforeEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  document.head.innerHTML = "";
  document.body.innerHTML = "<main></main>";
  localStorage.clear();
  sessionStorage.clear();
  delete window.dataLayer;
  delete window.google_tag_manager;
  sent = [];
  window.gtag = (...args) => sent.push(args);
  at("/");
});

/* ── The helper ── */

test("with the analytics consent the event goes to Analytics only, without the query of the page", () => {
  consent(true, true);
  at("/auth/join?school=LIC-ABCD2345");
  trackEvent("sign_up", { method: "email", return_to: "/auth/join" });
  assert.deepEqual(sent, [["event", "sign_up", { method: "email", return_to: "/auth/join", page_location: `${SITE}/auth/join`, page_referrer: "", send_to: GA }]]);
});

test("no event without the analytics consent, even when gtag is there", () => {
  trackEvent("newsletter_signup");
  consent(false, true);
  trackEvent("newsletter_signup");
  consent(false, false);
  trackEvent("newsletter_signup");
  localStorage.setItem("bioergotech_cookie_consent", "not json");
  trackEvent("newsletter_signup");
  assert.deepEqual(sent, []);
});

test("no event from the pages without Analytics, one from the pages without Ads", () => {
  consent(true, true);
  for (const path of ["biglietto/abc", "classe/abc", "licei/questionario", "licei/sondaggio"]) {
    at(`/eventi/vivere-piu-a-lungo/${path}`);
    trackEvent("newsletter_signup");
  }
  assert.deepEqual(sent, []);
  at("/eventi/vivere-piu-a-lungo/licei/adesione-scuola");
  trackEvent("licei_school_adhesion");
  assert.equal(sent.length, 1);
});

test("the helper never throws", () => {
  consent(true, true);
  delete window.gtag;
  trackEvent("newsletter_signup");
  Object.defineProperty(document, "referrer", { configurable: true, get: () => { throw new Error("blocked"); } });
  window.gtag = (...args) => sent.push(args);
  trackEvent("newsletter_signup");
  delete document.referrer;
  assert.deepEqual(sent, []);
  window.gtag = () => {
    throw new Error("blocked");
  };
  trackEvent("newsletter_signup");
});

test("the personal codes in an address stay out of the page and of the referrer", () => {
  consent(true, true);
  const from = (referrer) => {
    Object.defineProperty(document, "referrer", { configurable: true, value: referrer });
    sent = [];
    trackEvent("newsletter_signup");
    delete document.referrer;
    return sent[0][2].page_referrer;
  };
  const event = "/eventi/vivere-piu-a-lungo";
  for (const page of [`${event}/biglietto`, `${event}/classe`, `${event}/licei/questionario`, `${event}/licei/sondaggio`, "/verify"]) {
    assert.equal(from(`${SITE}${page}/SECRET?x=SECRET#SECRET`), SITE + page);
  }
  assert.equal(from(`${SITE}/auth/join?school=LIC-ABCD2345`), `${SITE}/auth/join`);
  assert.equal(from(`${SITE}${event}/classi`), `${SITE}${event}/classi`);
  at("/verify/SECRET");
  from("");
  assert.equal(sent[0][2].page_location, `${SITE}/verify`);
});

test("before gtag.js has loaded the event waits, and follows a refusal in the meantime", () => {
  consent(true, false);
  const script = document.head.appendChild(document.createElement("script"));
  script.id = "gtag-script";
  at("/contact");
  trackEvent("contact_form_submitted");
  at("/contact/thank-you");
  assert.deepEqual(sent, []);
  script.dispatchEvent(new window.Event("load"));
  script.dispatchEvent(new window.Event("load"));
  assert.equal(sent.length, 1);
  assert.equal(sent[0][2].page_location, `${SITE}/contact`);

  trackEvent("newsletter_signup");
  consent(false, false);
  script.dispatchEvent(new window.Event("load"));
  assert.equal(sent.length, 1);
});

test("return_to is one of the known addresses, never a copy of what was asked", () => {
  const cases = {
    "/auth/join?school=LIC-ABCD2345": "/auth/join",
    "/courses/agentic-ai/lesson/1-1": "/courses/agentic-ai",
    "/eventi/vivere-piu-a-lungo/licei/studente#token": "/eventi/vivere-piu-a-lungo/licei/studente",
    "/eventi/vivere-piu-a-lungo/biglietto/SECRET": "/eventi/vivere-piu-a-lungo",
    "/eventi/vivere-piu-a-lungo/licei/questionario?t=SECRET": "/eventi/vivere-piu-a-lungo/licei",
    "/ada@example.com": "/other",
    "/coursesada": "/other",
    "https://evil.example/x": "/member-portal",
    "//evil.example": "/member-portal",
  };
  for (const [asked, expected] of Object.entries(cases)) assert.equal(eventPath(asked), expected, asked);
  assert.equal(eventPath(null), "/member-portal");
});

/* ── A new account with Google ── */

const CREATED = Date.now() - 2000;
const JOIN = "/auth/join?school=LIC-ABCD2345";
const consentStep = (next) => `/auth/consent?returnTo=${encodeURIComponent(next)}`;
const address = () => window.location.href.slice(SITE.length);
const names = () => events().map(([name]) => name);
/** Nothing of the flag left in the browser. */
const nothingStored = () => assert.deepEqual([sessionStorage.length, document.cookie.includes("sign_up")], [0, false]);

/** The page as in the layout: the banner, then the event. A new `visit` is a full load. */
async function visit(path) {
  await act(async () => root?.unmount());
  document.head.innerHTML = "";
  delete window.gtag;
  delete window.google_tag_manager;
  delete window.dataLayer;
  root = createRoot(document.querySelector("main"));
  await go(path);
}
async function go(path) {
  at(path);
  await act(async () => root.render(h(PathnameContext.Provider, { value: path.split("?")[0] }, h(Fragment, null, h(CookieBanner), h(GoogleSignUpEvent)))));
}
async function choose(label) {
  await act(async () => window.dispatchEvent(new window.Event(EVENTO_APRI_COOKIE)));
  await act(async () => [...document.querySelectorAll("button")].find((b) => b.textContent === label).click());
}
function scriptLoaded() {
  window.google_tag_manager = {};
  const script = document.getElementById("gtag-script");
  // The handlers in the order they were added, as in a browser: happy-dom runs onload last.
  const { onload } = script;
  script.onload = null;
  onload();
  script.dispatchEvent(new window.Event("load"));
}

test("a new Google account is counted once, after Analytics is configured, with a clean address", async () => {
  consent(true, true);
  await visit(withNewSignUp(JOIN, CREATED));
  assert.equal(address(), JOIN);
  assert.deepEqual(events(), []);
  scriptLoaded();
  assert.deepEqual(events(), [["sign_up", { method: "google", return_to: "/auth/join", page_location: `${SITE}/auth/join`, page_referrer: "", send_to: GA }]]);
  const order = window.dataLayer.map((e) => e[0]);
  assert.ok(order.indexOf("config") < order.indexOf("event"));

  // A reload, and signing in again in the first minutes.
  for (const path of [JOIN, withNewSignUp("/member-portal", CREATED)]) {
    await visit(path);
    scriptLoaded();
    assert.deepEqual(events(), []);
  }
  // Another account on the same computer counts.
  await visit(withNewSignUp("/member-portal", CREATED + 1000));
  scriptLoaded();
  assert.deepEqual(names(), ["sign_up"]);
});

test("a page left before gtag.js has loaded does not lose the event", async () => {
  consent(true, false);
  await visit(withNewSignUp("/courses", CREATED));
  await visit("/member-portal");
  scriptLoaded();
  assert.equal(events()[0][1].return_to, "/courses");
});

test("without an answer nothing is stored, and accepting on the landing page sends the event there", async () => {
  await visit(withNewSignUp("/member-portal", CREATED));
  assert.equal(address(), "/member-portal");
  nothingStored();
  await choose("Accept all");
  assert.deepEqual(events(), []);
  scriptLoaded();
  assert.deepEqual(names(), ["sign_up"]);
  await go("/courses");
  await choose("Accept all");
  assert.deepEqual(names(), ["sign_up"]);
});

test("a refusal, before or on the landing page, stores and sends nothing", async () => {
  await visit(withNewSignUp("/member-portal", CREATED));
  await choose("Reject all");
  nothingStored();
  await choose("Accept all");
  scriptLoaded();
  assert.deepEqual(events(), []);

  consent(false, true);
  await visit(withNewSignUp("/partner-with-us", CREATED));
  assert.equal(address(), "/partner-with-us");
  scriptLoaded();
  assert.deepEqual(events(), []);
  nothingStored();
});

test("through the consent step: counted there, and not again on the next page", async () => {
  consent(true, false);
  const next = withNewSignUp(JOIN, CREATED);
  await visit(consentStep(next));
  assert.doesNotMatch(address(), /google_sign_up/);
  assert.equal(new URL(window.location.href).searchParams.get("returnTo"), JOIN);
  scriptLoaded();
  assert.equal(events()[0][1].return_to, "/auth/join");
  await visit(next);
  scriptLoaded();
  assert.deepEqual(events(), []);
});

test("through the consent step without an answer to the banner: counted on the next page", async () => {
  const next = withNewSignUp(JOIN, CREATED);
  await visit(consentStep(next));
  nothingStored();
  await visit(next);
  nothingStored();
  await choose("Accept all");
  scriptLoaded();
  assert.deepEqual(names(), ["sign_up"]);
});

test("an old or invented flag is not a registration", async () => {
  consent(true, false);
  for (const value of [CREATED - 2 * 60 * 60 * 1000, "x", ""]) {
    await visit(`/courses?google_sign_up=${value}`);
    assert.equal(address(), "/courses");
    scriptLoaded();
    assert.deepEqual(events(), []);
  }
});

/* ── The callback ── */

async function back(user, next) {
  const set = [];
  globalThis.__cookies = { get: (k) => (k === "oauth_next" && next ? { value: next } : undefined), delete() {}, set: (...args) => set.push(args) };
  globalThis.__sessionClient = () => ({ auth: { exchangeCodeForSession: async () => ({ data: { user }, error: null }) } });
  const { redirect } = await open(() => callback({ url: `${SITE}/auth/callback?code=x` }));
  assert.deepEqual(set, []);
  return redirect;
}

// Through the consent step: tests/account-consent.test.mjs.
test("the callback flags only an account just made with Google, and stores nothing", async () => {
  const created_at = new Date().toISOString();
  const user = { id: "u", email: "ada@example.com", created_at, app_metadata: { provider: "google" }, user_metadata: {} };
  const flagged = withNewSignUp(JOIN, Date.parse(created_at));
  assert.equal(flagged, `${JOIN}&google_sign_up=${Date.parse(created_at)}`);
  assert.equal(await back(user, JOIN), flagged);
  assert.equal(await back({ ...user, created_at: "2026-10-20T10:00:00Z" }, JOIN), JOIN);
  assert.equal(await back({ ...user, app_metadata: { provider: "email" } }, JOIN), JOIN);
});
