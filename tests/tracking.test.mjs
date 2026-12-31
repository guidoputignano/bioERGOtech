// Run with: npm run test:tracking   (node --test, Node 22.15+ for registerHooks)
//
// Google Analytics and Google Ads, through the real cookie banner in a small
// DOM: nothing loads before consent, and what is queued is what gtag.js reads.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";

const window = new Window({ url: "https://www.bioergotech.org/" });
globalThis.self = window;
for (const k of ["window", "document", "localStorage", "HTMLElement", "Node", "Event", "MutationObserver"]) globalThis[k] = k === "window" ? window : window[k];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
await import("./support/pages.mjs");
const { act, createElement: h } = await import("react");
const { createRoot } = await import("react-dom/client");
const { default: CookieBanner } = await import("../components/cookie-banner.tsx");
const { EVENTO_APRI_COOKIE } = await import("../app/cookie-policy/content.ts");
const { GA_MEASUREMENT_ID: GA, GOOGLE_ADS_ID: ADS } = await import("../lib/tracking.ts");
const { gtag } = await import("../lib/gtag.ts");

const signals = (analytics, ads) => ({ analytics_storage: analytics, ad_storage: ads, ad_user_data: ads, ad_personalization: ads });
const DENIED = signals("denied", "denied");
const GRANTED = signals("granted", "granted");

let root;
beforeEach(async () => {
  await act(async () => root?.unmount());
  root = undefined;
  document.head.innerHTML = "";
  document.body.innerHTML = "<main></main>";
  localStorage.clear();
  delete window.gtag;
  delete window.dataLayer;
});

const script = () => document.getElementById("gtag-script");
const scriptLoaded = () => script().onload();
const queue = () => (window.dataLayer ?? []).map((entry) => [...entry]);
const calls = (name) => queue().filter(([command]) => command === name);
const configured = () => calls("config").map(([, id]) => id);

async function visit(path, stored) {
  window.happyDOM.setURL(`https://www.bioergotech.org${path}`);
  if (stored) localStorage.setItem("bioergotech_cookie_consent", JSON.stringify({ necessary: true, functional: false, ...stored }));
  root = createRoot(document.querySelector("main"));
  await act(async () => root.render(h(CookieBanner)));
}
async function choose(label) {
  await act(async () => window.dispatchEvent(new window.Event(EVENTO_APRI_COOKIE)));
  await act(async () => [...document.querySelectorAll("button")].find((b) => b.textContent === label).click());
}

test("the shim pushes an arguments object, not an Array", () => {
  window.dataLayer = [];
  gtag("config", "G-TEST", { a: 1 });
  const [entry] = window.dataLayer;
  assert.equal(Array.isArray(entry), false);
  assert.equal(Object.prototype.toString.call(entry), "[object Arguments]");
  assert.deepEqual([...entry], ["config", "G-TEST", { a: 1 }]);
});

test("nothing loads before consent, nor after a refusal", async () => {
  await visit("/");
  assert.equal(script(), null);
  assert.equal(window.dataLayer, undefined);
  await choose("Reject all");
  assert.equal(script(), null);
  assert.equal(window.dataLayer, undefined);
});

test("accepting: denied by default, then granted, then the two tags", async () => {
  await visit("/");
  await choose("Accept all");
  assert.ok(script());
  assert.equal(window.gtag, gtag);
  assert.deepEqual(queue().map(([command, what]) => (command === "consent" ? `${command} ${what}` : command)), ["consent default", "consent update", "js"]);
  assert.deepEqual(calls("consent").map(([, , s]) => s), [DENIED, GRANTED]);
  scriptLoaded();
  assert.deepEqual(configured(), [GA, ADS]);
  assert.ok(window.dataLayer.every((e) => Object.prototype.toString.call(e) === "[object Arguments]"));
});

test("analytics only: the advertising signals stay denied and Ads is not configured", async () => {
  await visit("/", { analytics: true, marketing: false });
  scriptLoaded();
  assert.deepEqual(calls("consent").at(-1), ["consent", "update", signals("granted", "denied")]);
  assert.deepEqual(configured(), [GA]);
});

test("revoking after the tag has loaded sends denied, and no new configuration", async () => {
  await visit("/", { analytics: true, marketing: true });
  scriptLoaded();
  await choose("Reject all");
  assert.deepEqual(calls("consent").at(-1), ["consent", "update", DENIED]);
  assert.deepEqual(configured(), [GA, ADS]);
});

test("course pages never grant or configure advertising", async () => {
  await visit("/courses", { analytics: true, marketing: true });
  scriptLoaded();
  assert.deepEqual(calls("consent").at(-1), ["consent", "update", signals("granted", "denied")]);
  assert.deepEqual(configured(), [GA]);
});

test("pages with a personal code in the address load no Google tag", async () => {
  await visit("/eventi/vivere-piu-a-lungo/biglietto/abc", { analytics: true, marketing: true });
  assert.equal(script(), null);
  assert.equal(window.dataLayer, undefined);
});

test("/navigator has no gtag of its own: its conversion call uses the one of the banner", async () => {
  const { readFileSync } = await import("node:fs");
  const source = readFileSync(new URL("../app/navigator/page.tsx", import.meta.url), "utf8");
  assert.match(source, /window\.gtag\("event", "conversion"/);
  assert.doesNotMatch(source, /function gtag|window\.gtag\s*=[^=]|dataLayer/);
});
