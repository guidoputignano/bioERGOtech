// Run with: npm run test:licei   (node --test, Node 22.6+ strips the types)
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ALTRO,
  ERRORE_VUOTO,
  MAX_ALTRO,
  NIENTE,
  OPPORTUNITA,
  PREMI,
  SONDAGGIO_CHIUDE,
  UGUALE,
  altreSceglibili,
  cambiaPeriodi,
  domandeVisibili,
  nomiVisibili,
  opzioniDomanda,
  ordineOpzioni,
  perSquadra,
  riallinea,
  rispostaInParole,
  domanda,
  sondaggioAperto,
  totaliSondaggio,
  validaSondaggio,
} from "../app/eventi/vivere-piu-a-lungo/licei/sondaggio/regole.ts";

const valori = (xs) => xs.map((o) => o.valore);

test("l'ordine e casuale ma stabile per lo stesso seme, con Altro in fondo", () => {
  const a = ordineOpzioni(OPPORTUNITA, "invito-1", "opportunita");
  const b = ordineOpzioni(OPPORTUNITA, "invito-1", "opportunita");
  assert.deepEqual(valori(a), valori(b));
  assert.equal(a.at(-1).valore, ALTRO);
  assert.deepEqual([...valori(a)].sort(), [...valori(OPPORTUNITA)].sort());
  // Semi diversi danno, su molti studenti, ordini diversi.
  const ordini = new Set(Array.from({ length: 20 }, (_, i) => valori(ordineOpzioni(OPPORTUNITA, `s${i}`, "opportunita")).join(",")));
  assert.ok(ordini.size > 10);
  for (let i = 0; i < 20; i++) assert.equal(ordineOpzioni(PREMI, `s${i}`, "premio").at(-1).valore, ALTRO);
});

test("la 4 e l'elenco della 3 senza la scelta della 3, nello stesso ordine", () => {
  const tre = valori(opzioniDomanda("opportunita", "x"));
  const quattro = valori(opzioniDomanda("altre", "x", { opportunita: "mentor" }));
  assert.deepEqual(quattro, tre.filter((v) => v !== "mentor"));
  assert.deepEqual(valori(opzioniDomanda("altre", "x", {})), tre);
  // Altro scelto nella 3: la 4 non lo ripropone.
  assert.ok(!valori(opzioniDomanda("altre", "x", { opportunita: ALTRO })).includes(ALTRO));
});

test("la 6 e l'elenco della 5 senza la scelta della 5, piu Nient'altro prima di Altro", () => {
  const cinque = valori(opzioniDomanda("premio", "y"));
  const sei = valori(opzioniDomanda("premio_alternativa", "y", { premio: "calcio" }));
  const senza = cinque.filter((v) => v !== "calcio" && v !== ALTRO);
  assert.deepEqual(sei, [...senza, NIENTE, ALTRO]);
  assert.equal(sei.at(-1), ALTRO);
  assert.equal(sei.at(-2), NIENTE);
  // Altro scelto nella 5: la 6 finisce con Nient'altro.
  assert.equal(valori(opzioniDomanda("premio_alternativa", "y", { premio: ALTRO })).at(-1), NIENTE);
});

test("la sezione del progetto solo con un progetto consegnato", () => {
  assert.equal(domandeVisibili(true).length, 8);
  const senza = domandeVisibili(false).map((d) => d.id);
  assert.ok(!senza.includes("continuare") && !senza.includes("tempo"));
  const v = validaSondaggio({ continuare: "si", tempo: "piu_3", commenti: "ciao" }, { conProgetto: false });
  assert.ok(v.ok);
  assert.deepEqual(v.risposte, { commenti: "ciao" });
  const w = validaSondaggio({ continuare: "si" }, { conProgetto: true });
  assert.ok(w.ok);
  assert.equal(w.risposte.continuare, "si");
});

test("tutto facoltativo, ma non si invia un sondaggio vuoto", () => {
  const v = validaSondaggio({}, { conProgetto: true });
  assert.ok(!v.ok);
  assert.ok(v.errori[ERRORE_VUOTO]);
  const w = validaSondaggio({ commenti: "   ", altre: [] }, { conProgetto: true });
  assert.ok(!w.ok);
  assert.ok(validaSondaggio({ periodi: ["giu"] }, { conProgetto: false }).ok);
});

