"use client";

/**
 * Il modulo del sondaggio "Che cosa vorresti da noi?": una pagina sola,
 * pensata per il telefono. Le domande, l'ordine delle opzioni e la
 * validazione vengono da ./regole, le stesse che usa la rotta; qui si
 * controlla prima di inviare, per dire subito che cosa va corretto.
 *
 * Ogni domanda e facoltativa. La 4 e la 6 mostrano l'elenco della 3 e
 * della 5 senza l'opzione gia scelta; l'ordine e casuale ma stabile per lo
 * studente (il seme e l'id dell'invito), con "Altro" in fondo.
 *
 * Nessun salvataggio nel browser: su un computer condiviso le risposte
 * resterebbero a chi viene dopo.
 */

import { useEffect, useRef, useState } from "react";
import { comportamentoScroll, ids } from "../../modulo-utils";
import {
  ALTRO,
  ERRORE_VUOTO,
  MAX_ALTRO,
  SEZIONI,
  SONDAGGIO_CHIUDE_LABEL,
  altreSceglibili,
  cambiaPeriodi,
  domandeVisibili,
  opzioniDomanda,
  riallinea,
  validaSondaggio,
  type Domanda,
  type Opzione,
  type Valori,
} from "./regole";

type Esito = { tipo: "inviato" } | { tipo: "fine"; titolo: string; testo: string };

const idCampo = (d: Domanda) => `s-${d.id}`;

const TESTI = {
  nonRiuscito: "Invio non riuscito. Riprova tra qualche minuto.",
  lenta: "La connessione è troppo lenta: le risposte non sono partite. Riprova.",
  offline: "Sembra che non ci sia connessione: le risposte non sono partite. Riprova.",
  piede: "Le risposte si inviano una volta sola: dopo l'invio non si possono più modificare, quindi ricontrollale prima.",
};

