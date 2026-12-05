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
