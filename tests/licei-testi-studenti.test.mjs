// Run with: npm run test:licei   (node --test, Node 22.15+ for registerHooks)
//
// I testi che lo studente accetta iscrivendosi: quelli della nuova edizione non
// parlano del 2026, e quelli accettati nel 2026 restano com'erano.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { open } from "./support/pages.mjs";

const LICEI = "../app/eventi/vivere-piu-a-lungo/licei";
const { INFORMATIVA_STUDENTI, REGOLAMENTO, versioneDi } = await import(`${LICEI}/documenti.ts`);
const { DICHIARAZIONE_STUDENTE_TESTO } = await import(`${LICEI}/content.ts`);
const { CONSENT, CONSENT_TEXT } = await import("../lib/auth/consent.ts");
const { ARCHIVIO_2026 } = await import(`${LICEI}/documenti-2026.ts`);
const { archivioDi, percorsoVersione, versioneAccettata, versioniInVigore } = await import(`${LICEI}/versioni.ts`);
const { default: Informativa } = await import(`${LICEI}/informativa-studenti/page.tsx`);
const { default: Regolamento } = await import(`${LICEI}/regolamento/page.tsx`);
const { default: Archivio } = await import(`${LICEI}/documenti/archivio/page.tsx`);
const { default: Versione, generateStaticParams } = await import(`${LICEI}/documenti/archivio/[documento]/[versione]/page.tsx`);

const impronta = (x) => createHash("sha256").update(JSON.stringify(x)).digest("hex").slice(0, 16);
/** Il testo senza le due date del documento, che non sono date dell'evento. */
const corpo = (doc) => JSON.stringify({ ...doc, aggiornato: undefined, versione: undefined });

const DEL_2026 = /20(26|27)|\d{1,2} (settembre|ottobre|novembre|dicembre)|PalaMazzola|Teatro Fusco|New York|Serie A|Taranto Calcio|\bpremi/i;

