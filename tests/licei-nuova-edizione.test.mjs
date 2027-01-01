// Run with: npm run test:licei   (node --test, Node 22.15+ for registerHooks)
//
// La nuova edizione accanto a quella del 2026: una scuola aderisce di nuovo
// senza toccare la sua adesione di prima, i codici vecchi non iscrivono piu,
// e la chiusura cancella solo il 2026. Le rotte vere, contro il finto Supabase
// di tests/support.
import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import "./support/pages.mjs";
import { createMock } from "./support/supabase-mock.mjs";

const { POST: aderisci } = await import("../app/api/eventi/licei/adesioni/route.ts");
const { GET: leggiCodice } = await import("../app/api/eventi/licei/iscrizioni/route.ts");
const { GET: areaDocente } = await import("../app/api/eventi/licei/referente/route.ts");
const { GET: areaStudente } = await import("../app/api/eventi/licei/squadre/route.ts");
const { GET: pannello } = await import("../app/api/eventi/licei/admin/route.ts");
const { GET: csv } = await import("../app/api/eventi/licei/admin/export/route.ts");
const { GET: anteprima, POST: chiusura } = await import("../app/api/eventi/licei/admin/chiusura/route.ts");
const contenuti = await import("../app/eventi/vivere-piu-a-lungo/licei/content.ts");
const { liceiEmailHtml, liceiEmailSubject, adesioneConfermataEmailHtml } = await import("../lib/eventi/licei-email.ts");
const { chiaveRimandaTutti } = await import("../lib/eventi/licei-rimanda-accesso.ts");
const { VERSIONE_ISTRUZIONI_DOCENTE, iscrizioniAperteDalleEdizioni } = await import("../lib/eventi/licei-server.ts");

const DATE_2026 = /2026|10 dicembre|11 dicembre|PalaMazzola/i;
const MECC = "TAPS01000B";
const V2026 = "a0000000-0000-4000-8000-0000000000a1";
const ALTRA_2026 = "a0000000-0000-4000-8000-0000000000a2";
let mock, user;

const t = () => mock.db.tables;
const account = (email, livello = "viewer") => {
  const u = mock.createUser({ email, confirmed: true });
  t().profiles.find((p) => p.id === u.id).partnership_level = livello;
  return u;
};
const post = (rotta, body) => rotta(new Request("http://sito/api", { method: "POST", body: JSON.stringify(body) }));
const get = (rotta, query = "") => rotta(new Request(`http://sito/api${query}`));
const json = async (risposta) => {
  const r = await risposta;
  return { status: r.status, ...(await r.json()) };
};

const scuola = (id, codice, mecc, docente, altro = {}) => ({
  id,
  codice,
  edizione: "2026",
  stato: "confermata",
  istituto_denominazione: `Liceo ${codice}`,
  istituto_comune: "Taranto",
  istituto_provincia: "TA",
  codice_meccanografico: mecc,
  user_id: docente?.id ?? null,
  referente_nome: "Anna",
  referente_cognome: "Bianchi",
  referente_email: docente?.email ?? "nessuno@scuola.it",
  studenti_totale: 30,
  created_at: "2026-09-10T10:00:00Z",
  ...altro,
});
const modulo = (email, altro = {}) => ({
  istituto_denominazione: "Liceo Archita",
  codice_meccanografico: MECC,
  istituto_comune: "Taranto",
  istituto_provincia: "TA",
  istituto_email: "segreteria@archita.it",
  referente_nome: "Anna",
  referente_cognome: "Bianchi",
  referente_email: email,
  referente_telefono: "0991234567",
  studenti_quarta: 25,
  dichiarazione_poteri: true,
  accetta_bando: true,
  consenso_privacy: true,
  ...Object.fromEntries(contenuti.IMPEGNI_ISTITUTO.map((i) => [i.campo, true])),
  ...altro,
});

