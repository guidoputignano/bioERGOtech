// Le regole delle email del 10 dicembre alle squadre del percorso dei licei:
// quando possono partire e a chi. Dati finti.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  ANNUNCIO,
  capigruppoInTempo,
  capogruppoDi,
  componentiPer,
  contaFinalisti,
  faseAnnuncio,
  faseGiroAutomatico,
} from "../lib/eventi/licei-annunci.ts";

const membro = (id, ruolo) => ({ id, nome: `Nome${id}`, cognome: `Cognome${id}`, email: `${id}@example.org`, ruolo });
const squadra = (id, finalista, membri) => ({
  progettoId: id,
  squadra: `Squadra ${id}`,
  titolo: `Progetto ${id}`,
  istituto: "Liceo di prova",
  finalista,
  referenteEmail: "referente@example.org",
  membri,
});

test("le date sono quelle di giovedì 10 dicembre, nel fuso di Roma", () => {
  assert.equal(ANNUNCIO.giorno, "2026-12-10");
  assert.equal(new Date(`${ANNUNCIO.giorno}T12:00:00Z`).getUTCDay(), 4, "il 10 dicembre 2026 è giovedì");
  assert.match(ANNUNCIO.etichetta, /^giovedì 10 dicembre$/);
  assert.equal(ANNUNCIO.ora, "8:35");
});

test("l'email ai capigruppo si può mandare fino alle 8:00 di Roma del 10 dicembre", () => {
  assert.equal(capigruppoInTempo(new Date("2026-12-09T20:30:00Z")), true);
  assert.equal(capigruppoInTempo(new Date("2026-12-10T06:59:59Z")), true, "7:59:59 a Roma");
  assert.equal(capigruppoInTempo(new Date("2026-12-10T07:00:00Z")), false, "8:00 a Roma");
  assert.equal(capigruppoInTempo(new Date("2026-12-11T07:00:00Z")), false);
});

test("le email delle 8:35 non partono prima delle 8:30 di Roma del 10 dicembre", () => {
  assert.equal(faseAnnuncio(new Date("2026-12-09T20:30:00Z"), "2026-12-09"), "prima");
  assert.equal(faseAnnuncio(new Date("2026-12-10T07:00:00Z"), "2026-12-10"), "prima", "8:00 a Roma");
  assert.equal(faseAnnuncio(new Date("2026-12-10T07:29:59Z"), "2026-12-10"), "prima", "8:29:59 a Roma");
  assert.equal(faseAnnuncio(new Date("2026-12-10T07:30:00Z"), "2026-12-10"), "aperta", "8:30 a Roma");
  assert.equal(faseAnnuncio(new Date("2026-12-10T07:35:00Z"), "2026-12-10"), "aperta", "8:35 a Roma, l'ora del cron");
  assert.equal(faseAnnuncio(new Date("2026-12-10T22:59:00Z"), "2026-12-10"), "aperta", "23:59 a Roma");
  assert.equal(faseAnnuncio(new Date("2026-12-10T23:00:00Z"), "2026-12-11"), "dopo", "mezzanotte a Roma");
});

test("il capogruppo è chi ha il ruolo capo, se confermato", () => {
  assert.equal(capogruppoDi(squadra("a", true, [membro("1", "membro"), membro("2", "capo")]))?.id, "2");
  assert.equal(capogruppoDi(squadra("b", true, [membro("1", "membro")])), null);
  assert.equal(capogruppoDi(squadra("c", true, [])), null);
});

test("finalisti e altre squadre non si mescolano, e il capogruppo viene per primo", () => {
  const squadre = [
    squadra("f1", true, [membro("1", "membro"), membro("2", "capo"), membro("3", null)]),
    squadra("n1", false, [membro("4", "capo"), membro("5", "membro")]),
    squadra("f2", true, [membro("6", "membro")]),
    squadra("n2", false, []),
  ];
  assert.equal(contaFinalisti(squadre), 2);

  const finalisti = componentiPer(squadre, "finalisti");
  assert.deepEqual(
    finalisti.map((x) => x.membro.id),
    ["2", "1", "3", "6"],
  );
  assert.ok(finalisti.every((x) => x.squadra.finalista));
  assert.equal(finalisti[0].capogruppo?.id, "2");
  assert.equal(finalisti[3].capogruppo, null, "squadra senza capogruppo confermato");

  const altri = componentiPer(squadre, "non_finalisti");
  assert.deepEqual(
    altri.map((x) => x.membro.id),
    ["4", "5"],
  );
  assert.ok(altri.every((x) => !x.squadra.finalista));

  // Nessuno riceve tutte e due.
  const insieme = new Set([...finalisti, ...altri].map((x) => x.membro.id));
  assert.equal(insieme.size, finalisti.length + altri.length);
});

test("senza finalisti designati, l'elenco delle altre squadre sarebbe tutti: per questo c'è il blocco", () => {
  const squadre = [squadra("a", false, [membro("1", "capo")]), squadra("b", false, [membro("2", "capo")])];
  assert.equal(contaFinalisti(squadre), 0);
  assert.equal(componentiPer(squadre, "non_finalisti").length, 2);
  assert.equal(componentiPer(squadre, "finalisti").length, 0);
});

test("dopo le 8:37 del 10 dicembre il pannello non dice più che parte da sola", () => {
  assert.equal(faseGiroAutomatico(new Date("2026-12-09T20:30:00Z"), "2026-12-09"), "prima");
  assert.equal(faseGiroAutomatico(new Date("2026-12-10T07:36:59Z"), "2026-12-10"), "prima", "8:36:59 a Roma");
  assert.equal(faseGiroAutomatico(new Date("2026-12-10T07:37:00Z"), "2026-12-10"), "in_corso", "8:37 a Roma");
  assert.equal(faseGiroAutomatico(new Date("2026-12-10T22:00:00Z"), "2026-12-10"), "in_corso");
  assert.equal(faseGiroAutomatico(new Date("2026-12-10T23:00:00Z"), "2026-12-11"), "dopo");
});

test("il sito mostra i finalisti dalla stessa ora in cui si può mandare la sorpresa, non prima", () => {
  const sorgente = readFileSync(new URL("../app/eventi/vivere-piu-a-lungo/licei/smistamento.ts", import.meta.url), "utf8");
  const visibili = sorgente.match(/FINALISTI_VISIBILI_DAL = "([^"]+)"/)?.[1];
  assert.equal(visibili, ANNUNCIO.finalistiDalle);
});

test("il cron in vercel.json è alle 7:35 UTC, cioè le 8:35 a Roma in dicembre", () => {
  const vercel = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
  const cron = vercel.crons.find((c) => c.path === "/api/cron/licei-annuncio");
  assert.equal(cron?.schedule, "35 7 * * *");
  assert.equal(ANNUNCIO.ora, "8:35");
});
