"use client";

/**
 * Le email una tantum dello staff, ognuna con il suo bottone: il
 * ringraziamento dopo l'evento agli studenti, le foto dell'evento a
 * studenti e docenti, l'attestato ai docenti, le notizie dal percorso agli
 * studenti, l'avviso ai docenti sulle squadre e l'avviso agli studenti sulle
 * riflessioni.
 *
 * Ogni scheda dice a chi parte e quanti sono, mostra il testo esatto
 * dell'email prima di premere, chiede conferma e parte una volta sola: la
 * rotta prenota l'invio e un secondo clic, o un collega nello stesso
 * momento, riceve "gia inviato". Dopo l'invio la scheda dice quando e con
 * quale esito. L'invio vero e in `lib/eventi/licei-avvisi.ts`.
 */

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import {
  NOTIZIE_STUDENTI_TESTO,
  oggettoNotizie,
  AVVISO_RIFLESSIONI_OGGETTO,
  AVVISO_RIFLESSIONI_TESTO,
  AVVISO_SQUADRE_OGGETTO,
  AVVISO_SQUADRE_TESTO,
  INFORMATIVA_STUDENTI_PATH,
  SITE_URL,
} from "../content";
// Solo i tipi: i moduli sono del server.
import type { EsitoAvviso, StatoAvviso } from "@/lib/eventi/licei-avvisi";
import type {
  StatoAvvisoAttestatoDocenti,
  StatoAvvisoFoto,
  StatoAvvisoNotizie,
  StatoAvvisoRingraziamento,
  StatoAvvisoRiflessioni,
  StatoAvvisoSquadre,
  StatoAvvisoTalk,
} from "@/lib/eventi/licei-server";
import {
  BUCKET_IMMAGINI_NOTIZIE,
  POST_INSTAGRAM_MAX,
  SOCIAL,
  TITOLO_POST_MAX,
  leggiPostInstagram,
} from "@/lib/social";
// Solo testo e regole, senza rete: si puo importare anche qui.
import {
  RINGRAZIAMENTO_OGGETTO,
  RINGRAZIAMENTO_PDF_PATH,
  RINGRAZIAMENTO_TESTO,
} from "@/lib/eventi/licei-ringraziamento";
import {
  FOTO_CONTATTO,
  FOTO_OGGETTO,
  FOTO_TESTO,
  GIORNI_FOTO,
  GIORNO_FOTO_LABEL,
  leggiLinkFoto,
  leggiUnLinkFoto,
  type GiornoFoto,
} from "@/lib/eventi/licei-foto";
import { ATTESTATO_DOCENTI_OGGETTO, ATTESTATO_DOCENTI_TESTO } from "../attestato/docenti";