before(async () => {
  mock = createMock();
  await new Promise((r) => mock.server.listen(0, "127.0.0.1", r));
  process.env.NEXT_PUBLIC_SUPABASE_URL = `http://127.0.0.1:${mock.server.address().port}`;
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service";
  // Senza chiave nessuna email puo partire, nemmeno per sbaglio.
  delete process.env.RESEND_API_KEY;
  const { createClient } = await import("@supabase/supabase-js");
  globalThis.__sessionClient = () => {
    const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, "anon", { auth: { persistSession: false, autoRefreshToken: false } });
    client.auth.getUser = async () => ({ data: { user }, error: null });
    return client;
  };
});
after(() => mock.server.close());

let prof;
beforeEach(() => {
  for (const k of Object.keys(t())) t()[k] = [];
  mock.db.users.length = 0;
  user = null;
  prof = account("anna.bianchi@archita.it");
  t().licei_config = [
    { chiave: "stato_adesioni", valore: "aperte" },
    { chiave: "stato_iscrizioni", valore: "aperte" },
  ];
  t().licei_adesioni = [scuola(V2026, "LIC-AAAA2222", MECC, prof)];
});

/* ── Il modulo e i testi dell'adesione ─────────────────────────────── */

test("il modulo di adesione non ha date del 2026, in nessun passo", () => {
  const sorgente = readFileSync(new URL("../app/eventi/vivere-piu-a-lungo/licei/AdesioneForm.tsx", import.meta.url), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "")
    // L'unico 2026 ammesso: l'invito a chi ha gia partecipato.
    .replace("Chi ha partecipato all&apos;edizione 2026 aderisce di nuovo da qui.", "");
  assert.doesNotMatch(sorgente, DATE_2026);
  assert.doesNotMatch(sorgente, /dataLabel|LICEI\.luogo/);
  assert.match(sorgente, /EVENTO_FINALE_DA_COMUNICARE/);
});

test("aderiscono scuole di tutta Italia, e la provincia non si da per scontata", async () => {
  const milano = { codice_meccanografico: "MIPS01000X", istituto_comune: "Milano", istituto_email: "segreteria@liceo.it" };
  for (const istituto_provincia of [undefined, "", "M", "M1", "Milano"]) {
    const r = await json(post(aderisci, modulo("prof@liceo.it", { ...milano, istituto_provincia })));
    assert.equal(r.status, 400, String(istituto_provincia));
    assert.match(r.error, /provincia/);
  }
  assert.equal(t().licei_adesioni.length, 1);
  const r = await json(post(aderisci, modulo("prof@liceo.it", { ...milano, istituto_provincia: " mi " })));
  assert.equal(r.status, 200);
  const nuova = t().licei_adesioni.find((a) => a.codice_meccanografico === "MIPS01000X");
  assert.deepEqual([nuova.istituto_provincia, nuova.stato], ["MI", "confermata"]);
});

test("gli impegni e le FAQ sull'evento non impegnano la scuola a una data", () => {
  for (const i of contenuti.IMPEGNI_ISTITUTO) assert.doesNotMatch(`${i.titolo} ${i.testo}`, DATE_2026);
  const faq = contenuti.FAQ_LICEI.map((f) => JSON.stringify(f));
  for (const f of faq) assert.doesNotMatch(f, /10 dicembre|PalaMazzola/i);
  assert.ok(faq.some((f) => /aderire di nuovo/.test(f)));
  // La dichiarazione cita il 2026 solo per dire che le sue date non valgono.
  assert.match(contenuti.DICHIARAZIONE_ACCETTAZIONE_LICEI_TESTO, /nuova edizione/);
});

test("la migrazione rimuove anche l'indice unico autonomo usato in produzione", () => {
  const migrazione = readFileSync(
    new URL("../supabase/migrations/20270101000000_licei_edizione.sql", import.meta.url),
    "utf8",
  );
  assert.match(migrazione, /drop index if exists public\.licei_adesioni_meccanografico_unique/i);
  assert.match(migrazione, /unique \(codice_meccanografico, edizione\)/i);
});

