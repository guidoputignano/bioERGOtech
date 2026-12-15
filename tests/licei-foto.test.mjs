// Le foto dell'evento a studenti e docenti del percorso dei licei: il
// controllo dei link, il testo, i link predefiniti e i conteggi. Dati finti.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  CHIAVE_AVVISO_FOTO,
  CHIAVE_ESITO_AVVISO_FOTO,
  FOTO_CONTATTO,
  FOTO_LINK_MAX,
  FOTO_OGGETTO,
  FOTO_TESTO,
  contaDestinatariFoto,
  leggiLinkFoto,
  leggiUnLinkFoto,
} from "../lib/eventi/licei-foto.ts";
import { mailtoConOggetto } from "../lib/eventi/licei-ringraziamento.ts";

/** Link finti: quelli veri aprono foto di minori e non vanno nel repository, che è pubblico. */
const FINTI = {
  dieci: "https://drive.google.com/drive/folders/CartellaFintaDelDieci",
  undici: "https://drive.google.com/drive/folders/CartellaFintaDellUndici",
};
const buono = FINTI.dieci;
const conDieci = (dieci) => leggiLinkFoto({ dieci, undici: FINTI.undici });
const conUndici = (undici) => leggiLinkFoto({ dieci: FINTI.dieci, undici });

test("due link di Google Drive passano il controllo, così come sono", () => {
  assert.deepEqual(leggiLinkFoto(FINTI), { dieci: FINTI.dieci, undici: FINTI.undici });
});

