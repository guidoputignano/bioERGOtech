// Run with: npm run test:tracking   (node --test, Node 22.15+ for registerHooks)
//
// The helper of the conversion events and the sign_up of a new Google account:
// only with the analytics consent, never from the excluded pages, once.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";

const window = new Window({ url: "https://www.bioergotech.org/" });
globalThis.self = window;
for (const k of ["window", "document", "localStorage", "sessionStorage", "HTMLElement", "Node", "MutationObserver"]) globalThis[k] = k === "window" ? window : window[k];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const { open } = await import("./support/pages.mjs");
const { act, createElement: h, Fragment } = await import("react");
const { createRoot } = await import("react-dom/client");
const { PathnameContext } = (await import("next/dist/shared/lib/hooks-client-context.shared-runtime.js")).default;
const { eventPath, trackEvent } = await import("../lib/track-event.ts");
const { EVENTO_APRI_COOKIE } = await import("../app/cookie-policy/content.ts");
const { default: CookieBanner } = await import("../components/cookie-banner.tsx");
const { default: GoogleSignUpEvent } = await import("../components/google-sign-up-event.tsx");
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
  document.cookie = "new_google_sign_up=; Max-Age=0; Path=/";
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
  window.gtag = () => {
    throw new Error("blocked");
  };
  trackEvent("newsletter_signup");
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
const flag = (to = "/auth/join", created = CREATED) => (document.cookie = `new_google_sign_up=${encodeURIComponent(JSON.stringify({ at: created, to }))}; Path=/`);
// happy-dom keeps an expired cookie, without its value.
const flagged = () => /new_google_sign_up=./.test(document.cookie);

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
function scriptLoaded() {
  window.google_tag_manager = {};
  const script = document.getElementById("gtag-script");
  // The handlers in the order they were added, as in a browser: happy-dom runs onload last.
  const { onload } = script;
  script.onload = null;
  onload();
  script.dispatchEvent(new window.Event("load"));
}

test("a new Google account is counted once, after Analytics is configured", async () => {
  consent(true, true);
  flag();
  await visit("/auth/join?school=LIC-ABCD2345");
  assert.deepEqual(events(), []);
  assert.ok(flagged());
  scriptLoaded();
  assert.deepEqual(events(), [["sign_up", { method: "google", return_to: "/auth/join", page_location: `${SITE}/auth/join`, page_referrer: "", send_to: GA }]]);
  const order = window.dataLayer.map((e) => e[0]);
  assert.ok(order.indexOf("config") < order.indexOf("event"));
  assert.equal(flagged(), false);

  // A reload, and signing in again in the first minutes.
  for (const again of [() => {}, () => flag()]) {
    again();
    await visit("/member-portal");
    scriptLoaded();
    assert.deepEqual(events(), []);
    assert.equal(flagged(), false);
  }
  // Another account on the same computer counts.
  flag("/member-portal", CREATED + 1000);
  await visit("/member-portal");
  scriptLoaded();
  assert.equal(events().length, 1);
});

test("a page left before gtag.js has loaded does not lose the event", async () => {
  consent(true, false);
  flag();
  await visit("/auth/consent");
  await visit("/auth/join");
  scriptLoaded();
  assert.equal(events().length, 1);
});

test("Google without the analytics consent: nothing is sent, and a refusal removes the cookie", async () => {
  flag();
  await visit("/member-portal");
  assert.deepEqual([events(), flagged()], [[], true]);
  consent(false, true);
  await visit("/courses-partners");
  assert.deepEqual([events(), flagged()], [[], false]);
});

test("the consent given on the landing page counts from the next page, without a reload", async () => {
  flag();
  await visit("/member-portal");
  await act(async () => window.dispatchEvent(new window.Event(EVENTO_APRI_COOKIE)));
  await act(async () => [...document.querySelectorAll("button")].find((b) => b.textContent === "Accept all").click());
  scriptLoaded();
  assert.deepEqual(events(), []);
  await go("/courses");
  assert.deepEqual(events().map(([name]) => name), ["sign_up"]);
  await go("/member-portal");
  assert.equal(events().length, 1);
});

/* ── The callback ── */

async function back(user, next) {
  const set = [];
  globalThis.__cookies = { get: (k) => (k === "oauth_next" && next ? { value: next } : undefined), delete() {}, set: (...args) => set.push(args) };
  globalThis.__sessionClient = () => ({ auth: { exchangeCodeForSession: async () => ({ data: { user }, error: null }) } });
  const { redirect } = await open(() => callback({ url: `${SITE}/auth/callback?code=x` }));
  return { set, redirect };
}

test("the callback leaves the flag only for an account just made with Google", async () => {
  delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  const created_at = new Date().toISOString();
  const user = { id: "u", email: "ada@example.com", created_at, app_metadata: { provider: "google" }, user_metadata: {} };
  const next = "/auth/join?school=LIC-ABCD2345";
  const { set, redirect } = await back(user, next);
  assert.equal(set.length, 1);
  const [name, value, options] = set[0];
  assert.equal(name, "new_google_sign_up");
  assert.deepEqual(JSON.parse(value), { at: Date.parse(created_at), to: "/auth/join" });
  assert.deepEqual(options, { path: "/", maxAge: 600, sameSite: "lax", secure: true });
  assert.ok(redirect.includes("/auth/join"), redirect);

  assert.deepEqual((await back({ ...user, created_at: "2026-10-20T10:00:00Z" }, next)).set, []);
  assert.deepEqual((await back({ ...user, app_metadata: { provider: "email" } }, next)).set, []);
});