test("le email al referente non hanno date del 2026", () => {
  const dati = { referente: "Anna Bianchi", istituto: "Liceo Archita", codice: "LIC-X", studentiPrevisti: 25 };
  for (const aggiornata of [false, true]) {
    for (const confermataSubito of [false, true]) {
      assert.doesNotMatch(liceiEmailSubject(aggiornata) + liceiEmailHtml({ ...dati, aggiornata, confermataSubito }), DATE_2026);
    }
  }
  assert.match(liceiEmailHtml({ ...dati, aggiornata: false }), /saranno comunicati/);
  assert.doesNotMatch(adesioneConfermataEmailHtml({ ...dati, attiva: false }), DATE_2026);
});

/* ── Aderire di nuovo ──────────────────────────────────────────────── */

for (const [caso, email, entra] of [
  ["lo stesso docente senza accedere", "anna.bianchi@archita.it", false],
  ["lo stesso docente dal suo account", "anna.bianchi@archita.it", true],
  ["un altro docente della scuola", "luca.verdi@archita.it", false],
]) {
  test(`una scuola del 2026 aderisce di nuovo: ${caso}`, async () => {
    const prima = structuredClone(t().licei_adesioni[0]);
    if (entra) user = prof;
    const esito = await json(post(aderisci, modulo(email)));
    assert.equal(esito.status, 200, esito.error);

    const [vecchia, nuova, ...altre] = t().licei_adesioni;
    assert.deepEqual(vecchia, prima, "l'adesione del 2026 non cambia");
    assert.equal(altre.length, 0);
    assert.equal(nuova.edizione, "2027");
    assert.equal(nuova.codice_meccanografico, MECC);
    assert.notEqual(nuova.codice, vecchia.codice);
    assert.equal(mock.db.users.find((u) => u.id === nuova.user_id).email, email);
    assert.doesNotMatch(JSON.stringify(nuova.dichiarazioni_testo.impegni), DATE_2026);
  });
}

test("chi era docente del progetto nel 2026 puo essere referente della nuova", async () => {
  const collega = account("carla.neri@archita.it");
  t().licei_docenti = [{ id: "d1", adesione_id: V2026, user_id: collega.id, email: collega.email, stato: "attivo" }];
  user = collega;
  assert.equal((await json(post(aderisci, modulo(collega.email)))).status, 200);
});

test("nella nuova edizione una scuola aderisce una volta sola, e la aggiorna solo il referente", async () => {
  assert.equal((await json(post(aderisci, modulo(prof.email)))).status, 200);
  const doppia = await json(post(aderisci, modulo("altro@archita.it")));
  assert.equal(doppia.status, 409);
  assert.match(doppia.error, /già aderito alla nuova edizione/);
  assert.equal(t().licei_adesioni.length, 2);

  user = prof;
  assert.equal((await json(post(aderisci, modulo(prof.email, { studenti_quarta: 40 })))).status, 200);
  assert.equal(t().licei_adesioni.length, 2);
  assert.equal(t().licei_adesioni[1].studenti_quarta, 40);
  assert.equal(t().licei_adesioni[0].studenti_quarta, undefined);
});

test("la chiusura del 2026 non ferma le adesioni nuove", async () => {
  t().licei_config.push({ chiave: "percorso_chiuso_at", valore: "2026-12-20T10:00:00Z" });
  assert.equal((await json(post(aderisci, modulo(prof.email)))).status, 200);
});

/* ── I codici e le aree ────────────────────────────────────────────── */

test("un codice del 2026 non iscrive nessuno, quello nuovo si", async () => {
  t().licei_adesioni.push(scuola("nuova", "LIC-BBBB3333", MECC, prof, { edizione: "2027" }));
  user = account("giulia.verdi@gmail.com");
  const vecchio = await json(get(leggiCodice, "?codice=LIC-AAAA2222"));
  assert.deepEqual([vecchio.status, vecchio.code], [410, "edizione_conclusa"]);
  assert.equal((await json(get(leggiCodice, "?codice=LIC-BBBB3333"))).status, 200);
});

