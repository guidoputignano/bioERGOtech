// Run with: npm run test:licei   (node --test, Node 22.6+ strips the types)
import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizzaPunteggi } from "../lib/eventi/licei-normalizza.ts";

const vicino = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test("senza schede non c'e niente da normalizzare", () => {
  const e = normalizzaPunteggi([]);
  assert.equal(e.progetti.size, 0);
  assert.equal(e.giudici.size, 0);
});

test("giudici con lo stesso metro: il normalizzato e la media", () => {
  const schede = [
    { progetto: "A", giudice: "g1", totale: 80 },
    { progetto: "A", giudice: "g2", totale: 80 },
    { progetto: "B", giudice: "g1", totale: 60 },
    { progetto: "B", giudice: "g2", totale: 60 },
  ];
  const e = normalizzaPunteggi(schede);
  vicino(e.progetti.get("A").normalizzato, 80);
  vicino(e.progetti.get("B").normalizzato, 60);
  vicino(e.giudici.get("g1").scostamento, 0);
});

test("gli scostamenti dei giudici sommano a zero", () => {
  const schede = [
    { progetto: "A", giudice: "g1", totale: 90 },
    { progetto: "A", giudice: "g2", totale: 70 },
    { progetto: "B", giudice: "g2", totale: 50 },
    { progetto: "B", giudice: "g3", totale: 65 },
    { progetto: "C", giudice: "g3", totale: 72 },
    { progetto: "C", giudice: "g1", totale: 88 },
  ];
  const e = normalizzaPunteggi(schede);
  let somma = 0;
  for (const g of e.giudici.values()) somma += g.scostamento;
  vicino(somma, 0, 1e-6);
});

test("un giudice generoso non premia i progetti che ha letto", () => {
  // Valore vero: P1..P6 = 50, 55, 60, 65, 70, 75. g1 da +14 a tutti, g2 e g3 giusti.
  const vero = { P1: 50, P2: 55, P3: 60, P4: 65, P5: 70, P6: 75 };
  const coppie = [
    ["P1", "g1", "g2"], ["P2", "g2", "g3"], ["P3", "g1", "g3"],
    ["P4", "g2", "g3"], ["P5", "g1", "g2"], ["P6", "g1", "g3"],
  ];
  const metro = { g1: 14, g2: 0, g3: 0 };
  const schede = coppie.flatMap(([p, a, b]) => [
    { progetto: p, giudice: a, totale: vero[p] + metro[a] },
    { progetto: p, giudice: b, totale: vero[p] + metro[b] },
  ]);
  const e = normalizzaPunteggi(schede, { prudenza: 0.001 });
  // Senza prudenza il modello ritrova le differenze vere fra i progetti.
  const base = e.progetti.get("P1").normalizzato - vero.P1;
  for (const p of Object.keys(vero)) vicino(e.progetti.get(p).normalizzato - vero[p], base, 1e-2);
  assert.ok(e.giudici.get("g1").scostamento > e.giudici.get("g2").scostamento + 9);
  // La media semplice invece mette P3 (letto da g1) sopra P4 (non letto da g1).
  const media = (p) => schede.filter((s) => s.progetto === p).reduce((t, s) => t + s.totale, 0) / 2;
  assert.ok(media("P3") > media("P4"));
  assert.ok(e.progetti.get("P4").normalizzato > e.progetti.get("P3").normalizzato);
});

test("un giudice che ha avuto progetti deboli non passa per severo", () => {
  // g1 legge solo progetti deboli, ma da lo stesso voto degli altri giudici.
  const schede = [
    { progetto: "D1", giudice: "g1", totale: 40 }, { progetto: "D1", giudice: "g2", totale: 40 },
    { progetto: "D2", giudice: "g1", totale: 45 }, { progetto: "D2", giudice: "g3", totale: 45 },
    { progetto: "F1", giudice: "g2", totale: 85 }, { progetto: "F1", giudice: "g3", totale: 85 },
  ];
  const e = normalizzaPunteggi(schede);
  vicino(e.giudici.get("g1").scostamento, 0, 1e-6);
  vicino(e.progetti.get("D1").normalizzato, 40, 1e-6);
});

test("la prudenza corregge meno chi ha poche schede", () => {
  const schede = [
    { progetto: "A", giudice: "g1", totale: 70 }, { progetto: "A", giudice: "g2", totale: 60 },
  ];
  const poca = normalizzaPunteggi(schede, { prudenza: 0.001 });
  const molta = normalizzaPunteggi(schede, { prudenza: 3 });
  assert.ok(Math.abs(molta.giudici.get("g1").scostamento) < Math.abs(poca.giudici.get("g1").scostamento));
  // Un progetto letto da due giudici resta comunque fra i loro due voti.
  const n = molta.progetti.get("A").normalizzato;
  assert.ok(n >= 60 && n <= 70);
});

test("schede non valide si ignorano", () => {
  const e = normalizzaPunteggi([
    { progetto: "A", giudice: "g1", totale: 70 },
    { progetto: "A", giudice: "g2", totale: Number.NaN },
    { progetto: "", giudice: "g3", totale: 50 },
  ]);
  assert.equal(e.progetti.get("A").schede, 1);
  assert.equal(e.giudici.size, 1);
});