export function SondaggioForm({
  nome,
  conProgetto,
  seme,
  token,
  anteprima,
}: {
  /** Il nome di battesimo, per il saluto; vuoto in anteprima. */
  nome: string;
  /** La squadra ha un progetto consegnato: lo dice il server. */
  conProgetto: boolean;
  /** Per l'ordine delle opzioni, stabile per lo studente. */
  seme: string;
  /** Il token firmato del link; null in anteprima. */
  token: string | null;
  anteprima: boolean;
}) {
  const [valori, setValori] = useState<Valori>({});
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [tentato, setTentato] = useState(false);
  const [invio, setInvio] = useState(false);
  const [messaggio, setMessaggio] = useState<string | null>(null);
  const [esito, setEsito] = useState<Esito | null>(null);
  const riepilogoRef = useRef<HTMLDivElement>(null);
  const esitoRef = useRef<HTMLHeadingElement>(null);

  const visibili = domandeVisibili(conProgetto);
  const ciao = nome ? `Ciao ${nome}` : "Ciao";

  useEffect(() => {
    if (!esito) return;
    window.scrollTo({ top: 0, behavior: comportamentoScroll() });
    esitoRef.current?.focus({ preventScroll: true });
  }, [esito]);

  const aggiorna = (nuovi: Valori) => {
    const v = riallinea(nuovi);
    setValori(v);
    setMessaggio(null);
    // Dopo il primo tentativo gli errori si aggiornano mentre si corregge.
    if (tentato) {
      const r = validaSondaggio(v, { conProgetto });
      setErrori(r.ok ? {} : r.errori);
    }
  };

  const vaiA = (d: Domanda) => {
    const el =
      document.getElementById(idCampo(d)) ?? document.querySelector<HTMLInputElement>(`input[name="${idCampo(d)}"]`);
    el?.scrollIntoView({ behavior: comportamentoScroll(), block: "center" });
    (el as HTMLElement | null)?.focus({ preventScroll: true });
  };

  // Invio dentro un campo (anche "Vai" sulla tastiera del telefono, o
  // Invio su una scelta) non deve mandare il sondaggio: la risposta e
  // definitiva, quindi si manda solo dal pulsante in fondo.
  const bloccaInvioImplicito = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    const el = e.target as HTMLElement;
    if (el.tagName !== "INPUT") return;
    const tipo = (el as HTMLInputElement).type;
    if (tipo === "submit" || tipo === "button") return;
    e.preventDefault();
    if (tipo === "text") el.blur();
  };

  const invia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invio) return;
    setTentato(true);
    setMessaggio(null);
    const v = validaSondaggio(valori, { conProgetto });
    if (!v.ok) {
      setErrori(v.errori);
      requestAnimationFrame(() => {
        riepilogoRef.current?.scrollIntoView({ behavior: comportamentoScroll(), block: "center" });
        riepilogoRef.current?.focus({ preventScroll: true });
      });
      return;
    }
    setErrori({});
    if (anteprima || !token) {
      setMessaggio("Anteprima: le risposte sono valide, ma non vengono salvate.");
      return;
    }

    setInvio(true);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 25000);
    try {
      const res = await fetch("/api/eventi/licei/sondaggio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ t: token, risposte: v.risposte }),
        signal: ctrl.signal,
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; campi?: Record<string, string> };
      if (res.ok) {
        setEsito({ tipo: "inviato" });
        return;
      }
      if (res.status === 409) {
        setEsito({ tipo: "fine", titolo: "Hai già risposto", testo: data.error ?? "" });
        return;
      }
      if (res.status === 410 || res.status === 404) {
        setEsito({
          tipo: "fine",
          titolo: res.status === 410 ? "Il sondaggio è chiuso" : "Il link non è valido",
          testo: data.error ?? "",
        });
        return;
      }
      if (res.status === 400 && data.campi && Object.keys(data.campi).length > 0) {
        setErrori(data.campi);
        requestAnimationFrame(() => riepilogoRef.current?.focus());
        return;
      }
      setMessaggio(data.error ?? TESTI.nonRiuscito);
    } catch {
      setMessaggio(ctrl.signal.aborted ? TESTI.lenta : TESTI.offline);
    } finally {
      clearTimeout(timer);
      setInvio(false);
    }
  };

  if (esito) {
    const titolo = esito.tipo === "inviato" ? (nome ? `Grazie, ${nome}!` : "Grazie!") : esito.titolo;
    const testo = esito.tipo === "inviato" ? "Ti terremo aggiornato sulle opportunità che costruiremo." : esito.testo;
    return (
      <div className="vpq-avviso" role="status">
        <span className="icon-circle icon-circle-primary" aria-hidden="true">
          <i className={`fas ${esito.tipo === "inviato" ? "fa-check" : "fa-circle-info"}`} />
        </span>
        <h1 className="vpq-avviso-titolo" tabIndex={-1} ref={esitoRef}>
          {titolo}
        </h1>
        {testo && <p className="vpq-avviso-testo">{testo}</p>}
      </div>
    );
  }

  const conErrori = visibili.filter((d) => errori[d.id]);
  const erroreVuoto = errori[ERRORE_VUOTO] ?? null;

  return (
    <>
      <header className="vpq-testa">
        <p className="vpq-occhiello">Sondaggio</p>
        <h1 className="vpq-titolo">Dopo il percorso: che cosa vorresti da noi?</h1>
        <p className="vpq-intro vps-intro">
          {ciao}, grazie per aver partecipato a «Vivere più a lungo». Il percorso non finisce con la premiazione: vorremmo
          creare nuove opportunità per chi ha partecipato, e ci serve sapere che cosa interessa a te e alla tua squadra. Non
          possiamo promettere tutto a tutti, ma le tue risposte ci dicono che cosa costruire per primo e a chi proporlo. Ci
          vogliono 3 minuti e ogni domanda è facoltativa.
        </p>
        <p className="vpq-intro vps-intro">
          Le risposte non sono anonime: sono collegate al tuo nome e alla tua squadra, così capiamo che cosa desidera ogni
          gruppo e possiamo ricontattarti. Fino a quando la Commissione non ha deciso il podio nessuno le vede accanto ai
          nomi, solo i totali; poi le legge lo staff della Fondazione. Non hanno alcun effetto sulla valutazione dei
          progetti.
        </p>
        <p className="vpq-intro vps-intro">Puoi rispondere fino a {SONDAGGIO_CHIUDE_LABEL}.</p>
      </header>

      {anteprima && (
        <p className="vpq-anteprima" role="note">
          <i className="fas fa-eye" aria-hidden="true" />
          <span>
            Anteprima per lo staff ({conProgetto ? "squadra con progetto consegnato" : "senza progetto consegnato"}): si può
            compilare per prova, ma niente viene salvato. L&apos;ordine delle opzioni cambia da studente a studente.
          </span>
        </p>
      )}

      <div className="vpl-wrap">
        <div className="card vpl-card">
          <form className="vpl-form" onSubmit={invia} onKeyDown={bloccaInvioImplicito} noValidate>
            {SEZIONI.map((s) => {
              const domande = visibili.filter((d) => d.sezione === s.id);
              if (domande.length === 0) return null;
              return (
                <section key={s.id} className="vps-sezione" aria-labelledby={`sez-${s.id}`}>
                  <h2 className="vpl-sezione-titolo" id={`sez-${s.id}`}>
                    {s.titolo}
                  </h2>
                  {domande.map((d) => (
                    <DomandaCampo
                      key={d.id}
                      d={d}
                      numero={visibili.indexOf(d) + 1}
                      opzioni={opzioniDomanda(d.id, seme, valori)}
                      valori={valori}
                      errore={errori[d.id] ?? null}
                      onChange={aggiorna}
                    />
                  ))}
                </section>
              );
            })}

            <div className="vpl-invio">
              {(conErrori.length > 0 || erroreVuoto) && (
                <div className="vpl-riepilogo-slot">
                  <div className="vpl-riepilogo" ref={riepilogoRef} tabIndex={-1} role="alert">
                    <p className="vpl-riepilogo-titolo">
                      <i className="fas fa-circle-exclamation" aria-hidden="true" />
                      {erroreVuoto && conErrori.length === 0 ? erroreVuoto : "Prima di inviare, controlla queste risposte:"}
                    </p>
                    {conErrori.length > 0 && (
                      <ul>
                        {conErrori.map((d) => (
                          <li key={d.id}>
                            <button type="button" onClick={() => vaiA(d)}>
                              {visibili.indexOf(d) + 1}. {errori[d.id]}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
              <button type="submit" className="btn-primary vpl-invia" disabled={invio} aria-busy={invio || undefined}>
                {invio ? (
                  <>
                    <i className="fas fa-circle-notch fa-spin" aria-hidden="true" />
                    Invio in corso
                  </>
                ) : (
                  <>
                    <i className="fas fa-paper-plane" aria-hidden="true" />
                    Invia le risposte
                  </>
                )}
              </button>
              <p className="vpl-piede" role="status" aria-live="polite">
                {messaggio ?? TESTI.piede}
              </p>
            </div>
          </form>
        </div>
      </div>

      <section className="vps-privacy" aria-labelledby="sondaggio-privacy">
        <h2 id="sondaggio-privacy">Privacy in breve</h2>
        <p>
          Titolare del trattamento: Fondazione bioERGOtech (<a href="mailto:info@bioergotech.org">info@bioergotech.org</a>).
          Usiamo le tue risposte, collegate al tuo nome e alla tua squadra, solo per costruire le opportunità dopo il
          percorso e per ricontattarti, non per valutare i progetti. Base giuridica: il tuo consenso, che dai inviando le
          risposte; rispondere è facoltativo. Le risposte restano nel database della Fondazione e le conserviamo fino al 30
          giugno 2027; dopo teniamo solo i totali. Puoi chiederci in ogni momento di vederle, correggerle o cancellarle
          scrivendo a <a href="mailto:info@bioergotech.org">info@bioergotech.org</a>, e puoi rivolgerti al Garante per la
          protezione dei dati personali.
        </p>
      </section>
    </>
  );
}

/* ── Una domanda ──────────────────────────────────────────────────────── */

const testo = (v: unknown) => (typeof v === "string" ? v : "");
const elenco = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function DomandaCampo({
  d,
  numero,
  opzioni,
  valori,
  errore,
  onChange,
}: {
  d: Domanda;
  numero: number;
  opzioni: Opzione[];
  valori: Valori;
  errore: string | null;
  onChange: (v: Valori) => void;
}) {
  const id = idCampo(d);
  const idNota = d.nota ? `${id}-nota` : null;
  const idErrore = errore ? `${id}-errore` : null;
  const erroreRiga = errore && (
    <p className="vpl-errore" id={idErrore ?? undefined}>
      <i className="fas fa-circle-exclamation" aria-hidden="true" />
      {errore}
    </p>
  );
  const nota = d.nota && (
    <p className="vpl-aiuto" id={idNota ?? undefined}>
      {d.nota}
    </p>
  );
  const numeroBadge = (
    <span className="vpq-numero" aria-hidden="true">
      {numero}
    </span>
  );

  if (d.tipo === "testo") {
    const valore = testo(valori[d.id]);
    const max = d.maxCaratteri ?? 1000;
    return (
      <div className="vpl-campo vpq-domanda">
        <label className="vpl-label" htmlFor={id}>
          {numeroBadge}
          {d.testo}
          <span className="vpl-opz"> (facoltativa)</span>
        </label>
        {nota}
        <textarea
          id={id}
          className="vpl-input"
          rows={4}
          maxLength={max}
          value={valore}
          onChange={(e) => onChange({ ...valori, [d.id]: e.target.value })}
          aria-invalid={errore ? true : undefined}
          aria-describedby={ids(idNota, idErrore, `${id}-conta`)}
        />
        <p className="vpq-contatore" id={`${id}-conta`} data-pieno={valore.length >= max || undefined}>
          {valore.length} / {max}
        </p>
        {erroreRiga}
      </div>
    );
  }

  const una = d.tipo === "una";
  const scelto = testo(valori[d.id]);
  const scelte = elenco(valori[d.id]);
  const conAltro = una ? scelto === ALTRO : scelte.includes(ALTRO);

  const scegli = (valore: string) => {
    if (una) {
      const nuovi: Valori = { ...valori, [d.id]: valore };
      if (valore !== ALTRO && d.altro) delete nuovi[d.altro];
      onChange(nuovi);
      return;
    }
    const prossime =
      d.id === "periodi"
        ? cambiaPeriodi(scelte, valore)
        : scelte.includes(valore)
          ? scelte.filter((v) => v !== valore)
          : [...scelte, valore];
    const nuovi: Valori = { ...valori, [d.id]: prossime };
    if (!prossime.includes(ALTRO) && d.altro) delete nuovi[d.altro];
    onChange(nuovi);
  };

  const togli = () => {
    const nuovi: Valori = { ...valori };
    delete nuovi[d.id];
    if (d.altro) delete nuovi[d.altro];
    onChange(nuovi);
  };

  const testoAltro = d.altro ? testo(valori[d.altro]) : "";
  const idAltro = `${id}-altro`;

  return (
    <fieldset className="vpl-fieldset vpq-domanda" aria-describedby={ids(idNota, idErrore)}>
      <legend className="vpl-label">
        {numeroBadge}
        {d.testo}
        <span className="vpl-opz"> (facoltativa)</span>
      </legend>
      {nota}
      <div className="vpl-chips vps-lista" data-errore={errore ? true : undefined}>
        {opzioni.map((o, k) => {
          const attivo = una ? scelto === o.valore : scelte.includes(o.valore);
          // Domanda 4: con due gia scelte, le altre si spengono finche non se ne toglie una.
          const spento = !una && d.max !== undefined && !altreSceglibili(scelte, o.valore);
          return (
            <label key={o.valore} className="vpl-chip" data-scelto={attivo} data-spento={spento || undefined}>
              <input
                type={una ? "radio" : "checkbox"}
                name={id}
                id={k === 0 ? id : undefined}
                value={o.valore}
                checked={attivo}
                disabled={spento}
                onChange={() => scegli(o.valore)}
              />
              <i
                className={`fas ${attivo ? (una ? "fa-circle-check" : "fa-square-check") : una ? "fa-circle" : "fa-square"}`}
                aria-hidden="true"
                style={attivo ? undefined : { opacity: 0.25 }}
              />
              <span>{o.etichetta}</span>
            </label>
          );
        })}
      </div>
      {d.max !== undefined && (
        <p className="vpl-aiuto" aria-live="polite">
          {scelte.length} di {d.max} scelte
        </p>
      )}
      {conAltro && d.altro && (
        <div className="vps-altro">
          <label className="vpl-label" htmlFor={idAltro}>
            Altro: scrivi quale <span className="vpl-opz">(facoltativo)</span>
          </label>
          <input
            id={idAltro}
            className="vpl-input"
            type="text"
            enterKeyHint="done"
            maxLength={MAX_ALTRO}
            value={testoAltro}
            onChange={(e) => onChange({ ...valori, [d.altro!]: e.target.value })}
            aria-describedby={`${idAltro}-conta`}
          />
          <p className="vpq-contatore" id={`${idAltro}-conta`} data-pieno={testoAltro.length >= MAX_ALTRO || undefined}>
            {testoAltro.length} / {MAX_ALTRO}
          </p>
        </div>
      )}
      {una && scelto && (
        <button type="button" className="vpl-link-btn vps-pulisci" onClick={togli}>
          <i className="fas fa-xmark" aria-hidden="true" />
          Togli la risposta
        </button>
      )}
      {erroreRiga}
    </fieldset>
  );
}