test("il docente in due edizioni vede la nuova, con i suoi soli studenti", async () => {
  t().licei_adesioni.push(scuola("nuova", "LIC-BBBB3333", MECC, prof, { edizione: "2027" }));
  t().licei_iscrizioni = [
    { id: "i26", adesione_id: V2026, user_id: null, nome: "Vecchio", cognome: "Uno", email: "v@x.it", stato: "confermata" },
    { id: "i27", adesione_id: "nuova", user_id: null, nome: "Nuovo", cognome: "Due", email: "n@x.it", stato: "confermata" },
  ];
  t().licei_accettazioni = [{ id: "acc", user_id: prof.id, adesione_id: V2026, documento: contenuti.DOCUMENTO_ISTRUZIONI_DOCENTE, versione: VERSIONE_ISTRUZIONI_DOCENTE }];
  user = prof;
  const area = await json(areaDocente());
  assert.equal(area.status, 200, area.error);
  assert.equal(area.adesione.id, "nuova");
  assert.deepEqual(area.edizioni, ["2027", "2026"]);
  assert.deepEqual(area.iscrizioni.map((i) => i.id), ["i27"]);
  assert.equal(area.fasi.scadenza_consegna, "");
  assert.equal(area.attestati, null);
});

test("chiuso il 2026, chi e solo li resta fuori e chi e nella nuova edizione entra", async () => {
  t().licei_config.push({ chiave: "percorso_chiuso_at", valore: "2026-12-20T10:00:00Z" });
  const studente = account("giulia.verdi@gmail.com");
  const riga = (id, adesione_id) => ({ id, adesione_id, user_id: studente.id, nome: "Giulia", cognome: "Verdi", email: studente.email, classe: "4A", anno_corso: 4, stato: "confermata", squadra_id: null, squadra_ruolo: null });
  t().licei_iscrizioni = [riga("i26", V2026)];
  user = prof;
  assert.equal((await json(areaDocente())).status, 403);
  user = studente;
  assert.equal((await json(areaStudente())).status, 403);

  t().licei_adesioni.push(scuola("nuova", "LIC-BBBB3333", MECC, prof, { edizione: "2027" }));
  t().licei_iscrizioni.push(riga("i27", "nuova"));
  const area = await json(areaStudente());
  assert.equal(area.status, 200, area.error);
  assert.equal(area.iscrizione.id, "i27");
  assert.equal(area.attestato, null);
  assert.equal(area.fasi.scadenza_consegna, "");
});

test("fra due iscrizioni vale prima la nuova edizione", () => {
  const riga = (id, edizione) => ({ id, licei_adesioni: { edizione } });
  const righe = [riga("a", "2026"), riga("b", "2027")];
  assert.deepEqual(iscrizioniAperteDalleEdizioni(righe, false).map((r) => r.id), ["b", "a"]);
  assert.deepEqual(iscrizioniAperteDalleEdizioni(righe, true).map((r) => r.id), ["b"]);
});

/* ── Il pannello e il CSV ──────────────────────────────────────────── */

test("il pannello e il CSV mostrano l'edizione e la filtrano", async () => {
  t().licei_adesioni.push(scuola("nuova", "LIC-BBBB3333", MECC, prof, { edizione: "2027" }));
  t().licei_iscrizioni = [
    { id: "i26", adesione_id: V2026, user_id: null, email: "v@x.it", stato: "confermata" },
    { id: "i27", adesione_id: "nuova", user_id: null, email: "n@x.it", stato: "in_attesa" },
  ];
  user = account("staff@fondazione.it", "admin");

  const edizioni = async (query) => (await json(get(pannello, query))).adesioni.map((a) => a.edizione).sort();
  assert.deepEqual(await edizioni(""), ["2026", "2027"]);
  assert.deepEqual(await edizioni("?edizione=2026"), ["2026"]);
  assert.deepEqual(await edizioni("?edizione=2027"), ["2027"]);
  assert.deepEqual(await edizioni("?edizione=tutte"), ["2026", "2027"]);
  const nuova = await json(get(pannello, "?edizione=2027"));
  assert.deepEqual(Object.keys(nuova.progresso), ["nuova"]);
  // Gli avvisi del 2026 contano il 2026, quello sul talk la nuova edizione.
  assert.deepEqual([nuova.avviso_riflessioni.iscritti, nuova.avviso_talk_studenti.destinatari], [1, 1]);

  const righe = async (query) => (await (await get(csv, query)).text()).split("\r\n");
  const tutte = await righe("");
  assert.match(tutte[0], /"Codice","Edizione"/);
  assert.match(tutte[1], /"LIC-AAAA2222","Edizione 2026"/);
  assert.match(tutte[2], /"LIC-BBBB3333","Nuova edizione"/);
  const una = await righe("?edizione=2027");
  assert.equal(una.length, 2);
  assert.match(una[1], /LIC-BBBB3333/);
});

