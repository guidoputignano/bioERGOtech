// L'attestato di partecipazione dei docenti del percorso dei licei: chi lo
// riceve, il testo del PDF, dell'email e della console. Dati finti.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ATTESTATO_DOCENTI_CONSOLE,
  ATTESTATO_DOCENTI_OGGETTO,
  ATTESTATO_DOCENTI_TESTO,
  CHIAVE_AVVISO_ATTESTATO_DOCENTI,
  CHIAVE_ESITO_AVVISO_ATTESTATO_DOCENTI,
  NOTA_ATTESTATO_DOCENTE,
  RUOLO_ATTESTATO_DOCENTE,
  aventiDirittoAttestatoDocenti,
  numeriAttestatoDocente,
  rifAttestatoDocente,
  testoAttestatoDocente,
} from "../app/eventi/vivere-piu-a-lungo/licei/attestato/docenti.ts";

const RUOLI = ["referente", "docente"];
const STATI = new Set(["confermata", "attiva"]);

/** Ogni testo che finisce su PDF, email, pannello o console. */
const tuttiITesti = () => {
  const t = [ATTESTATO_DOCENTI_OGGETTO, ...Object.values(NOTA_ATTESTATO_DOCENTE), ...Object.values(RUOLO_ATTESTATO_DOCENTE)];
  for (const r of RUOLI) {
    t.push(...testoAttestatoDocente(r).map((p) => p.t));
    t.push(ATTESTATO_DOCENTI_TESTO.rilascio(r), ATTESTATO_DOCENTI_CONSOLE.testo(r));
  }
  for (const n of [
    { studenti: 1, progetti: 0 },
    { studenti: 24, progetti: 1 },
    { studenti: 24, progetti: 3 },
  ]) {
    t.push(...numeriAttestatoDocente(n).map((c) => c.etichetta));
  }
  for (const v of [...Object.values(ATTESTATO_DOCENTI_TESTO), ...Object.values(ATTESTATO_DOCENTI_CONSOLE)]) {
    if (typeof v === "string") t.push(v);
    if (Array.isArray(v)) t.push(...v);
  }
  return t;
};

test("niente trattini lunghi né medi nei testi", () => {
  for (const t of tuttiITesti()) assert.doesNotMatch(t, /[–—]/, t);
});

test("nessuna ora e nessuna formazione riconosciuta promessa", () => {
  const pdf = RUOLI.flatMap((r) => testoAttestatoDocente(r).map((p) => p.t)).join(" ");
  assert.doesNotMatch(pdf, /\bore\b|\d+\s*ore/i, "il PDF non indica ore");
  for (const t of tuttiITesti()) {
    assert.doesNotMatch(t, /formazione in servizio|accreditat|S\.O\.F\.I\.A|crediti/i, t);
    assert.doesNotMatch(t, /\d+\s*ore\b/i, t);
  }
  // L'email e la console lo dicono in chiaro.
  assert.match(ATTESTATO_DOCENTI_TESTO.ore, /non indica ore/);
  for (const r of RUOLI) assert.match(ATTESTATO_DOCENTI_CONSOLE.testo(r), /Non indica ore/);
});