test("valori fuori elenco, doppioni e scelte ripetute si rifiutano", () => {
  assert.ok(!validaSondaggio({ opportunita: "inventata" }, { conProgetto: false }).ok);
  assert.ok(!validaSondaggio({ continuare: "forse_si" }, { conProgetto: true }).ok);
  // La 4: al massimo due, mai quella della 3.
  assert.ok(!validaSondaggio({ altre: ["visita", "stage", "mentor"] }, { conProgetto: false }).ok);
  assert.ok(!validaSondaggio({ opportunita: "visita", altre: ["visita"] }, { conProgetto: false }).ok);
  const ok = validaSondaggio({ opportunita: "visita", altre: ["stage", "stage", "mentor"] }, { conProgetto: false });
  assert.ok(ok.ok);
  assert.deepEqual(ok.risposte.altre, ["stage", "mentor"]);
  // La 6: mai uguale alla 5; Nient'altro solo nella 6.
  assert.ok(!validaSondaggio({ premio: "italia", premio_alternativa: "italia" }, { conProgetto: false }).ok);
  assert.ok(validaSondaggio({ premio: "italia", premio_alternativa: NIENTE }, { conProgetto: false }).ok);
  assert.ok(!validaSondaggio({ premio: NIENTE }, { conProgetto: false }).ok);
  // La 7: "Per me è uguale" da solo.
  assert.ok(!validaSondaggio({ periodi: [UGUALE, "giu"] }, { conProgetto: false }).ok);
  assert.ok(validaSondaggio({ periodi: [UGUALE] }, { conProgetto: false }).ok);
  // Tipi sbagliati.
  assert.ok(!validaSondaggio({ altre: "visita" }, { conProgetto: false }).ok);
  assert.ok(!validaSondaggio({ commenti: 42 }, { conProgetto: false }).ok);
});

test("il testo di Altro: solo con Altro scelto, al massimo 200 caratteri", () => {
  const senza = validaSondaggio({ opportunita: "visita", opportunita_altro: "non serve" }, { conProgetto: false });
  assert.ok(senza.ok);
  assert.equal(senza.risposte.opportunita_altro, undefined);
  const con = validaSondaggio({ opportunita: ALTRO, opportunita_altro: "  un hackathon  " }, { conProgetto: false });
  assert.ok(con.ok);
  assert.equal(con.risposte.opportunita_altro, "un hackathon");
  assert.ok(!validaSondaggio({ premio: ALTRO, premio_altro: "x".repeat(MAX_ALTRO + 1) }, { conProgetto: false }).ok);
  assert.ok(validaSondaggio({ altre: [ALTRO], altre_altro: "y".repeat(MAX_ALTRO) }, { conProgetto: false }).ok);
  assert.ok(!validaSondaggio({ commenti: "z".repeat(1001) }, { conProgetto: false }).ok);
});

test("Q4 si ferma a due; Q7 tiene 'Per me e uguale' da solo", () => {
  assert.ok(altreSceglibili(["a"], "b"));
  assert.ok(!altreSceglibili(["a", "b"], "c"));
  assert.ok(altreSceglibili(["a", "b"], "a"));
  assert.deepEqual(cambiaPeriodi(["giu"], UGUALE), [UGUALE]);
  assert.deepEqual(cambiaPeriodi([UGUALE], "giu"), ["giu"]);
  assert.deepEqual(cambiaPeriodi(["giu", "apr_mag"], "giu"), ["apr_mag"]);
});

test("riallinea toglie dalla 4 e dalla 6 cio che e appena stato scelto sopra", () => {
  const a = riallinea({ opportunita: "stage", altre: ["stage", ALTRO], altre_altro: "x" });
  assert.deepEqual(a.altre, [ALTRO]);
  assert.equal(a.altre_altro, "x");
  const b = riallinea({ opportunita: ALTRO, altre: [ALTRO, "visita"], altre_altro: "x" });
  assert.deepEqual(b.altre, ["visita"]);
  assert.equal(b.altre_altro, undefined);
  const c = riallinea({ premio: "golfo", premio_alternativa: "golfo" });
  assert.equal(c.premio_alternativa, undefined);
});