const dataOra = (iso: string): string =>
  new Date(iso).toLocaleString("it-IT", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const testoEsito = (e: EsitoAvviso): string =>
  `${e.inviate} email partite su ${e.destinatari}${
    e.fallite > 0 ? `, ${e.fallite} non ${e.fallite === 1 ? "riuscita" : "riuscite"} (i dettagli sono nei log)` : ""
  }`;

const ANTEPRIMA_P: React.CSSProperties = { margin: "0 0 8px" };

/** La scheda comune a ogni avviso. */
function AvvisoUnaTantum({
  titolo,
  descrizione,
  stato,
  onStato,
  azione,
  azioneProva,
  conferma,
  bottone,
  conteggio,
  vuoto,
  blocco,
  onErrore,
  corpo,
  campi,
  pronto = true,
  anteprima,
}: {
  titolo: string;
  descrizione: React.ReactNode;
  stato: StatoAvviso;
  onStato: (s: Partial<StatoAvviso>) => void;
  /** L'azione per la rotta dello staff. */
  azione: string;
  /** L'azione dell'invio di prova a chi preme, se l'avviso la prevede. */
  azioneProva?: string;
  /** La domanda prima dell'invio. */
  conferma: string;
  bottone: string;
  /** Accanto al bottone: a quanti parte. Null: a nessuno, e il bottone resta spento. */
  conteggio: string | null;
  /** Il testo quando non ci sono destinatari. */
  vuoto: string;
  /** Al posto del bottone, quando l'invio non si puo ancora fare. */
  blocco?: React.ReactNode;
  /** Per i campi di una risposta d'errore propri di un avviso. */
  onErrore?: (data: Record<string, unknown>) => void;
  /** Quello che l'avviso manda in piu alla rotta, con l'invio e con la prova. */
  corpo?: Record<string, unknown>;
  /** Campi da compilare prima di inviare, sopra i bottoni. */
  campi?: React.ReactNode;
  /** Falso finche i campi non sono a posto: i bottoni restano spenti. */
  pronto?: boolean;
  /** Il testo dell'email, come parte. */
  anteprima: React.ReactNode;
}) {
  const [inviando, setInviando] = useState<"tutti" | "prova" | null>(null);
  const [messaggio, setMessaggio] = useState<{ testo: string; errore: boolean } | null>(null);

  const chiama = async (azioneDaFare: string) => {
    const res = await fetch("/api/eventi/licei/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...corpo, azione: azioneDaFare }),
    });
    return { res, data: (await res.json().catch(() => ({}))) as Record<string, unknown> };
  };

  const invia = async () => {
    if (!window.confirm(conferma)) return;
    setInviando("tutti");
    setMessaggio(null);
    try {
      const { res, data } = await chiama(azione);
      if (res.ok) {
        const esito: EsitoAvviso = {
          destinatari: Number(data.destinatari ?? 0),
          inviate: Number(data.inviate ?? 0),
          fallite: Number(data.fallite ?? 0),
        };
        onStato({ inviato_at: typeof data.inviato_at === "string" ? data.inviato_at : new Date().toISOString(), esito });
        setMessaggio({ testo: `Inviato: ${testoEsito(esito)}.`, errore: false });
        return;
      }
      // Gia inviato da un altro, nel frattempo: il pannello lo mostra.
      if (res.status === 409 && typeof data.inviato_at === "string") onStato({ inviato_at: data.inviato_at });
      onErrore?.(data);
      setMessaggio({ testo: typeof data.error === "string" ? data.error : "Invio non riuscito.", errore: true });
    } catch {
      setMessaggio({ testo: "Invio non riuscito: controlla la connessione e riprova.", errore: true });
    } finally {
      setInviando(null);
    }
  };

  const prova = async () => {
    if (!azioneProva) return;
    setInviando("prova");
    setMessaggio(null);
    try {
      const { res, data } = await chiama(azioneProva);
      setMessaggio(
        res.ok
          ? { testo: `Prova inviata a ${String(data.email ?? "te")}.`, errore: false }
          : { testo: typeof data.error === "string" ? data.error : "Prova non inviata.", errore: true },
      );
    } catch {
      setMessaggio({ testo: "Prova non inviata: controlla la connessione e riprova.", errore: true });
    } finally {
      setInviando(null);
    }
  };

  return (
    <div className="card" style={{ padding: 18 }}>
      <div className="flex flex-wrap items-center gap-3" style={{ marginBottom: 4 }}>
        <h2 className="font-semibold text-gray-800" style={{ fontSize: 15, margin: 0 }}>
          {titolo}
        </h2>
        {stato.inviato_at ? (
          <span className="badge" style={{ background: "#0A7A661A", color: "#0A7A66" }}>
            Inviato
          </span>
        ) : (
          <span className="badge" style={{ background: "#8A61001A", color: "#8A6100" }}>
            Non ancora inviato
          </span>
        )}
      </div>
      <p className="text-sm text-gray-600" style={{ lineHeight: 1.7, marginBottom: 12 }}>
        {descrizione}
      </p>

      {stato.inviato_at ? (
        <p className="text-sm" style={{ color: "var(--text-dark)", lineHeight: 1.7, margin: "0 0 12px" }}>
          Inviato il {dataOra(stato.inviato_at)}
          {stato.esito ? `: ${testoEsito(stato.esito)}.` : "."}
        </p>
      ) : blocco ? (
        blocco
      ) : (
        <>
        {campi}
        <div className="flex flex-wrap items-center gap-3" style={{ marginBottom: 12 }}>
          <Button type="button" disabled={inviando !== null || conteggio === null || !pronto} onClick={invia}>
            <i className="fas fa-envelope" style={{ marginRight: 8 }} />
            {inviando === "tutti" ? "Invio in corso…" : bottone}
          </Button>
          {azioneProva && (
            <Button type="button" variant="outline" disabled={inviando !== null || !pronto} onClick={prova}>
              {inviando === "prova" ? "Invio della prova…" : "Invia una prova a me"}
            </Button>
          )}
          <span style={{ fontSize: 12.5, color: "var(--text-light)" }}>{conteggio ?? vuoto}</span>
        </div>
        </>
      )}

      {messaggio && (
        <p
          role={messaggio.errore ? "alert" : "status"}
          style={{
            color: messaggio.errore ? "#E74C6F" : "#0A7A66",
            fontSize: 13.5,
            margin: "0 0 12px",
            lineHeight: 1.6,
          }}
        >
          {messaggio.testo}
        </p>
      )}

      <details className="text-sm text-gray-600">
        <summary style={{ cursor: "pointer", fontWeight: 600, color: "var(--text-dark)" }}>
          Il testo dell&apos;email
        </summary>
        <div
          style={{
            marginTop: 10,
            background: "var(--bg-light)",
            borderRadius: 10,
            padding: "12px 14px",
            lineHeight: 1.7,
          }}
        >
          {anteprima}
        </div>
      </details>
    </div>
  );
}

/**
 * L'avviso una tantum agli studenti: da ora i docenti dell'istituto leggono
 * riflessioni e domande delle consegne salvate dopo l'avviso nel box della
 * lezione, e quelle di prima tre giorni dopo che la piattaforma lo segnala
 * allo studente, salvo un suo no. Il bottone resta spento finche manca la
 * migrazione: annuncerebbe una funzione che non c'e ancora.
 */