/* ── La chiusura ───────────────────────────────────────────────────── */

/** Due scuole del 2026, una tornata nella nuova edizione, e una solo nuova. */
function dueEdizioni() {
  const p = {
    solo26: account("solo26@scuola.it"),
    invitato: account("invitato@archita.it"),
    studente26: account("studente26@x.it"),
    studenteTorna: account("torna@x.it"),
    studente27: account("studente27@x.it"),
    prof27: account("prof27@scuola.it"),
    giudice: account("giudice@x.it"),
  };
  // La collega torna con l'invito della nuova edizione, senza essere entrata:
  // la riconosce solo l'email.
  t().licei_adesioni.push(
    scuola(ALTRA_2026, "LIC-CCCC4444", "TAPS02000X", p.solo26),
    scuola("nuova", "LIC-BBBB3333", MECC, prof, { edizione: "2027" }),
    scuola("solo27", "LIC-DDDD5555", "TAPS03000Y", p.prof27, { edizione: "2027" }),
  );
  t().licei_iscrizioni = [
    { id: "i1", adesione_id: V2026, user_id: p.studente26.id, email: p.studente26.email, stato: "confermata" },
    { id: "i2", adesione_id: ALTRA_2026, user_id: p.studenteTorna.id, email: p.studenteTorna.email, stato: "confermata" },
    { id: "i3", adesione_id: "nuova", user_id: p.studenteTorna.id, email: p.studenteTorna.email, stato: "in_attesa" },
    { id: "i4", adesione_id: "solo27", user_id: p.studente27.id, email: p.studente27.email, stato: "confermata" },
  ];
  t().licei_docenti = [
    { id: "d1", adesione_id: V2026, user_id: p.invitato.id, email: p.invitato.email, stato: "attivo" },
    { id: "d2", adesione_id: "nuova", user_id: null, email: "Invitato@archita.it", stato: "invitato" },
  ];
  t().licei_squadre = [{ id: "s1", adesione_id: V2026 }, { id: "s2", adesione_id: "solo27" }];
  t().licei_progetti = [{ id: "p1", adesione_id: V2026, squadra_id: "s1" }, { id: "p2", adesione_id: "solo27", squadra_id: "s2" }];
  t().licei_commissari = [{ id: "c1", user_id: p.giudice.id, email: p.giudice.email }];
  t().licei_valutazioni = [{ id: "v1", progetto_id: "p1", commissario_id: "c1" }];
  t().licei_accettazioni = [
    { id: "a1", user_id: prof.id, adesione_id: V2026 },
    { id: "a2", user_id: p.solo26.id, adesione_id: ALTRA_2026 },
    { id: "a3", user_id: p.prof27.id, adesione_id: "solo27" },
  ];
  t().talk_iscrizioni = [
    { id: "t1", user_id: p.studente26.id, ruolo: "studente_licei", adesione_id: V2026 },
    { id: "t2", user_id: prof.id, ruolo: "docente", adesione_id: V2026 },
    { id: "t3", user_id: p.studente27.id, ruolo: "studente_licei", adesione_id: "solo27" },
    { id: "t4", user_id: "u", ruolo: "studente_universita", adesione_id: null },
  ];
  t().licei_questionario_inviti = [
    { id: "q1", iscrizione_id: "i1", adesione_id: null, docente_id: null },
    { id: "q2", iscrizione_id: null, adesione_id: V2026, docente_id: null },
  ];
  t().licei_questionario_risposte = [{ id: "r1" }];
  t().lesson_submissions = [
    { id: "l1", user_id: p.studente26.id, updated_at: "2026-11-02T10:00:00Z" },
    { id: "l2", user_id: p.studenteTorna.id, updated_at: "2026-11-02T10:00:00Z" },
    { id: "l3", user_id: p.studente27.id, updated_at: "2027-02-02T10:00:00Z" },
    { id: "l4", user_id: p.studenteTorna.id, updated_at: "2027-02-02T10:00:00Z" },
  ];
  t().licei_config.push(
    { chiave: "percorso_chiuso_at", valore: "2026-12-20T10:00:00Z" },
    { chiave: chiaveRimandaTutti(V2026), valore: "x" },
    { chiave: chiaveRimandaTutti("nuova"), valore: "x" },
  );
  user = account("staff@fondazione.it", "admin");
  return p;
}
const ids = (tabella) => t()[tabella].map((r) => r.id).sort();
const esiste = (u) => mock.db.users.some((x) => x.id === u.id);