test("i totali: solo conteggi, nessun testo libero", () => {
  const righe = [
    { con_progetto: true, risposte: { continuare: "si", opportunita: "visita", altre: ["stage", ALTRO], altre_altro: "segreto", commenti: "testo privato" } },
    { con_progetto: false, risposte: { opportunita: "visita", periodi: ["giu", "lug_ago"] } },
    { con_progetto: true, risposte: { continuare: "no", premio: ALTRO, premio_altro: "altro segreto" } },
    { con_progetto: null, risposte: null },
  ];
  const t = totaliSondaggio(righe);
  assert.equal(t.risposte, 3);
  assert.equal(t.con_progetto, 2);
  const byId = Object.fromEntries(t.domande.map((d) => [d.id, d]));
  assert.equal(byId.continuare.potevano, 2);
  assert.equal(byId.continuare.conteggi.find((c) => c.valore === "si").n, 1);
  assert.equal(byId.opportunita.conteggi.find((c) => c.valore === "visita").n, 2);
  assert.equal(byId.altre.n, 1);
  assert.equal(byId.altre.altro_scritti, 1);
  assert.equal(byId.periodi.conteggi.find((c) => c.valore === "giu").n, 1);
  assert.equal(byId.commenti.n, 1);
  const json = JSON.stringify(t);
  assert.ok(!json.includes("segreto"));
  assert.ok(!json.includes("testo privato"));
});

test("per squadra: gruppi, conteggi e chi non ha squadra in fondo", () => {
  const s = perSquadra([
    { squadra_id: "q1", squadra: "Alfa", istituto: "Liceo B", risposte: { continuare: "si", opportunita: "visita", altre: ["stage"], premio: "italia" } },
    { squadra_id: "q1", squadra: "Alfa", istituto: "Liceo B", risposte: { continuare: "forse", opportunita: "stage", premio: "italia" } },
    { squadra_id: null, squadra: null, istituto: "Liceo A", risposte: { opportunita: "tutor" } },
    { squadra_id: "q2", squadra: "Beta", istituto: "Liceo A", risposte: { continuare: "no" } },
  ]);
  assert.deepEqual(s.map((x) => x.squadra), ["Beta", "Alfa", "Senza squadra"]);
  const alfa = s[1];
  assert.equal(alfa.risposte, 2);
  assert.deepEqual(alfa.continuare, { si: 1, forse: 1, no: 0 });
  assert.equal(alfa.opportunita[0].valore, "stage");
  assert.equal(alfa.opportunita[0].n, 2);
  assert.equal(alfa.premi[0].n, 2);
});

test("le risposte in parole, con il testo di Altro", () => {
  const r = { opportunita: ALTRO, opportunita_altro: "un hackathon", periodi: ["giu", "lug_ago"] };
  assert.equal(rispostaInParole(domanda("opportunita"), r), "Altro: un hackathon");
  assert.equal(rispostaInParole(domanda("periodi"), r), "Giugno; Luglio o agosto");
  assert.equal(rispostaInParole(domanda("premio"), r), "");
});

test("la chiusura: aperto fino alle 20:00 di Roma del 9 dicembre, poi chiuso", () => {
  const chiude = Date.parse(SONDAGGIO_CHIUDE);
  assert.equal(new Date(chiude).toISOString(), "2026-12-09T19:00:00.000Z");
  assert.ok(sondaggioAperto(chiude - 1));
  assert.ok(!sondaggioAperto(chiude));
  assert.ok(!sondaggioAperto(chiude + 60_000));
});

test("il flag dei nomi vale solo se e esattamente true", () => {
  assert.ok(nomiVisibili("true"));
  assert.ok(nomiVisibili(" true "));
  for (const v of ["false", "", "TRUE", "1", "si", null, undefined, true]) assert.ok(!nomiVisibili(v), String(v));
});