export function AvvisoRiflessioni({
  stato,
  onAggiornato,
}: {
  stato: StatoAvvisoRiflessioni | null;
  onAggiornato: (s: StatoAvvisoRiflessioni) => void;
}) {
  if (!stato) return null;
  const informativaUrl = `${SITE_URL}${INFORMATIVA_STUDENTI_PATH}`;

  return (
    <AvvisoUnaTantum
      titolo="Avviso agli studenti sulle riflessioni"
      descrizione={
        <>
          I docenti dell&apos;istituto leggono riflessione e domanda delle consegne salvate dopo
          l&apos;avviso nel box della lezione; le precedenti tre giorni dopo che la piattaforma lo
          segnala allo studente, a meno che scelga che restino allo staff. I commenti restano sempre
          allo staff. Questa email lo comunica a tutti gli iscritti, confermati e in attesa. Parte una
          volta sola.
        </>
      }
      stato={stato}
      onStato={(p) => onAggiornato({ ...stato, ...p })}
      azione="avviso_riflessioni"
      conferma={`Inviare l'avviso sulle riflessioni a ${stato.iscritti} iscritti (confermati e in attesa)? Si può inviare una volta sola.`}
      bottone="Invia avviso sulle riflessioni"
      conteggio={stato.iscritti === 0 ? null : `${stato.iscritti} iscritti, un'email per indirizzo.`}
      vuoto="Nessuno studente iscritto per ora."
      blocco={
        stato.colonna === "assente" ? (
          <p className="text-sm" style={{ color: "#8A6100", lineHeight: 1.7, margin: "0 0 12px" }}>
            Prima applica la migrazione 20261215000000: senza la colonna condivisa_referente_at
            l&apos;avviso annuncerebbe una funzione non ancora attiva.
          </p>
        ) : stato.colonna === "errore" ? (
          <p className="text-sm" style={{ color: "#B44A5E", lineHeight: 1.7, margin: "0 0 12px" }}>
            Non è stato possibile verificare la migrazione: ricarica il pannello.
          </p>
        ) : undefined
      }
      onErrore={(data) => {
        if (data.colonna === "assente") onAggiornato({ ...stato, colonna: "assente" });
      }}
      anteprima={
        <>
          <p style={ANTEPRIMA_P}>
            <strong>Oggetto:</strong> {AVVISO_RIFLESSIONI_OGGETTO}
          </p>
          <p style={ANTEPRIMA_P}>Ciao (nome dello studente),</p>
          <p style={ANTEPRIMA_P}>{AVVISO_RIFLESSIONI_TESTO.apertura}</p>
          <p style={{ ...ANTEPRIMA_P, overflowWrap: "anywhere" }}>
            {AVVISO_RIFLESSIONI_TESTO.informativa}{" "}
            <a href={informativaUrl} target="_blank" rel="noreferrer" style={{ color: "var(--primary-dark)" }}>
              {informativaUrl}
            </a>
            .
          </p>
          <p style={{ margin: 0 }}>{AVVISO_RIFLESSIONI_TESTO.dubbi}</p>
        </>
      }
    />
  );
}

/**
 * L'avviso sul prossimo talk, ai docenti o agli studenti: perche e
 * importante esserci e come iscriversi. Una volta per talk; prima si puo
 * mandarne una prova a se stessi.
 */
export function AvvisoTalk({
  chi,
  stato,
  onAggiornato,
}: {
  chi: "docenti" | "studenti";
  stato: StatoAvvisoTalk | null;
  onAggiornato: (s: StatoAvvisoTalk) => void;
}) {
  if (!stato) return null;
  const n = stato.destinatari;
  const t = stato.talk;
  const docenti = chi === "docenti";
  const etichetta = docenti ? "docenti" : "studenti";

  return (
    <AvvisoUnaTantum
      titolo={`Avviso ${docenti ? "ai docenti" : "agli studenti"} sul prossimo talk`}
      descrizione={
        <>
          {docenti
            ? "Un'email a ogni docente (referenti delle adesioni confermate e docenti del progetto, un indirizzo per persona)"
            : "Un'email a ogni studente iscritto al percorso, confermato o in attesa, un indirizzo per persona"}
          : perché è importante partecipare al prossimo talk e come iscriversi. Non contiene il link
          della riunione: lo vede chi si iscrive dalla pagina del talk. Le risposte arrivano a
          info@bioergotech.org. Prima puoi mandarne una prova a te. Parte una volta per talk.
        </>
      }
      stato={stato}
      onStato={(p) => onAggiornato({ ...stato, ...p })}
      azione={`avviso_talk_${chi}`}
      azioneProva={`avviso_talk_${chi}_prova`}
      conferma={`Inviare l'avviso sul talk a ${n ?? 0} ${etichetta}? Si può inviare una volta sola.`}
      bottone={`Invia ${docenti ? "ai docenti" : "agli studenti"}`}
      conteggio={t && n ? `${n} ${etichetta}, un'email per indirizzo.` : null}
      vuoto={
        !t
          ? "Nessun talk in programma."
          : docenti
            ? "Nessun docente con un'adesione confermata per ora."
            : "Nessuno studente iscritto per ora."
      }
      blocco={
        n === null ? (
          <p className="text-sm" style={{ color: "#B44A5E", lineHeight: 1.7, margin: "0 0 12px" }}>
            Non è stato possibile contare i destinatari: ricarica il pannello.
          </p>
        ) : undefined
      }
      anteprima={
        t ? (
          <>
            <p style={ANTEPRIMA_P}>
              <strong>Oggetto:</strong> {t.oggetto}
            </p>
            <p style={ANTEPRIMA_P}>{docenti ? "Gentile (nome e cognome del docente)," : "Ciao (nome),"}</p>
            {t.paragrafi.slice(0, 4).map((x, i) => (
              <p key={i} style={i === 1 ? { ...ANTEPRIMA_P, fontWeight: 600 } : ANTEPRIMA_P}>
                {x}
              </p>
            ))}
            <p style={ANTEPRIMA_P}>[Bottone: {docenti ? "La pagina del talk" : "Iscriviti al talk"}]</p>
            {t.paragrafi.slice(4).map((x, i) => (
              <p key={`r${i}`} style={ANTEPRIMA_P}>
                {x}
              </p>
            ))}
            <p style={{ margin: 0 }}>
              {docenti ? AVVISO_SQUADRE_TESTO.firma.join(" ") : "Un saluto, Guido Putignano, Fondazione bioERGOtech"}
            </p>
          </>
        ) : (
          <p style={{ margin: 0 }}>Nessun talk in programma.</p>
        )
      }
    />
  );
}