test("la chiusura cancella solo l'edizione 2026", async () => {
  const p = dueEdizioni();
  const nuove = structuredClone(t().licei_adesioni.filter((a) => a.edizione === "2027"));

  const { piano } = await json(anteprima());
  assert.equal(piano.conteggi.adesioni, 2);
  assert.equal(piano.conteggi.iscrizioni, 2);
  assert.equal(piano.conteggi.squadre, 1);
  assert.equal(piano.conteggi.talk, 2);
  assert.equal(piano.account.da_cancellare, 3);
  assert.deepEqual(piano.account.mantenuti_per_motivo, { "Nuova edizione del percorso": 3 });

  const esito = await json(post(chiusura, { azione: "cancella", conferma: "CHIUDI" }));
  assert.equal(esito.status, 200, esito.error);

  // La nuova edizione resta com'era.
  assert.deepEqual(t().licei_adesioni, nuove);
  assert.deepEqual(ids("licei_iscrizioni"), ["i3", "i4"]);
  assert.deepEqual(ids("licei_docenti"), ["d2"]);
  assert.deepEqual(ids("licei_squadre"), ["s2"]);
  assert.deepEqual(ids("licei_progetti"), ["p2"]);
  assert.deepEqual(ids("talk_iscrizioni"), ["t3", "t4"]);
  // Di chi torna si cancella la riflessione del 2026 e resta quella di adesso.
  assert.deepEqual(ids("lesson_submissions"), ["l3", "l4"]);
  assert.equal(piano.conteggi.riflessioni, 2);
  // L'accettazione di chi torna resta, staccata dalla scuola del 2026.
  assert.deepEqual(t().licei_accettazioni.map((a) => [a.id, a.adesione_id]), [["a1", null], ["a3", "solo27"]]);
  // Del 2026 non resta niente.
  for (const tabella of ["licei_commissari", "licei_valutazioni", "licei_questionario_inviti", "licei_questionario_risposte"]) {
    assert.deepEqual(ids(tabella), [], tabella);
  }
  const chiavi = t().licei_config.map((c) => c.chiave);
  assert.ok(!chiavi.includes(chiaveRimandaTutti(V2026)));
  assert.ok(chiavi.includes(chiaveRimandaTutti("nuova")));

  // Gli account: via chi era solo nel 2026, restano gli altri.
  for (const u of [p.solo26, p.studente26, p.giudice]) assert.equal(esiste(u), false, u.email);
  for (const u of [prof, p.invitato, p.studenteTorna, p.studente27, p.prof27, user]) assert.equal(esiste(u), true, u.email);
});

