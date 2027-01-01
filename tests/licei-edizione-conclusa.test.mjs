// Run with: npm run test:licei   (node --test, Node 22.15+ for registerHooks)
//
// L'edizione 2026 e finita: quello che si vede dei due bandi prima di aprire il
// regolamento non annuncia piu le sue date, e le candidature startup sono chiuse.
import { beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { open, words } from "./support/pages.mjs";

const { default: Bando } = await import("../app/eventi/vivere-piu-a-lungo/bando/page.tsx");
const { default: Licei, metadata: metaLicei } = await import("../app/eventi/vivere-piu-a-lungo/licei/page.tsx");
const { CALENDARIO, FORZA_APERTURA, statoCandidature } = await import("../app/eventi/vivere-piu-a-lungo/bando/content.ts");
const { LICEI, SCADENZA_CONSEGNA_LABEL } = await import("../app/eventi/vivere-piu-a-lungo/licei/content.ts");
const { verificaFinestra } = await import("../lib/eventi/bando-server.ts");

const CONCLUSA = "Edizione 2026 conclusa · prossima edizione in arrivo";
let livello, config;
globalThis.__sessionClient = () => ({
  auth: { getUser: async () => ({ data: { user: livello ? { id: "u" } : null } }) },
  from: (tabella) => ({
    select: () =>
      tabella === "licei_config"
        ? Promise.resolve({ data: config, error: null })
        : { eq: () => ({ maybeSingle: async () => ({ data: { partnership_level: livello } }) }) },
  }),
});
beforeEach(() => {
  livello = null;
  config = [];
});

/** Solo la parte sempre visibile: quello che viene prima del regolamento chiuso. */
async function vista(page, query) {
  const { html } = await open(page, query);
  const i = html.indexOf('<details id="regolamento-completo"');
  assert.ok(i > 0);
  return { html, sopra: html.slice(0, i), testo: words(html.slice(0, i)) };
}

test("le candidature startup sono chiuse, per tutti tranne lo staff", () => {
  assert.equal(FORZA_APERTURA, false);
  assert.equal(statoCandidature(new Date("2026-12-31T12:00:00+01:00")), "chiuso");
  assert.equal(verificaFinestra(false).ok, false);
  assert.equal(verificaFinestra(true).ok, true);
});

test("il bando startup dice che l'edizione e conclusa, senza date", async () => {
  const { html, testo } = await vista(Bando);
  assert.ok(testo.includes(CONCLUSA));
  assert.match(testo, /Candidature chiuse/);
  assert.doesNotMatch(testo, /dicembre|ottobre|settembre|Candidature aperte|Candida il tuo progetto/);
  assert.doesNotMatch(html, /<form/);
});

test("lo staff prova ancora il modulo, e vede la stessa testata", async () => {
  livello = "admin";
  const { html, testo } = await vista(Bando);
  assert.match(html, /<form/);
  assert.match(html, /Anteprima/i);
  assert.ok(testo.includes(CONCLUSA));
});

test("la pagina dei licei racconta il 10 dicembre al passato", async () => {
  const { testo } = await vista(Licei);
  assert.ok(testo.includes(CONCLUSA));
  assert.ok(testo.includes("Il 10 dicembre 2026 i 10 progetti finalisti sono saliti sul palco del PalaMazzola, Taranto."));
  assert.equal(testo.split("dicembre").length - 1, 1);
});

test("la nuova edizione e aperta a tutta Italia, non solo a Taranto", async () => {
  const { html, testo } = await vista(Licei);
  assert.ok(testo.includes("Triennio, tutta Italia"));
  const tutto = words(html);
  assert.ok(tutto.includes("scuole secondarie di secondo grado di tutta Italia"));
  assert.doesNotMatch(tutto, /Taranto e provincia|secondo grado della provincia/);
  assert.match(metaLicei.description, /di tutta Italia/);
});

test("ci si iscrive ancora, e il codice della scuola resta nel link", async () => {
  const link = async (query) => /<a class="btn-primary[^"]*" href="([^"]+)">Iscriviti al percorso</.exec((await vista(Licei, query)).sopra)?.[1];
  assert.equal(await link(), "/join");
  assert.equal(await link({ code: "LIC-ABCD2345" }), "/join?code=LIC-ABCD2345");
  assert.equal(await link({ codice: "LIC-ABCD2345" }), "/join?code=LIC-ABCD2345");
});

test("attestati, email e documenti tengono le date vere", () => {
  assert.equal(LICEI.dataLabel, "Giovedì 10 dicembre 2026");
  assert.equal(SCADENZA_CONSEGNA_LABEL, "mercoledì 25 novembre 2026, ore 23:59");
  assert.equal(CALENDARIO.at(-1).data, "11 dicembre 2026, Teatro Fusco, Taranto");
});