/**
 * L'avviso una tantum ai docenti: le squadre vanno da 1 a 6, i problemi
 * segnalati sono stati risolti, e se qualcosa non va ce lo scrivono. Parte
 * ai referenti delle adesioni confermate e ai docenti del progetto. Prima si
 * puo mandarne una prova a se stessi.
 */
export function AvvisoSquadre({
  stato,
  onAggiornato,
}: {
  stato: StatoAvvisoSquadre | null;
  onAggiornato: (s: StatoAvvisoSquadre) => void;
}) {
  if (!stato) return null;
  const n = stato.docenti;

  return (
    <AvvisoUnaTantum
      titolo="Avviso ai docenti sulle squadre"
      descrizione={
        <>
          Un&apos;email a ogni docente: i referenti delle adesioni confermate e i docenti del progetto
          di quegli istituti, un indirizzo per persona. Dice che le squadre vanno da 1 a 6 studenti,
          quali problemi segnalati sono stati risolti, e chiede un riscontro. Le risposte arrivano a
          info@bioergotech.org. Prima puoi mandarne una prova a te. Parte una volta sola.
        </>
      }
      stato={stato}
      onStato={(p) => onAggiornato({ ...stato, ...p })}
      azione="avviso_squadre"
      azioneProva="avviso_squadre_prova"
      conferma={`Inviare l'avviso sulle squadre a ${n ?? 0} docenti? Si può inviare una volta sola.`}
      bottone="Invia ai docenti"
      conteggio={n ? `${n} docenti, un'email per indirizzo.` : null}
      vuoto="Nessun docente con un'adesione confermata per ora."
      blocco={
        n === null ? (
          <p className="text-sm" style={{ color: "#B44A5E", lineHeight: 1.7, margin: "0 0 12px" }}>
            Non è stato possibile contare i docenti: ricarica il pannello.
          </p>
        ) : undefined
      }
      anteprima={
        <>
          <p style={ANTEPRIMA_P}>
            <strong>Oggetto:</strong> {AVVISO_SQUADRE_OGGETTO}
          </p>
          <p style={ANTEPRIMA_P}>Gentile (nome e cognome del docente),</p>
          <p style={ANTEPRIMA_P}>{AVVISO_SQUADRE_TESTO.apertura}</p>
          <p style={ANTEPRIMA_P}>{AVVISO_SQUADRE_TESTO.squadre}</p>
          <p style={{ margin: "0 0 4px" }}>{AVVISO_SQUADRE_TESTO.correzioniIntro}</p>
          <ul style={{ margin: "0 0 8px", paddingLeft: 20, listStyle: "disc" }}>
            {AVVISO_SQUADRE_TESTO.correzioni.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <p style={ANTEPRIMA_P}>{AVVISO_SQUADRE_TESTO.riscontro}</p>
          <p style={ANTEPRIMA_P}>{AVVISO_SQUADRE_TESTO.grazie}</p>
          <p style={{ margin: 0 }}>
            {AVVISO_SQUADRE_TESTO.firma.map((riga, i) => (
              <span key={riga}>
                {i > 0 && <br />}
                {riga}
              </span>
            ))}
          </p>
        </>
      }
    />
  );
}

/** Lato lungo delle immagini dei post nell'email: bastano per miniature da 150 px nitide. */
const LATO_IMMAGINE = 600;

/**
 * Riduce un'immagine a `LATO_IMMAGINE` px sul lato lungo e la ricodifica in
 * JPEG: una grafica di Instagram da 1080 px e qualche MB diventa qualche
 * decina di KB, e l'email si apre in fretta anche col telefono.
 */
async function riduciImmagine(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scala = Math.min(1, LATO_IMMAGINE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scala);
  canvas.height = Math.round(bitmap.height * scala);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((ok, ko) =>
    canvas.toBlob((b) => (b ? ok(b) : ko(new Error("toBlob"))), "image/jpeg", 0.85),
  );
}

type RigaPost = { url: string; titolo: string; immagine: string };

/**
 * Le notizie dal percorso agli studenti iscritti: il prossimo talk, il
 * percorso su Instagram con gli ultimi post e le squadre fino a 6. Per ogni
 * post lo staff incolla il link, scrive una riga e, se vuole, carica la
 * grafica del post: Instagram non la da senza le sue API. L'anteprima segue
 * i campi, e la prova parte con quello che c'e scritto in quel momento.
 * Una volta per edizione.
 */
export function AvvisoNotizie({
  stato,
  onAggiornato,
}: {
  stato: StatoAvvisoNotizie | null;
  onAggiornato: (s: StatoAvvisoNotizie) => void;
}) {
  const [righe, setRighe] = useState<RigaPost[]>(() =>
    Array.from({ length: POST_INSTAGRAM_MAX }, () => ({ url: "", titolo: "", immagine: "" })),
  );
  const [caricando, setCaricando] = useState<number | null>(null);
  const [erroreImmagine, setErroreImmagine] = useState<string | null>(null);
  if (!stato) return null;

  const letti = leggiPostInstagram(righe);
  const post = "post" in letti ? letti.post : [];
  const errore = "errore" in letti ? letti.errore : null;
  const T = NOTIZIE_STUDENTI_TESTO;
  const cambia = (i: number, campo: keyof RigaPost, valore: string) =>
    setRighe((r) => r.map((x, j) => (j === i ? { ...x, [campo]: valore } : x)));

  const carica = async (i: number, file: File | undefined) => {
    if (!file) return;
    setCaricando(i);
    setErroreImmagine(null);
    try {
      if (!file.type.startsWith("image/")) throw new Error("Scegli un'immagine (JPEG, PNG o WebP).");
      const jpeg = await riduciImmagine(file).catch(() => {
        throw new Error("Questa immagine non si apre. Prova a salvarla come JPEG o PNG.");
      });
      const res = await fetch("/api/eventi/licei/admin/immagine", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tipo: "image/jpeg", size: jpeg.size }),
      });
      const data = (await res.json().catch(() => ({}))) as { path?: string; token?: string; url?: string; error?: string };
      if (!res.ok || !data.path || !data.token || !data.url) throw new Error(data.error || "Caricamento non riuscito.");
      const { error } = await createClient()
        .storage.from(BUCKET_IMMAGINI_NOTIZIE)
        .uploadToSignedUrl(data.path, data.token, jpeg, { contentType: "image/jpeg" });
      if (error) throw new Error("Caricamento non riuscito. Riprova.");
      cambia(i, "immagine", data.url);
    } catch (err) {
      setErroreImmagine(err instanceof Error ? err.message : "Caricamento non riuscito.");
    } finally {
      setCaricando(null);
    }
  };

  const conImmagine = post.filter((x) => x.immagine);
  const senzaImmagine = post.filter((x) => !x.immagine);

  return (
    <AvvisoUnaTantum
      titolo="Notizie dal percorso agli studenti"
      descrizione={
        <>
          Un&apos;email a tutti gli iscritti, confermati e in attesa: il prossimo talk, il percorso su
          Instagram con gli ultimi post e le squadre fino a 6. È una comunicazione sul percorso, quindi
          può andare a tutti; per questo i post devono parlare del percorso. Per ogni post incolla il
          link (dall&apos;app: Condividi, Copia link), scrivi una riga e carica la grafica del post: con
          l&apos;immagine l&apos;email convince molto di più. Poi guarda l&apos;anteprima e manda prima
          una prova a te. Parte una volta sola.
        </>
      }
      stato={stato}
      onStato={(p) => onAggiornato({ ...stato, ...p })}
      azione="avviso_notizie"
      azioneProva="avviso_notizie_prova"
      corpo={{ post }}
      pronto={errore === null && caricando === null}
      conferma={`Inviare le notizie dal percorso a ${stato.iscritti} iscritti (confermati e in attesa), con ${post.length} post di Instagram? Si può inviare una volta sola.`}
      bottone="Invia agli studenti"
      conteggio={stato.iscritti === 0 ? null : `${stato.iscritti} iscritti, un'email per indirizzo.`}
      vuoto="Nessuno studente iscritto per ora."
      campi={
        <div style={{ display: "grid", gap: 10, marginBottom: 12 }}>
          {righe.map((r, i) => (
            <div
              key={i}
              className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto]"
              style={{ gap: 8, alignItems: "center" }}
            >
              <Input
                aria-label={`Link del post ${i + 1}`}
                placeholder={`Link del post ${i + 1} (https://www.instagram.com/p/...)`}
                value={r.url}
                onChange={(e) => cambia(i, "url", e.target.value)}
              />
              <Input
                aria-label={`Descrizione del post ${i + 1}`}
                placeholder="Una riga, es. Il talk di lunedì con Emanuele Memmola"
                maxLength={TITOLO_POST_MAX}
                value={r.titolo}
                onChange={(e) => cambia(i, "titolo", e.target.value)}
              />
              <div className="flex items-center gap-2">
                {r.immagine ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.immagine}
                      alt=""
                      width={40}
                      height={40}
                      style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 6 }}
                    />
                    <Button type="button" size="sm" variant="outline" onClick={() => cambia(i, "immagine", "")}>
                      Togli
                    </Button>
                  </>
                ) : (
                  <label
                    className="text-sm"
                    style={{
                      cursor: caricando === null ? "pointer" : "wait",
                      border: "1px dashed var(--border-color)",
                      borderRadius: 8,
                      padding: "7px 12px",
                      whiteSpace: "nowrap",
                      color: "var(--text-dark)",
                    }}
                  >
                    {caricando === i ? "Caricamento…" : "Carica immagine"}
                    <input
                      type="file"
                      accept="image/*"
                      aria-label={`Immagine del post ${i + 1}`}
                      disabled={caricando !== null}
                      style={{ display: "none" }}
                      onChange={(e) => {
                        void carica(i, e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
            </div>
          ))}
          {(errore || erroreImmagine) && (
            <p role="alert" style={{ color: "#B44A5E", fontSize: 13, margin: 0 }}>
              {errore || erroreImmagine}
            </p>
          )}
        </div>
      }
      anteprima={
        <>
          <p style={ANTEPRIMA_P}>
            <strong>Oggetto:</strong> {oggettoNotizie(stato.talk)}
          </p>
          <p style={ANTEPRIMA_P}>Ciao (nome dello studente), {T.apertura}</p>
          {stato.talk ? (
            <p style={ANTEPRIMA_P}>
              <strong>{T.talkTitolo}</strong> (con l&apos;immagine del talk): «{stato.talk.titolo}», {stato.talk.relatore}.{" "}
              {stato.talk.quando} . {stato.talk.luogo}. {T.talkInvito} [{T.talkBottone}]
            </p>
          ) : (
            <p style={{ ...ANTEPRIMA_P, color: "#8A6100" }}>
              Nessun talk in programma: la parte sul talk non compare.
            </p>
          )}
          <div style={{ background: "#0A1628", color: "#CBD5E1", borderRadius: 10, padding: "14px 16px", margin: "0 0 8px" }}>
            <p style={{ margin: "0 0 4px", color: "#fff", fontWeight: 700 }}>{T.instagramTitolo}</p>
            <p style={{ margin: "0 0 8px" }}>{T.instagram}</p>
            {post.length > 0 && <p style={{ margin: "0 0 6px", fontSize: 12.5, color: "#94A3B8" }}>{T.instagramPost}</p>}
            {conImmagine.length > 0 && (
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                {conImmagine.map((x) => (
                  <a key={x.url} href={x.url} target="_blank" rel="noreferrer" style={{ width: 120, color: "#CFFAEC", fontSize: 12 }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={x.immagine} alt="" style={{ width: 120, height: "auto", borderRadius: 6, display: "block" }} />
                    <span style={{ display: "block", marginTop: 4 }}>{x.titolo || T.postSenzaTitolo}</span>
                  </a>
                ))}
              </div>
            )}
            {senzaImmagine.length > 0 && (
              <ul style={{ margin: "0 0 8px", paddingLeft: 20, listStyle: "disc" }}>
                {senzaImmagine.map((x) => (
                  <li key={x.url} style={{ overflowWrap: "anywhere" }}>
                    <a href={x.url} target="_blank" rel="noreferrer" style={{ color: "#5EEAC4" }}>
                      {x.titolo || T.postSenzaTitolo}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <p style={{ margin: 0, color: "#00C896", fontWeight: 700 }}>
              [{T.instagramBottone}] ({SOCIAL.instagram})
            </p>
          </div>
          <p style={ANTEPRIMA_P}>
            <strong>{T.squadreTitolo}</strong>. {T.squadre}
          </p>
          <p style={{ margin: 0 }}>{T.problemi}</p>
        </>
      }
    />
  );
}

/**
 * Il ringraziamento dopo l'evento, agli studenti con l'iscrizione
 * confermata (gli stessi del questionario): le foto in arrivo, la call sul
 * progetto, i risultati del questionario e il pulsante per scaricare il
 * riepilogo in PDF. La parte sui volontari va solo a chi ha scelto la
 * newsletter e le future iniziative. Si puo mandare anche a percorso chiuso.
 */
export function AvvisoRingraziamento({
  stato,
  onAggiornato,
}: {
  stato: StatoAvvisoRingraziamento | null;
  onAggiornato: (s: StatoAvvisoRingraziamento) => void;
}) {
  if (!stato) return null;
  const T = RINGRAZIAMENTO_TESTO;
  const pdfUrl = `${SITE_URL}${RINGRAZIAMENTO_PDF_PATH}`;
  const n = stato.destinatari;
  const v = stato.conVolontari;
  const volontari = v === null ? "" : v === 1 ? ", 1 con la parte sui volontari" : `, ${v} con la parte sui volontari`;
  const info = (prima: string, dopo: string) => (
    <>
      {prima} info@bioergotech.org {dopo}
    </>
  );

  return (
    <AvvisoUnaTantum
      titolo="Ringraziamento dopo l'evento, agli studenti"
      descrizione={
        <>
          Il grazie per le due giornate, le foto in arrivo con un&apos;email a parte, la call sul
          progetto e i risultati del questionario, con un pulsante per scaricare il{" "}
          <a href={RINGRAZIAMENTO_PDF_PATH} target="_blank" rel="noreferrer" style={{ color: "var(--primary-dark)", fontWeight: 600 }}>
            riepilogo in PDF
          </a>{" "}
          (l&apos;invio a tutti non accetta allegati). Va agli studenti con l&apos;iscrizione
          confermata, gli stessi del questionario. La parte sui volontari solo a chi ha scelto la
          newsletter e le future iniziative, come dice l&apos;informativa. Parte una volta sola, anche a
          percorso chiuso.
        </>
      }
      stato={stato}
      onStato={(p) => onAggiornato({ ...stato, ...p })}
      azione="avviso_ringraziamento"
      azioneProva="avviso_ringraziamento_prova"
      conferma={`Inviare il ringraziamento a ${n ?? 0} studenti con l'iscrizione confermata${volontari}? Si può inviare una volta sola.`}
      bottone="Invia il ringraziamento"
      conteggio={
        n === null
          ? null
          : n === 0
            ? null
            : `${n} ${n === 1 ? "studente" : "studenti"}, un'email per indirizzo${volontari}.`
      }
      vuoto={
        n === null
          ? "Non riesco a leggere i destinatari: ricarica il pannello."
          : "Nessuno studente con l'iscrizione confermata."
      }
      anteprima={
        <>
          <p style={ANTEPRIMA_P}>
            <strong>Oggetto:</strong> {RINGRAZIAMENTO_OGGETTO}
          </p>
          <p style={ANTEPRIMA_P}>{T.saluto}</p>
          <p style={ANTEPRIMA_P}>{T.grazie}</p>
          <p style={ANTEPRIMA_P}>{T.contributo}</p>
          <p style={ANTEPRIMA_P}>
            <strong>{T.fotoTitolo}</strong>. {T.foto}
          </p>
          <p style={ANTEPRIMA_P}>
            <strong>{T.parereTitolo}</strong>. {info(T.parere, T.parereDopo)}
          </p>
          <p style={ANTEPRIMA_P}>
            <strong>{T.volontariTitolo}</strong> <em>(solo a chi ha scelto le future iniziative)</em>.{" "}
            {info(T.volontari, T.volontariDopo)}
          </p>
          <p style={{ ...ANTEPRIMA_P, fontSize: 12.5 }}>
            {T.revoca} info@bioergotech.org.
          </p>
          <p style={ANTEPRIMA_P}>
            <strong>{T.questionarioTitolo}</strong>. {T.questionario}
          </p>
          <ul style={{ margin: "0 0 8px", paddingLeft: 20, listStyle: "disc" }}>
            {T.punti.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p style={ANTEPRIMA_P}>{T.sintesi}</p>
          <p style={{ ...ANTEPRIMA_P, overflowWrap: "anywhere" }}>
            [{T.pdfBottone}] ({pdfUrl})
          </p>
          <p style={{ margin: 0 }}>
            {T.saluti}
            <br />
            {T.firma}
          </p>
        </>
      }
    />
  );
}

/** In evidenza nella scheda delle foto: il controllo da fare prima di premere. */
const PROMEMORIA_FOTO =
  "Prima di inviare, controlla le cartelle: non devono esserci studenti riconoscibili che nell'elenco della loro scuola non hanno la scelta A, e i link non devono portare a foto che non vuoi mostrare, come quelle della cena.";

/**
 * Le foto dell'evento, a studenti e docenti: i due link alle cartelle di
 * Google Drive, uno per giornata, proposti con le due sottocartelle e
 * controllati mentre si scrive (`leggiLinkFoto`, la stessa regola della
 * rotta). Finche un link non va, i bottoni restano spenti. L'anteprima
 * segue i campi, e la prova parte con i link scritti in quel momento. I
 * link non si salvano. Si puo mandare anche a percorso chiuso.
 */
export function AvvisoFoto({
  stato,
  onAggiornato,
}: {
  stato: StatoAvvisoFoto | null;
  onAggiornato: (s: StatoAvvisoFoto) => void;
}) {
  const [link, setLink] = useState<Record<GiornoFoto, string>>(() => ({ dieci: "", undici: "" }));
  if (!stato) return null;

  const T = FOTO_TESTO;
  const bottoni: Record<GiornoFoto, string> = { dieci: T.bottoneDieci, undici: T.bottoneUndici };
  const letti = leggiLinkFoto(link);
  const errore = "errore" in letti ? letti.errore : null;
  const perGiorno = Object.fromEntries(GIORNI_FOTO.map((g) => [g, leggiUnLinkFoto(link[g], g)])) as Record<
    GiornoFoto,
    ReturnType<typeof leggiUnLinkFoto>
  >;

  const { studenti: s, docenti: d, totale: n } = stato;
  const contati = s !== null && d !== null && n !== null;
  const quanti = (k: number, uno: string, piu: string) => `${k} ${k === 1 ? uno : piu}`;
  const perGruppo = contati ? `${quanti(s, "studente", "studenti")} e ${quanti(d, "docente", "docenti")}` : "";

  return (
    <AvvisoUnaTantum
      titolo="Le foto dell'evento, a studenti e docenti"
      descrizione={
        <>
          Incolla qui sotto i link delle due sottocartelle di Google Drive, una per giornata: non quello della
          cartella principale, che contiene anche le foto della cena. L&apos;email ha due pulsanti, uno per
          giornata, poi una richiesta prima di
          pubblicare sui social e come chiedere di togliere una foto. Va agli studenti con l&apos;iscrizione
          confermata e ai loro docenti, i referenti e i docenti del progetto attivi: un&apos;email
          per indirizzo, e chi è in tutti e due i gruppi la riceve una volta. I link non si salvano, partono solo
          nell&apos;email. Prima puoi mandarne una prova a te. Parte una volta sola, anche a percorso chiuso.
          <strong style={{ display: "block", marginTop: 8, color: "#8A6100" }}>{PROMEMORIA_FOTO}</strong>
        </>
      }
      stato={stato}
      onStato={(p) => onAggiornato({ ...stato, ...p })}
      azione="avviso_foto"
      azioneProva="avviso_foto_prova"
      corpo={"errore" in letti ? link : letti}
      pronto={errore === null}
      conferma={`Inviare le foto a ${quanti(n ?? 0, "persona", "persone")} (${quanti(s ?? 0, "studente", "studenti")} e ${quanti(d ?? 0, "docente", "docenti")})? Si può inviare una volta sola.`}
      bottone="Invia le foto"
      conteggio={!contati || n === 0 ? null : `${quanti(n, "persona", "persone")}, un'email per indirizzo (${perGruppo}).`}
      vuoto={
        contati
          ? "Nessuno studente con l'iscrizione confermata e nessun docente."
          : "Non riesco a leggere i destinatari: ricarica il pannello."
      }
      campi={
        <div style={{ display: "grid", gap: 12, marginBottom: 12 }}>
          {GIORNI_FOTO.map((g) => {
            const r = perGiorno[g];
            const id = `foto-link-${g}`;
            return (
              <div key={g}>
                <label
                  htmlFor={id}
                  className="text-sm"
                  style={{ display: "block", fontWeight: 600, color: "var(--text-dark)", marginBottom: 4 }}
                >
                  Link alle foto di {GIORNO_FOTO_LABEL[g]}
                </label>
                <div className="flex items-center gap-3">
                  <Input
                    id={id}
                    type="url"
                    inputMode="url"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="https://drive.google.com/drive/folders/..."
                    aria-invalid={"errore" in r && link[g].trim() !== ""}
                    aria-describedby={"errore" in r && link[g].trim() !== "" ? `${id}-errore` : undefined}
                    value={link[g]}
                    onChange={(e) => setLink((x) => ({ ...x, [g]: e.target.value }))}
                  />
                  {/* Si apre solo un link che ha passato il controllo. */}
                  {"link" in r ? (
                    <a
                      href={r.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm"
                      style={{ color: "var(--primary-dark)", fontWeight: 600, whiteSpace: "nowrap" }}
                    >
                      Apri
                    </a>
                  ) : (
                    <span className="text-sm" aria-hidden="true" style={{ color: "var(--text-light)", whiteSpace: "nowrap" }}>
                      Apri
                    </span>
                  )}
                </div>
                {"errore" in r && link[g].trim() !== "" && (
                  <p id={`${id}-errore`} role="alert" style={{ color: "#B44A5E", fontSize: 13, margin: "4px 0 0" }}>
                    {r.errore}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      }
      anteprima={
        <>
          <p style={ANTEPRIMA_P}>
            <strong>Oggetto:</strong> {FOTO_OGGETTO}
          </p>
          <p style={ANTEPRIMA_P}>{T.saluto}</p>
          <p style={ANTEPRIMA_P}>{T.intro}</p>
          {GIORNI_FOTO.map((g) => {
            const r = perGiorno[g];
            return (
              <p key={g} style={{ ...ANTEPRIMA_P, overflowWrap: "anywhere" }}>
                [{bottoni[g]}]{" "}
                {"link" in r ? (
                  <>({r.link})</>
                ) : (
                  <span style={{ color: "#B44A5E" }}>
                    ({link[g].trim() === "" ? "link da incollare" : "link da correggere"})
                  </span>
                )}
              </p>
            );
          })}
          <p style={ANTEPRIMA_P}>
            <strong>{T.richiestaTitolo}</strong>. {T.richiesta}
          </p>
          <p style={ANTEPRIMA_P}>
            <strong>{T.rimozioneTitolo}</strong>. {T.rimozione} {FOTO_CONTATTO} {T.rimozioneDopo}
          </p>
          <p style={{ margin: 0 }}>
            {T.saluti}
            <br />
            {T.firma}
          </p>
        </>
      }
    />
  );
}

/**
 * L'attestato di partecipazione ai docenti (senza ore), con il link
 * personale: ai referenti delle scuole con almeno uno studente confermato e
 * ai docenti del progetto attivi. Da quando parte, l'attestato compare anche
 * nell'area docenti. Si puo mandare anche a percorso chiuso.
 */
export function AvvisoAttestatoDocenti({
  stato,
  onAggiornato,
}: {
  stato: StatoAvvisoAttestatoDocenti | null;
  onAggiornato: (s: StatoAvvisoAttestatoDocenti) => void;
}) {
  if (!stato) return null;
  const T = ATTESTATO_DOCENTI_TESTO;
  const n = stato.destinatari;
  const perRuolo =
    stato.referenti === null || stato.docenti === null
      ? ""
      : ` (${stato.referenti} ${stato.referenti === 1 ? "referente" : "referenti"}, ${stato.docenti} ${stato.docenti === 1 ? "docente del progetto" : "docenti del progetto"})`;

  return (
    <AvvisoUnaTantum
      titolo="Attestato di partecipazione, ai docenti"
      descrizione={
        <>
          Il grazie e il link personale per scaricare l&apos;
          <a href="/api/eventi/licei/admin/attestati?anteprima=referente" target="_blank" rel="noreferrer" style={{ color: "var(--primary-dark)", fontWeight: 600 }}>
            attestato di partecipazione
          </a>
          , senza ore. Va al docente referente di ogni scuola con almeno uno studente confermato e ai docenti del progetto
          attivi della stessa scuola; non ai revocati, né a chi non ha accettato le istruzioni. La prova arriva solo a
          te, con il pulsante che apre l&apos;attestato di esempio. Da quando parte, finché gli accessi sono attivi,
          l&apos;attestato compare anche nell&apos;area docenti. Parte una volta sola, anche a percorso chiuso (allora
          l&apos;email non nomina l&apos;area docenti); il link funziona fino alla cancellazione dei dati.
        </>
      }
      stato={stato}
      onStato={(p) => onAggiornato({ ...stato, ...p })}
      azione="avviso_attestato_docenti"
      azioneProva="avviso_attestato_docenti_prova"
      conferma={`Inviare l'attestato a ${n ?? 0} docenti${perRuolo}? Si può inviare una volta sola.`}
      bottone="Invia l'attestato ai docenti"
      conteggio={n === null || n === 0 ? null : `${n} ${n === 1 ? "docente" : "docenti"}, un'email per indirizzo${perRuolo}.`}
      vuoto={n === null ? "Non riesco a leggere i docenti: ricarica il pannello." : "Nessun docente con l'attestato."}
      anteprima={
        <>
          <p style={ANTEPRIMA_P}>
            <strong>Oggetto:</strong> {ATTESTATO_DOCENTI_OGGETTO}
          </p>
          <p style={ANTEPRIMA_P}>Gentile [nome e cognome],</p>
          <p style={ANTEPRIMA_P}>{T.grazie}</p>
          <p style={ANTEPRIMA_P}>{T.rilascio("referente")}</p>
          <p style={{ ...ANTEPRIMA_P, fontSize: 12.5 }}>
            <em>Al docente del progetto:</em> {T.rilascio("docente")}
          </p>
          <p style={ANTEPRIMA_P}>[{T.bottone}] (link personale)</p>
          <p style={ANTEPRIMA_P}>{T.ore}</p>
          <p style={ANTEPRIMA_P}>
            {T.area} <em>(solo se gli accessi sono ancora attivi)</em> {T.link}
          </p>
          <p style={{ margin: 0 }}>
            {T.saluti}
            {T.firma.map((r) => (
              <span key={r}>
                <br />
                {r}
              </span>
            ))}
          </p>
        </>
      }
    />
  );
}
