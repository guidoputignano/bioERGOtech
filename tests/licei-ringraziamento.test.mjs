// Il ringraziamento dopo l'evento agli studenti del percorso dei licei: il
// testo, chi riceve la parte sui volontari e il PDF del riepilogo. Dati finti.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import {
  CHIAVE_AVVISO_RINGRAZIAMENTO,
  CHIAVE_ESITO_AVVISO_RINGRAZIAMENTO,
  RINGRAZIAMENTO_OGGETTO,
  RINGRAZIAMENTO_PDF_PATH,
  RINGRAZIAMENTO_TESTO,
  conVolontari,
  contaConVolontari,
  insiemeConsensi,
  mailtoConOggetto,
} from "../lib/eventi/licei-ringraziamento.ts";

const tuttiITesti = () =>
  [RINGRAZIAMENTO_OGGETTO, ...Object.values(RINGRAZIAMENTO_TESTO).flat()].filter((x) => typeof x === "string");

test("niente trattini lunghi né medi nel testo e nell'oggetto", () => {
  for (const t of tuttiITesti()) {
    assert.doesNotMatch(t, /[–—]/, t);
  }
});

test("i numeri del questionario sono quelli dell'esportazione e del PDF", () => {
  const T = RINGRAZIAMENTO_TESTO;
  assert.match(T.questionario, /hanno risposto 84 studenti, circa uno su quattro tra quelli delle squadre, e 14 docenti/);
  assert.equal(T.punti.length, 3);
  assert.match(T.punti[0], /4,2 su 5, e 74 su 84 gli hanno dato 4 o 5;$/);
  assert.match(T.punti[1], /8,4 su 10;$/);
  assert.match(T.punti[2], /4,6 su 5, e 10 su 14 .*\(gli altri 4 rispondono «forse»\)\.$/);
});

test("il testo non chiede l'età e non parla di allegati", () => {
  for (const t of tuttiITesti()) {
    assert.doesNotMatch(t, /18 anni|maggiorenn/i, t);
    assert.doesNotMatch(t, /allegat/i, t);
  }
});

test("la parte sui volontari solo a chi ha scelto le future iniziative, senza badare a maiuscole e spazi", () => {
  const consensi = insiemeConsensi([" Maria@Example.org ", "luca@example.org", "", null, undefined]);
  assert.equal(consensi.size, 2);
  assert.equal(conVolontari({ email: "maria@example.org" }, consensi), true);
  assert.equal(conVolontari({ email: "LUCA@example.org" }, consensi), true);
  assert.equal(conVolontari({ email: "anna@example.org" }, consensi), false);
  assert.equal(conVolontari({ email: "" }, consensi), false);
  assert.equal(
    contaConVolontari([{ email: "maria@example.org" }, { email: "anna@example.org" }, { email: "Luca@Example.org" }], consensi),
    2,
  );
  assert.equal(contaConVolontari([{ email: "maria@example.org" }], new Set()), 0);
});

test("i link per scriverci hanno l'oggetto già scritto", () => {
  assert.equal(
    mailtoConOggetto("info@bioergotech.org", RINGRAZIAMENTO_TESTO.parereOggetto),
    "mailto:info@bioergotech.org?subject=Call%20sul%20progetto",
  );
  assert.equal(
    mailtoConOggetto("info@bioergotech.org", RINGRAZIAMENTO_TESTO.volontariOggetto),
    "mailto:info@bioergotech.org?subject=Volontari",
  );
  assert.match(RINGRAZIAMENTO_TESTO.parereDopo, /«Call sul progetto»/);
  assert.match(RINGRAZIAMENTO_TESTO.volontariDopo, /«Volontari»/);
});

test("la parte sui volontari dice perché arriva e come revocare la scelta", () => {
  assert.match(RINGRAZIAMENTO_TESTO.revoca, /newsletter e informazioni su future iniziative/);
  assert.match(RINGRAZIAMENTO_TESTO.revoca, /revocare la scelta/);
  assert.equal(
    mailtoConOggetto("info@bioergotech.org", RINGRAZIAMENTO_TESTO.revocaOggetto),
    "mailto:info@bioergotech.org?subject=Revoca%20newsletter",
  );
});

test("il PDF del riepilogo è nel sito, ed è un PDF leggero", () => {
  const file = new URL(`../public${RINGRAZIAMENTO_PDF_PATH}`, import.meta.url);
  assert.ok(existsSync(file), `manca public${RINGRAZIAMENTO_PDF_PATH}`);
  const byte = readFileSync(file);
  assert.equal(byte.subarray(0, 5).toString("latin1"), "%PDF-");
  assert.ok(byte.length < 1_000_000, "sotto 1 MB");
});

test("le chiavi sono nuove e non si confondono con quelle degli altri avvisi", () => {
  assert.match(CHIAVE_AVVISO_RINGRAZIAMENTO, /^avviso_ringraziamento_studenti_inviato_at$/);
  assert.match(CHIAVE_ESITO_AVVISO_RINGRAZIAMENTO, /^avviso_ringraziamento_studenti_esito$/);
});