test("il testo del PDF dice ruolo, percorso, enti, anno ed evento finale", () => {
  for (const r of RUOLI) {
    const pezzi = testoAttestatoDocente(r);
    const testo = pezzi.map((p) => p.t).join("");
    assert.match(testo, /«Biotecnologie e Intelligenza Artificiale»/);
    assert.match(testo, /Fondazione bioERGOtech ETS e organizzato da SafesPro/);
    assert.match(testo, /anno scolastico 2026\/2027/);
    assert.match(testo, /10 dicembre 2026 al PalaMazzola di Taranto/);
    const grassetti = pezzi.filter((p) => p.grassetto).map((p) => p.t);
    assert.deepEqual(grassetti, [r === "referente" ? "docente referente" : "docente del progetto", "«Biotecnologie e Intelligenza Artificiale»"]);
    // Apostrofi tipografici, come il resto dell'attestato.
    assert.doesNotMatch(testo, /'/);
  }
  assert.match(testoAttestatoDocente("referente").map((p) => p.t).join(""), /coordinamento con gli organizzatori/);
  assert.match(testoAttestatoDocente("docente").map((p) => p.t).join(""), /affiancato il docente referente/);
});

test("numeri dell'istituto: singolare, plurale e niente colonna a zero progetti", () => {
  assert.deepEqual(
    numeriAttestatoDocente({ studenti: 1, progetti: 0 }).map((c) => [c.grande, c.etichetta]),
    [["1", "studente dell’istituto iscritto al percorso"]],
  );
  assert.deepEqual(
    numeriAttestatoDocente({ studenti: 24, progetti: 1 }).map((c) => c.grande),
    ["24", "1"],
  );
  assert.match(numeriAttestatoDocente({ studenti: 24, progetti: 1 })[1].etichetta, /^progetto di squadra consegnato/);
  assert.match(numeriAttestatoDocente({ studenti: 24, progetti: 3 })[1].etichetta, /^progetti di squadra consegnati/);
});

const adesione = (id, stato, email) => ({
  id,
  stato,
  referente_nome: ` Nome${id} `,
  referente_cognome: `Cognome${id}`,
  referente_email: email,
});
const docente = (id, adesione_id, stato, email) => ({ id, adesione_id, nome: `D${id}`, cognome: `C${id}`, email, stato });

test("chi riceve l'attestato: referenti delle scuole con studenti confermati, docenti del progetto attivi", () => {
  const persone = aventiDirittoAttestatoDocenti({
    adesioni: [
      adesione("a1", "confermata", "ref1@scuola.it"),
      adesione("a2", "attiva", "ref2@scuola.it"),
      adesione("a3", "ricevuta", "ref3@scuola.it"), // non partecipa
      adesione("a4", "ritirata", "ref4@scuola.it"), // ritirata
      adesione("a5", "confermata", "ref5@scuola.it"), // nessuno studente confermato
    ],
    docenti: [
      docente("d1", "a1", "attivo", "d1@scuola.it"),
      docente("d2", "a1", "invitato", "d2@scuola.it"), // mai entrato
      docente("d3", "a1", "revocato", "d3@scuola.it"), // revocato
      docente("d4", "a1", "attivo", "REF1@scuola.it"), // e il referente
      docente("d5", "a5", "attivo", "d5@scuola.it"), // scuola senza studenti
      docente("d6", "a3", "attivo", "d6@scuola.it"), // scuola che non partecipa
      docente("d7", "a2", "attivo", "d7@scuola.it"),
      docente("d8", "a2", "attivo", "d7@SCUOLA.it"), // stessa persona due volte
    ],
    confermatiPerAdesione: new Map([
      ["a1", 12],
      ["a2", 1],
      ["a3", 5],
      ["a4", 3],
    ]),
    statiCheAccettano: STATI,
  });
  assert.deepEqual(
    persone.map((p) => `${p.ruolo}:${p.id}`),
    ["referente:a1", "referente:a2", "docente:d1", "docente:d7"],
  );
  const ref = persone[0];
  assert.equal(ref.adesione_id, "a1");
  assert.equal(ref.nome, "Nomea1");
  assert.equal(ref.email, "ref1@scuola.it");
  assert.equal(persone[2].adesione_id, "a1");
});

test("un docente del progetto senza email resta, il referente senza email anche", () => {
  const persone = aventiDirittoAttestatoDocenti({
    adesioni: [adesione("a1", "confermata", null)],
    docenti: [docente("d1", "a1", "attivo", null), docente("d2", "a1", "attivo", "")],
    confermatiPerAdesione: new Map([["a1", 2]]),
    statiCheAccettano: STATI,
  });
  assert.deepEqual(
    persone.map((p) => `${p.ruolo}:${p.id}`),
    ["referente:a1", "docente:d1", "docente:d2"],
  );
});

test("riferimenti e chiavi", () => {
  assert.equal(rifAttestatoDocente({ ruolo: "referente", id: "x" }), "adesione x");
  assert.equal(rifAttestatoDocente({ ruolo: "docente", id: "y" }), "docente y");
  assert.equal(CHIAVE_AVVISO_ATTESTATO_DOCENTI, "avviso_attestato_docenti_inviato_at");
  assert.equal(CHIAVE_ESITO_AVVISO_ATTESTATO_DOCENTI, "avviso_attestato_docenti_esito");
  // Le chiavi degli attestati degli studenti, gia usate dal calendario, restano diverse.
  for (const k of [CHIAVE_AVVISO_ATTESTATO_DOCENTI, CHIAVE_ESITO_AVVISO_ATTESTATO_DOCENTI]) {
    assert.ok(!k.startsWith("auto_"), k);
  }
});

test("l'email dice ruolo, link personale, scadenza e registro Lei", () => {
  const T = ATTESTATO_DOCENTI_TESTO;
  assert.match(T.rilascio("referente"), /come docente referente dell'istituto:/);
  assert.match(T.rilascio("docente"), /come docente del progetto:/);
  assert.match(T.link, /Il link di questa email è personale/);
  assert.match(T.link, /non inoltrare/);
  assert.match(T.link, /cancellazione dei dati del percorso, entro un mese/);
  // L'area docenti sta in una frase a parte: a percorso chiuso l'email la toglie.
  assert.match(T.area, /area docenti, finché l'accesso resta attivo/);
  assert.doesNotMatch(T.link, /area docenti/);
  assert.match(T.grazie, /Suoi studenti/);
  assert.doesNotMatch([T.grazie, T.ore, T.link].join(" "), /\b(tu|tuo|tuoi)\b/i);
});