test("la chiusura non cancella un account ancora in uso, ma i suoi dati del 2026 si", async () => {
  const p = dueEdizioni();
  const utente = (u) => mock.db.users.find((x) => x.id === u.id);
  // Entrato a novembre: fermo. Il docente e tornato dopo l'evento.
  utente(p.studente26).last_sign_in_at = "2026-11-20T10:00:00Z";
  utente(p.solo26).last_sign_in_at = "2026-12-15T10:00:00Z";
  // Due studenti senza accessi recenti: uno ha accettato i nuovi testi, uno ha scritto una riflessione.
  const [accetta, scrive] = ["accetta@x.it", "scrive@x.it"].map((e) => account(e));
  t().profiles.find((x) => x.id === accetta.id).consensi = [{ ts: "2027-01-03T10:00:00Z" }];
  for (const [i, u] of [accetta, scrive].entries()) {
    t().licei_iscrizioni.push({ id: `u${i}`, adesione_id: V2026, user_id: u.id, email: u.email, stato: "confermata" });
    t().lesson_submissions.push({ id: `v${i}`, user_id: u.id, updated_at: "2026-10-20T10:00:00Z" });
  }
  t().lesson_submissions.push({ id: "n1", user_id: scrive.id, updated_at: "2026-12-28T10:00:00Z" });

  const { piano } = await json(anteprima());
  assert.equal(piano.account.mantenuti_per_motivo["Account ancora in uso"], 3);
  assert.equal(piano.account.da_cancellare, 2);
  assert.equal((await json(post(chiusura, { azione: "cancella", conferma: "CHIUDI" }))).status, 200);
  for (const u of [p.solo26, accetta, scrive]) assert.equal(esiste(u), true, u.email);
  for (const u of [p.studente26, p.giudice]) assert.equal(esiste(u), false, u.email);
  assert.deepEqual(ids("licei_iscrizioni"), ["i3", "i4"]);
  assert.deepEqual(ids("lesson_submissions"), ["l3", "l4", "n1"]);
});

test("se non si sa chi usa ancora l'account non si cancella niente", async () => {
  dueEdizioni();
  const prima = structuredClone([t(), mock.db.users]);
  mock.db.noLastUse = true;
  try {
    assert.match((await json(anteprima())).errore_piano, /20270103000000/);
    assert.equal((await json(post(chiusura, { azione: "cancella", conferma: "CHIUDI" }))).status, 500);
  } finally {
    delete mock.db.noLastUse;
  }
  assert.deepEqual([t(), mock.db.users], prima);
});

test("la chiusura tiene il giudice e le risposte anonime che servono alla nuova edizione", async () => {
  const p = dueEdizioni();
  t().licei_assegnazioni = [{ id: "as", progetto_id: "p2", commissario_id: "c1" }];
  t().licei_questionario_inviti.push({ id: "q3", iscrizione_id: "i4", adesione_id: null, docente_id: null });
  assert.equal((await json(post(chiusura, { azione: "cancella", conferma: "CHIUDI" }))).status, 200);
  assert.equal(esiste(p.giudice), true);
  assert.deepEqual(ids("licei_commissari"), ["c1"]);
  assert.deepEqual(ids("licei_valutazioni"), []);
  assert.deepEqual(ids("licei_questionario_inviti"), ["q3"]);
  assert.deepEqual(ids("licei_questionario_risposte"), ["r1"]);
});

test("senza la parola di conferma, o con gli accessi attivi, non si cancella niente", async () => {
  dueEdizioni();
  const prima = structuredClone(t());
  assert.equal((await json(post(chiusura, { azione: "cancella" }))).status, 400);
  t().licei_config = t().licei_config.filter((c) => c.chiave !== "percorso_chiuso_at");
  prima.licei_config = structuredClone(t().licei_config);
  assert.equal((await json(post(chiusura, { azione: "cancella", conferma: "CHIUDI" }))).status, 409);
  assert.deepEqual(t(), prima);
});