test("i testi della nuova edizione non hanno date, scadenze, luoghi o premi del 2026", () => {
  for (const doc of [INFORMATIVA_STUDENTI, REGOLAMENTO]) {
    assert.doesNotMatch(corpo(doc), DEL_2026, doc.titolo);
    assert.doesNotMatch(corpo(doc), /[\u2013\u2014]/, doc.titolo);
    assert.match(doc.intro, /nuova edizione/);
    assert.match(corpo(doc), /Data e luogo dell'evento finale saranno comunicati/);
  }
  assert.doesNotMatch(DICHIARAZIONE_STUDENTE_TESTO + CONSENT_TEXT, DEL_2026);
  // Il controllo riconosce davvero i testi di prima.
  for (const v of ARCHIVIO_2026) assert.match(corpo(v.testo), DEL_2026, v.id);
});

test("la sostanza legale resta: titolare, eta, base giuridica, conservazione", () => {
  const prima = archivioDi("informativa-studenti").at(-1).testo;
  const sezione = (doc, h) => doc.sezioni.find((s) => s.h === h);
  for (const h of ["Chi usa i dati", "Fornitori tecnici", "Messaggi e mentor", "I tuoi diritti"]) {
    assert.ok(sezione(prima, h), h);
    assert.deepEqual(sezione(INFORMATIVA_STUDENTI, h), sezione(prima, h), h);
  }
  // Queste due cambiano solo per dire quando si da il consenso: con l'account.
  const parole = (h) => [prima, INFORMATIVA_STUDENTI].map((doc) => sezione(doc, h).p);
  const [chiPrima, chi] = parole("Chi può iscriversi");
  assert.deepEqual(chi, [
    chiPrima[0].replace("Iscrivendoti dichiari", "Quando crei il tuo account dichiari"),
    chiPrima[1].replace("completare l'iscrizione da solo", "creare l'account da solo"),
  ]);
  const [basePrima, base] = parole("Perché li usiamo e su quale base");
  assert.deepEqual(base.toSpliced(1, 1), basePrima.toSpliced(1, 1));
  assert.match(base[1], /il consenso che esprimi quando crei l'account, oppure al primo accesso/);
  assert.match(base[1], /a partire dai 14 anni puoi dare da solo per i servizi online \(art\. 2-quinquies del Codice privacy\)/);
  assert.ok(base[1].endsWith(basePrima[1].slice(basePrima[1].indexOf("Puoi ritirarlo"))));
  assert.doesNotMatch(corpo(INFORMATIVA_STUDENTI), /consenso che esprimi con l'iscrizione/);
  const regole = archivioDi("regolamento").at(-1).testo;
  for (const s of regole.sezioni.filter((x) => !/^[167]\./.test(x.h))) assert.deepEqual(sezione(REGOLAMENTO, s.h), s, s.h);
});

test("la conservazione e per edizione, e l'account resta finche si usa", () => {
  const paragrafi = (doc, h) => doc.sezioni.find((s) => s.h === h).p;
  const [account, edizione, ritorno, ...altro] = paragrafi(INFORMATIVA_STUDENTI, "Per quanto tempo conserviamo i dati");
  assert.match(account, /^Il tuo account resta finché lo usi/);
  assert.match(edizione, /iscrizione, squadra, progetto, valutazioni, riflessioni, dati di avanzamento e questionario.*entro un mese dalla conclusione di quell'edizione/);
  assert.match(ritorno, /non devi creare un altro account: accetti i nuovi testi e ti unisci di nuovo alla tua scuola con il codice/);
  // Newsletter ed evento restano come prima.
  assert.deepEqual(altro, paragrafi(archivioDi("informativa-studenti").at(-1).testo, "Per quanto tempo conserviamo i dati").slice(1));
  const articolo7 = paragrafi(REGOLAMENTO, "7. Chiusura del corso").join(" ");
  assert.match(articolo7, /entro un mese dalla conclusione di quell'edizione/);
  assert.match(articolo7, /L'account resta finché lo studente lo usa/);
});

test("la casella porta ai testi in vigore", async () => {
  const pagine = { "privacy notice": [Informativa, INFORMATIVA_STUDENTI], rules: [Regolamento, REGOLAMENTO] };
  const link = CONSENT.filter((x) => x.href);
  assert.equal(link.length, 2);
  for (const { text, href } of link) {
    const [pagina, doc] = pagine[text];
    const { html } = await open(pagina);
    assert.ok(html.includes(doc.titolo) && html.includes("Vale per la nuova edizione."), href);
    assert.ok(html.includes("/licei/documenti/archivio"));
    assert.ok(!html.includes("PalaMazzola") && !html.includes("10 dicembre"));
  }
});

// Se questo test non passa, un testo e cambiato senza cambiare `versione`:
// chi lo ha gia accettato risulterebbe aver accettato quello nuovo. Archiviare
// il testo di prima, dare una versione nuova e aggiornare l'impronta qui.
test("ogni versione in vigore ha un solo testo", () => {
  assert.deepEqual(
    [INFORMATIVA_STUDENTI, REGOLAMENTO].map((d) => [versioneDi(d), impronta(d)]),
    [
      ["2026-12-31-nuova-edizione", "f0b540aa68944567"],
      ["2026-12-31-nuova-edizione", "c6347885f80d8867"],
    ],
  );
});

test("i testi accettati nel 2026 non cambiano", () => {
  assert.equal(archivioDi("informativa-studenti").length, 12);
  assert.equal(archivioDi("regolamento").length, 5);
  assert.equal(impronta(ARCHIVIO_2026), "4d739fabcd3818d0");
  // Nessuna versione vecchia puo essere scambiata per quella nuova.
  const nuove = Object.values(versioniInVigore());
  for (const v of ARCHIVIO_2026) assert.ok(!nuove.includes(v.registrata), v.id);
});

test("da un'iscrizione si risale al testo accettato, anche con piu testi nello stesso giorno", () => {
  const trova = (versione, ts) => versioneAccettata("informativa-studenti", versione, ts);
  const testo = (id) => archivioDi("informativa-studenti").find((v) => v.id === id).testo;
  assert.equal(trova("2026-10-13", "2026-10-13T12:00:00Z"), testo("2026-10-13-1"));
  assert.equal(trova("2026-10-13", "2026-10-20T12:00:00Z"), testo("2026-10-13-5"));
  assert.equal(trova("2026-10-26", "2026-11-05T12:00:00Z"), testo("2026-10-26"));
  assert.equal(trova("2026-12-31", "2026-12-31T12:30:00Z"), testo("2026-12-31"));
  // Prima che si salvasse la versione, e prima che i documenti esistessero.
  assert.equal(trova(undefined, "2026-10-09T12:00:00Z"), testo("2026-10-08-2"));
  assert.equal(trova(undefined, "2026-09-20T12:00:00Z"), null);
  assert.equal(trova("2026-12-31-nuova-edizione", "2027-02-01T12:00:00Z"), INFORMATIVA_STUDENTI);
  assert.equal(versioneAccettata("regolamento", "2026-10-13", "2026-11-05T12:00:00Z"), archivioDi("regolamento").at(-1).testo);
});

test("ogni versione del 2026 ha la sua pagina, con l'avviso, e l'archivio le elenca tutte", async () => {
  const { html: indice } = await open(Archivio);
  assert.equal(generateStaticParams().length, ARCHIVIO_2026.length);
  assert.equal(new Set(ARCHIVIO_2026.map(percorsoVersione)).size, ARCHIVIO_2026.length);
  for (const v of ARCHIVIO_2026) {
    assert.ok(indice.includes(percorsoVersione(v)), v.id);
    const { html } = await open(() => Versione({ params: Promise.resolve({ documento: v.documento, versione: v.id }) }));
    assert.match(html, /Testo dell(&#x27;|')edizione 2026, che si è conclusa/);
    assert.match(html, /10 dicembre 2026/);
    assert.doesNotMatch(html, /Invalid|NaN|undefined/);
  }
});
