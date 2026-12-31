// Run with: npm run test:portal   (node --test, Node 22.15+ for registerHooks)
//
// The forms as a person uses them, in a small DOM: without the box nobody
// registers, neither with the email nor with Google.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { Window } from "happy-dom";

const window = new Window({ url: "https://www.bioergotech.org/auth/sign-up" });
globalThis.self = window;
for (const k of ["window", "document", "HTMLElement", "Node", "MutationObserver"]) globalThis[k] = k === "window" ? window : window[k];
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
await import("./support/pages.mjs");
const { act, createElement: h } = await import("react");
const { createRoot } = await import("react-dom/client");
const { AppRouterContext } = (await import("next/dist/shared/lib/app-router-context.shared-runtime.js")).default;
const { SearchParamsContext } = (await import("next/dist/shared/lib/hooks-client-context.shared-runtime.js")).default;
const { SignUpForm } = await import("../components/sign-up-form.tsx");
const { LoginForm } = await import("../components/login-form.tsx");
const { ConsentStep } = await import("../app/auth/consent/consent-step.tsx");

const versions = { informativa_studenti: "v1", regolamento: "v2" };
const SHOWN = { testo: "I am at least 14 years old, I have read the privacy notice and I accept the rules.", versioni: versions };
let calls, root, page;

async function show(form) {
  await act(async () => root?.unmount());
  document.body.innerHTML = "<main></main>";
  page = document.querySelector("main");
  root = createRoot(page);
  const router = { push: (to) => calls.push(["push", to]), replace() {}, refresh() {}, prefetch() {} };
  await act(async () => root.render(h(AppRouterContext.Provider, { value: router }, h(SearchParamsContext.Provider, { value: new URLSearchParams() }, form))));
}
const box = () => page.querySelector('input[type="checkbox"]');
const button = (text) => [...page.querySelectorAll("button")].find((b) => b.textContent.includes(text));
const click = (el) => act(async () => el.click());
const submit = () => act(async () => page.querySelector("form").dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true })));
const type = (selector, value) =>
  act(async () => {
    const el = page.querySelector(selector);
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(el, value);
    el.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
const did = (name) => calls.filter(([x]) => x === name);
const cookie = (name) => {
  const value = document.cookie.split("; ").find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);
  return value ? decodeURIComponent(value) : null;
};

beforeEach(() => {
  calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push(["fetch", String(url), init?.body]);
    return new Response(JSON.stringify(String(url).includes("/settings") ? { external: { google: true } } : { exists: false }));
  };
  globalThis.__browserClient = () => ({
    auth: {
      signUp: async (x) => (calls.push(["signUp", x]), { data: { user: null, session: null }, error: null }),
      signInWithOAuth: async (x) => (calls.push(["google", x]), { error: null }),
    },
  });
});

test("registering with the email needs the box, and sends what was shown", async () => {
  await show(h(SignUpForm, { versions }));
  assert.equal(page.querySelectorAll('input[type="checkbox"]').length, 1);
  await type("#full-name", "Giulia Verdi");
  await type("#email", "giulia.verdi@gmail.com");
  await type("#password", "una-password-1");
  await type("#repeat-password", "una-password-1");
  await submit();
  assert.equal(did("signUp").length, 0);
  assert.match(page.querySelector('[role="alert"]').textContent, /Tick this box to continue/);
  assert.equal(document.activeElement, box());

  await click(box());
  assert.equal(page.querySelector('[role="alert"]'), null);
  await submit();
  assert.deepEqual(did("signUp")[0][1].options.data, { full_name: "Giulia Verdi", consenso: SHOWN });
  // The sentence on the page is the one that is saved.
  assert.equal(box().closest("label").textContent, SHOWN.testo);
});

test("on the sign-up page Google needs the box above it, and carries it along", async () => {
  await show(h(SignUpForm, { versions }));
  const google = button("Continue with Google");
  assert.ok(box().compareDocumentPosition(google) & window.Node.DOCUMENT_POSITION_FOLLOWING);
  await click(google);
  assert.deepEqual([did("google").length, did("fetch").length], [0, 0]);
  assert.match(page.querySelector('[role="alert"]').textContent, /Tick this box to continue/);
  assert.equal(cookie("oauth_consent"), null);

  await click(box());
  await click(google);
  assert.equal(did("google").length, 1);
  assert.deepEqual(JSON.parse(cookie("oauth_consent")), SHOWN);

  // Unticked again: stopped again.
  await show(h(SignUpForm, { versions }));
  await click(box());
  await click(box());
  await click(button("Continue with Google"));
  assert.equal(did("google").length, 1);
});

test("the sign-in page has no box, and forgets a consent left by someone else", async () => {
  document.cookie = "oauth_consent=x; Path=/";
  await show(h(LoginForm));
  assert.equal(box(), null);
  await click(button("Continue with Google"));
  assert.equal(did("google").length, 1);
  assert.equal(cookie("oauth_consent"), null);
});

test("the step at the first access does not go on without the box", async () => {
  await show(h(ConsentStep, { versions, returnTo: "/member-portal" }));
  await submit();
  assert.equal(did("fetch").length, 0);
  assert.match(page.querySelector('[role="alert"]').textContent, /Tick this box to continue/);
  await click(box());
  await submit();
  const [, url, body] = did("fetch")[0];
  assert.deepEqual([url, JSON.parse(body)], ["/api/auth/consent", SHOWN]);
});