test("nel codice del pannello e dell'avviso non c'è nessun link vero a una cartella di Drive", () => {
  // Un identificativo di cartella di Google Drive è lungo almeno 25 caratteri.
  const cartellaVera = /drive\.google\.com\/[^\s"'`]*?(?:folders\/|[?&]id=)[A-Za-z0-9_-]{25,}/;
  for (const f of [
    "lib/eventi/licei-foto.ts",
    "lib/eventi/licei-email.ts",
    "app/eventi/vivere-piu-a-lungo/licei/admin/Avvisi.tsx",
    "app/api/eventi/licei/admin/route.ts",
    "app/eventi/vivere-piu-a-lungo/licei/README.md",
  ]) {
    assert.doesNotMatch(readFileSync(new URL(`../${f}`, import.meta.url), "utf8"), cartellaVera, f);
  }
});

test("accetta Google Drive e Google Foto, senza spazi ai lati e anche con lo stesso link due volte", () => {
  const breve = "https://photos.app.goo.gl/AbCdEf123456";
  assert.deepEqual(conDieci(breve), { dieci: breve, undici: FINTI.undici });
  assert.equal(conDieci("https://photos.google.com/share/abc?key=xyz").dieci, "https://photos.google.com/share/abc?key=xyz");
  assert.equal(conDieci(`  ${buono}?usp=sharing \n`).dieci, `${buono}?usp=sharing`);
  // Il nome dell'host passa in minuscolo: torna la forma normalizzata.
  assert.equal(conDieci("https://DRIVE.google.com/drive/folders/x").dieci, "https://drive.google.com/drive/folders/x");
  assert.deepEqual(leggiLinkFoto({ dieci: buono, undici: buono }), { dieci: buono, undici: buono });
});

test("rifiuta http:, javascript: e gli altri protocolli", () => {
  for (const l of [
    "http://drive.google.com/drive/folders/CartellaFintaDelDieci",
    "javascript:alert(1)",
    "javascript://drive.google.com/%0Aalert(1)",
    "data:text/html,<script>alert(1)</script>",
    "ftp://drive.google.com/x",
  ]) {
    assert.ok("errore" in conDieci(l), l);
  }
});

test("rifiuta gli host che non sono esattamente quelli ammessi", () => {
  for (const l of [
    "https://drive.google.com.evil.com/drive/folders/x",
    "https://evil.com/drive.google.com",
    "https://evil.com/?u=https://drive.google.com/",
    "https://www.drive.google.com/x",
    "https://docs.google.com/x",
    "https://google.com/x",
    "https://drive.google.com./x",
    "https://drive.google.com:8443/x",
    "https://bit.ly/abc",
  ]) {
    assert.ok("errore" in conDieci(l), l);
  }
});

test("rifiuta nome utente e password nel link", () => {
  for (const l of [
    "https://user:pass@drive.google.com/drive/folders/x",
    "https://user@drive.google.com/drive/folders/x",
    "https://drive.google.com@evil.com/x",
  ]) {
    assert.ok("errore" in conDieci(l), l);
  }
});

test("rifiuta un link vuoto, mancante, non testo, troppo lungo o non valido", () => {
  for (const l of ["", "   ", undefined, null, 42, {}, "drive.google.com/drive/folders/x", "https://"]) {
    assert.ok("errore" in conDieci(l), String(l));
  }
  const lungo = `https://drive.google.com/drive/folders/${"a".repeat(FOTO_LINK_MAX)}`;
  assert.ok("errore" in conDieci(lungo));
  const alLimite = `https://drive.google.com/${"a".repeat(FOTO_LINK_MAX - "https://drive.google.com/".length)}`;
  assert.equal(alLimite.length, FOTO_LINK_MAX);
  assert.equal(conDieci(alLimite).dieci, alLimite);
  for (const x of [undefined, null, "x", [], { dieci: buono }]) {
    assert.ok("errore" in leggiLinkFoto(x), JSON.stringify(x));
  }
});

test("l'errore dice quale giornata ha il link sbagliato", () => {
  assert.match(conDieci("http://drive.google.com/x").errore, /giovedì 10 dicembre/);
  assert.match(conUndici("https://evil.com/x").errore, /venerdì 11 dicembre/);
  assert.match(leggiUnLinkFoto("", "undici").errore, /venerdì 11 dicembre.*manca/);
});

test("niente trattini lunghi né medi nel testo, nell'oggetto e negli errori", () => {
  const testi = [FOTO_OGGETTO, ...Object.values(FOTO_TESTO)];
  for (const l of ["", "http://x", "https://evil.com", "https://u:p@drive.google.com", "x".repeat(600)]) {
    for (const g of ["dieci", "undici"]) testi.push(leggiUnLinkFoto(l, g).errore);
  }
  for (const t of testi) {
    assert.equal(typeof t, "string");
    assert.doesNotMatch(t, /[\u2013\u2014]/, t);
  }
});

test("il testo è quello approvato, senza link scritti dentro", () => {
  assert.equal(FOTO_OGGETTO, "«Vivere più a lungo»: le foto delle due giornate");
  assert.equal(FOTO_TESTO.saluto, "Buongiorno a tutte e a tutti,");
  assert.equal(FOTO_TESTO.bottoneDieci, "Giovedì 10 dicembre, PalaMazzola");
  assert.equal(FOTO_TESTO.bottoneUndici, "Venerdì 11 dicembre, Teatro Fusco");
  assert.match(FOTO_TESTO.richiesta, /soprattutto se sono minorenni\.$/);
  assert.match(FOTO_TESTO.rimozioneDopo, /Per gli studenti minorenni può scriverci anche un genitore\.$/);
  for (const t of Object.values(FOTO_TESTO)) {
    assert.doesNotMatch(t, /https?:|drive\.google|@/, t);
  }
});

test("per togliere una foto si scrive al contatto privacy dell'informativa, con l'oggetto già scritto", () => {
  const informativa = readFileSync(
    new URL("../app/eventi/vivere-piu-a-lungo/informativa-immagini/content.ts", import.meta.url),
    "utf8",
  );
  const m = /export const CONTATTO_PRIVACY = "([^"]+)";/.exec(informativa);
  assert.ok(m, "CONTATTO_PRIVACY non trovato nell'informativa");
  assert.equal(FOTO_CONTATTO, m[1]);
  assert.equal(
    mailtoConOggetto(FOTO_CONTATTO, FOTO_TESTO.rimozioneOggetto),
    "mailto:info@bioergotech.org?subject=Rimozione%20foto",
  );
});

test("chi è sia studente sia docente conta una volta, fra gli studenti", () => {
  // Come escono da destinatariUnici: prima gli studenti, poi i docenti senza doppioni.
  const destinatari = [
    { rif: "iscrizione a", nome: "", email: "s1@example.org" },
    { rif: "iscrizione b", nome: "", email: "s2@example.org" },
    { rif: "adesione c", nome: "", email: "r1@example.org" },
    { rif: "docente d", nome: "", email: "d1@example.org" },
  ];
  assert.deepEqual(contaDestinatariFoto(destinatari), { studenti: 2, docenti: 2, totale: 4 });
  assert.deepEqual(contaDestinatariFoto([]), { studenti: 0, docenti: 0, totale: 0 });
});

test("le chiavi sono nuove e non si confondono con quelle degli altri avvisi", () => {
  assert.equal(CHIAVE_AVVISO_FOTO, "avviso_foto_evento_inviato_at");
  assert.equal(CHIAVE_ESITO_AVVISO_FOTO, "avviso_foto_evento_esito");
});

test("toglie i caratteri invisibili del copia e incolla prima del controllo", () => {
  for (const c of ["​", "‌", "‍", "⁠", "﻿"]) {
    assert.deepEqual(conDieci(`${c}${buono}${c} `), { dieci: buono, undici: FINTI.undici });
  }
  assert.ok("errore" in conDieci("​​"));
});
