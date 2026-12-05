// Run with: npm run test:licei   (node --test, Node 22.6+ strips the types)
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FASCICOLO_MAX,
  codiceFascicolo,
  idsFascicolo,
  ordineFascicolo,
  oscuraContatti,
} from "../lib/eventi/licei-fascicolo.ts";

const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

test("gli id: solo UUID, senza doppioni, al massimo FASCICOLO_MAX", () => {
  assert.deepEqual(idsFascicolo(`${id(1)},${id(1).toUpperCase()}, nonvalido ;${id(2)}`), [id(1), id(2)]);
  assert.deepEqual(idsFascicolo(null), []);
  assert.deepEqual(idsFascicolo([id(3), id(4)]), [id(3), id(4)]);
  const tanti = Array.from({ length: 40 }, (_, i) => id(i + 1)).join(",");
  assert.equal(idsFascicolo(tanti).length, FASCICOLO_MAX);
});

test("l'ordine non dipende da come arrivano i progetti, ed e sempre lo stesso", () => {
  const p = Array.from({ length: 10 }, (_, i) => ({ id: id(i + 1) }));
  const a = ordineFascicolo(p).map((x) => x.id);
  const b = ordineFascicolo([...p].reverse()).map((x) => x.id);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, p.map((x) => x.id));
  assert.equal(codiceFascicolo(0), "P1");
});

test("contatti tolti, cifre del progetto lasciate", () => {
  const t = oscuraContatti(
    "Scriveteci a mario.rossi@scuola.it o al 333 1234567, +39 099 123 4567, 3331234567, 099 7654321. " +
      "Video: https://youtu.be/abc e instagram.com/squadra, profilo @la_squadra_ta. " +
      "Riguarda 300.000.000 persone, 1 000 000 di anziani, il 25% nel 2026, costo 12.500 euro.",
  );
  assert.ok(!t.includes("mario.rossi"));
  assert.ok(!t.includes("1234567"));
  assert.ok(!t.includes("7654321"));
  assert.ok(!t.includes("youtu.be"));
  assert.ok(!t.includes("instagram.com"));
  assert.ok(!t.includes("@la_squadra_ta"));
  assert.ok(t.includes("300.000.000 persone"));
  assert.ok(t.includes("1 000 000 di anziani"));
  assert.ok(t.includes("25% nel 2026"));
  assert.ok(t.includes("12.500 euro"));
  assert.equal(oscuraContatti(null), "");
});

test("telefoni scritti in altri modi, cifre grandi lasciate", () => {
  for (const tel of ["333/1234567", "099/4567890", "347.123.45.67", "347 12 34 567", "335 123456", "+39.333.123.4567"]) {
    assert.ok(oscuraContatti(`chiamate il ${tel}`).includes("[numero tolto]"), tel);
  }
  for (const cifra of [
    "300000000 persone",
    "3500000000 utenti",
    "+10.000.000 di anziani",
    "+125.000.000 di euro",
    "8.000.000.000 persone",
    "1 000 000 000",
    "05/11/2026",
    "ISBN 978-88-08-12345-6",
  ]) {
    assert.equal(oscuraContatti(cifra), cifra);
  }
});

test("link senza www, siti delle scuole, profili attaccati alla punteggiatura", () => {
  for (const s of [
    "youtu.be/AbC123",
    "forms.gle/XyZ",
    "linktr.ee/squadra",
    "il sito del liceo: liceoarchita.edu.it",
    "Instagram:@vivipiu_ta",
    "(TikTok/@squadra)",
    "Instagram: lasquadra_vivi",
  ]) {
    const t = oscuraContatti(s);
    assert.ok(/\[(link|profilo) tolto\]/.test(t), s);
    assert.ok(!/AbC123|XyZ|linktr|liceoarchita|vivipiu|@squadra|lasquadra/.test(t), s);
  }
  assert.equal(oscuraContatti("Visitate www.esempio.it. Grazie."), "Visitate [link tolto]. Grazie.");
  for (const s of ["fonte istat.it", "Socket.io", "Facebook: 350 milioni di utenti", "YouTube: tutorial.", "Instagram: molti anziani"]) {
    assert.equal(oscuraContatti(s), s);
  }
});
