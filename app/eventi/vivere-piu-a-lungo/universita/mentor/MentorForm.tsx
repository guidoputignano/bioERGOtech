"use client";

/**
 * Modulo di candidatura a mentor del percorso universitario.
 *
 * Piu lungo del modulo degli studenti, e di proposito. Li si raccolgono
 * adesioni e ogni campo in piu e una candidatura in meno; qui si raccoglie
 * quello che serve a decidere e ad abbinare: senza le aree e senza il tempo
 * che una persona puo dare davvero, la direzione scientifica ha in mano un
 * nome e nient'altro, e l'abbinamento con un team torna a essere una
 * telefonata.
 *
 * Il registro e il lei, come le due email dei mentor e come i testi della
 * pagina. Le rotte degli studenti restano al tu: sono due pubblici diversi.
 */

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackEvent } from "@/lib/track-event";
import { validateMentor, type MentorInput } from "@/lib/eventi/universita-mentor";
import {
  AREE_DISCIPLINARI,
  CONSENSO_PRIVACY_MENTOR_TESTO,
  CONSENSO_PUBBLICAZIONE_MENTOR_TESTO,
  CONTATTI_UNIVERSITA,
  DISPONIBILITA_MENTOR,
  MENTOR_BIO_MAX,
  MENTOR_COMPETENZE_MAX,
  MENTOR_NOTA_CONTATTO,
  MENTOR_NOTA_TELEFONO,
  MENTOR_PATH,
  RUOLI_MENTOR,
} from "../content";
import {
  LINEE_GUIDA_MENTOR_CONSENSO,
  LINEE_GUIDA_MENTOR_PATH,
} from "../../linee-guida-mentor/content";
import stile from "./modulo.module.css";

type Stato = "compilazione" | "invio" | "fatto";

/**
 * Il tetto delle aree non ha una costante in `content.ts`: sta scritto
 * dentro `validateMentor`, che e il posto in cui viene fatto rispettare sul
 * serio. Qui serve solo per spegnere le pillole in eccesso prima del clic,
 * cosi chi compila non scopre il limite da un messaggio di errore dopo aver
 * scelto la settima.
 */
const AREE_MAX = 6;

const boxStyle: React.CSSProperties = {
  width: "100%",
  border: "1px solid var(--muted)",
  borderRadius: 8,
  padding: "12px 16px",
  fontSize: 16,
  background: "#fff",
  color: "var(--slate)",
};

const selectStyle: React.CSSProperties = {
  ...boxStyle,
  height: 52,
  padding: "0 12px",
};

const aiutoStyle: React.CSSProperties = {
  fontSize: 14,
  color: "var(--body)",
  margin: "4px 0 0",
  lineHeight: 1.55,
};

const contatoreStyle: React.CSSProperties = {
  fontSize: 13,
  color: "var(--muted)",
  textAlign: "right",
};

/**
 * Il riquadro neutro del modulo. Sta qui una volta sola perche compare in due
 * punti che dicono la stessa cosa con parole diverse: un avviso che cambia
 * colore fra due schede sembra un altro tipo di avviso.
 */
const NOTA_ATTESA: React.CSSProperties = {
  background: "var(--porcelain)",
  border: "1px solid var(--line)",
  borderRadius: 10,
  padding: "14px 18px",
  fontSize: 15,
  color: "var(--slate)",
  lineHeight: 1.6,
};

const NOTA_OK: React.CSSProperties = {
  background: "var(--mint)",
  border: "1px solid var(--teal-dark)",
  borderRadius: 10,
  padding: "14px 18px",
  fontSize: 15,
  color: "var(--slate)",
};

function Campo({
  id,
  label,
  obbligatorio,
  aiuto,
  children,
}: {
  id: string;
  label: string;
  obbligatorio?: boolean;
  aiuto?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid gap-2">
      <div>
        <Label htmlFor={id} style={{ fontWeight: 600, color: "var(--text-dark)" }}>
          {label}
          {obbligatorio ? " *" : ""}
        </Label>
        {aiuto && <p style={aiutoStyle}>{aiuto}</p>}
      </div>
      {children}
    </div>
  );
}

function Consenso({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <label style={{ display: "flex", gap: 11, alignItems: "flex-start", cursor: "pointer" }}>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ marginTop: 3, width: 20, height: 20, flexShrink: 0, accentColor: "var(--slate)" }}
      />
      <span style={{ fontSize: 15, lineHeight: 1.6, color: "var(--body)" }}>{children}</span>
    </label>
  );
}

export function MentorForm() {
  const [stato, setStato] = useState<Stato>("compilazione");
  const [errore, setErrore] = useState<string | null>(null);

  const [nome, setNome] = useState("");
  const [cognome, setCognome] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [ruolo, setRuolo] = useState("");
  const [organizzazione, setOrganizzazione] = useState("");
  const [aree, setAree] = useState<string[]>([]);
  const [bio, setBio] = useState("");
  const [competenze, setCompetenze] = useState("");
  const [disponibilita, setDisponibilita] = useState("");
  const [sito, setSito] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [pubblicazione, setPubblicazione] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [contattoStudenti, setContattoStudenti] = useState("");
  const [lineeGuida, setLineeGuida] = useState(false);
  // Honeypot: invisibile a chi legge, irresistibile per i bot. La rotta
  // risponde con lo stesso successo di un invio buono, quindi da qui non si
  // capisce che il campo e una trappola.
  const [website, setWebsite] = useState("");

  // Lo stato dell'ultimo invio riuscito, non quello del riquadro: la
  // schermata finale dice una cosa diversa a chi ha dato il consenso alla
  // pubblicazione e a chi non lo ha dato, e leggerlo dallo stato vivo
  // significherebbe raccontare l'invio precedente se qualcuno tocca la
  // casella dopo.
  const [pubblicato, setPubblicato] = useState(false);
  // Vero solo se il server dice che la conferma per email e partita.
  const [conferma, setConferma] = useState(false);

  function toggleArea(valore: string) {
    setAree((precedenti) =>
      precedenti.includes(valore)
        ? precedenti.filter((a) => a !== valore)
        : precedenti.length >= AREE_MAX
          ? precedenti
          : [...precedenti, valore],
    );
  }

  async function invia(e: React.FormEvent) {
    e.preventDefault();
    setErrore(null);

    const dati: MentorInput = {
      nome,
      cognome,
      email,
      telefono,
      ruolo,
      organizzazione,
      aree,
      bio,
      competenze,
      disponibilita,
      sito,
      linkedin,
      consenso_pubblicazione: pubblicazione,
      consenso_privacy: privacy,
      contatto_studenti: contattoStudenti,
      linee_guida_accettate: lineeGuida,
    };

    // La stessa funzione che usa la rotta. Un campo mancante si scopre qui,
    // senza un giro di rete per volta, e il messaggio e identico a quello che
    // tornerebbe dal server: due formulazioni diverse per lo stesso errore
    // farebbero sembrare che siano due errori.
    const problema = validateMentor(dati);
    if (problema) {
      setErrore(problema);
      return;
    }

    setStato("invio");

    try {
      const risposta = await fetch("/api/eventi/universita/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...dati, website }),
      });
      const corpo = await risposta.json();
      if (!risposta.ok) {
        // Canale unico, anche per il 409 del doppio invio: quel messaggio e
        // gia una frase in italiano che dice che cosa fare, e mostrarlo come
        // guasto tecnico spingerebbe a ricompilare tutto per riottenerlo.
        setErrore(corpo?.error ?? "Non è stato possibile inviare la candidatura. Riprovi.");
        setStato("compilazione");
        return;
      }
      setPubblicato(pubblicazione);
      setConferma(corpo?.conferma === true);
      setStato("fatto");
      trackEvent("mentor_application");
    } catch {
      setErrore(
        "Non è stato possibile contattare il server. Controlli la connessione e riprovi.",
      );
      setStato("compilazione");
    }
  }

  if (stato === "fatto") {
    return (
      <div className={stile.foglio} role="status">
        <div
          className="icon-circle icon-circle-primary"
          style={{ width: 56, height: 56, marginBottom: 16 }}
        >
          <i className="fas fa-check text-2xl" />
        </div>
        <h2 className="text-2xl font-bold mb-2 text-gray-800">Candidatura ricevuta</h2>
        <p className="text-gray-600 mb-5">
          {conferma
            ? "Le abbiamo mandato una email di conferma."
            : `Abbiamo ricevuto la sua candidatura. La conferma per email non è partita: se l'indirizzo era sbagliato, ci scriva a ${CONTATTI_UNIVERSITA.fondazione.email}.`}{" "}
          La candidatura la legge la direzione
          scientifica della Fondazione, e se viene accolta le scriviamo per concordare
          l&apos;abbinamento con un team.
        </p>

        <div style={NOTA_OK}>
          Nessun mentor viene assegnato a un team senza saperlo, e nessun team si trova un mentor
          che non ha mai visto.
        </div>

        {!pubblicato && (
          <div style={{ ...NOTA_ATTESA, marginTop: 14 }}>
            Non ha dato il consenso alla pubblicazione, quindi non comparirà nella pagina pubblica
            dei mentor. Non incide sulla candidatura. Se cambia idea basta scriverlo a{" "}
            {CONTATTI_UNIVERSITA.fondazione.email}.
          </div>
        )}

        <p style={{ fontSize: 13, color: "var(--text-light)", lineHeight: 1.7, margin: "16px 0 0" }}>
          Nel frattempo, l&apos;elenco dei mentor del percorso è{" "}
          <Link href={MENTOR_PATH} className="text-link" style={{ fontWeight: 600 }}>
            a questa pagina
          </Link>
          .
        </p>
      </div>
    );
  }

  const inCorso = stato === "invio";
  const areePiene = aree.length >= AREE_MAX;

  return (
    <form
      onSubmit={invia}
      className={stile.foglio}
      style={{ display: "flex", flexDirection: "column", gap: 26 }}
      noValidate
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Campo id="mn-nome" label="Nome" obbligatorio>
          <Input
            id="mn-nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            autoComplete="given-name"
          />
        </Campo>
        <Campo id="mn-cognome" label="Cognome" obbligatorio>
          <Input
            id="mn-cognome"
            value={cognome}
            onChange={(e) => setCognome(e.target.value)}
            autoComplete="family-name"
          />
        </Campo>
      </div>

      <Campo id="mn-email" label="Email" obbligatorio>
        <Input
          id="mn-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
        />
      </Campo>

      <Campo id="mn-telefono" label="Telefono" aiuto={MENTOR_NOTA_TELEFONO}>
        <Input
          id="mn-telefono"
          type="tel"
          value={telefono}
          onChange={(e) => setTelefono(e.target.value)}
          autoComplete="tel"
        />
      </Campo>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Campo id="mn-ruolo" label="Ruolo" obbligatorio>
          <select
            id="mn-ruolo"
            value={ruolo}
            onChange={(e) => setRuolo(e.target.value)}
            style={selectStyle}
          >
            <option value="">Scegli</option>
            {RUOLI_MENTOR.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
        </Campo>
        <Campo
          id="mn-organizzazione"
          label="Università, ente o azienda"
          obbligatorio
        >
          <Input
            id="mn-organizzazione"
            value={organizzazione}
            onChange={(e) => setOrganizzazione(e.target.value)}
            autoComplete="organization"
          />
        </Campo>
      </div>

      {/* ── Aree ──
          Le stesse aree con cui si descrivono i candidati, non un campo
          libero: e quel vocabolario condiviso che permette di abbinare un
          mentor a un team invece di leggere trenta schede a mano. */}
      <div className="grid gap-2" role="group" aria-labelledby="mn-aree-label">
        <div>
          <span
            id="mn-aree-label"
            style={{ fontWeight: 600, color: "var(--text-dark)", fontSize: 15 }}
          >
            Aree disciplinari *
          </span>
          <p style={aiutoStyle}>
            Quelle su cui può dare un parere utile a un team, al massimo {AREE_MAX}. Sono le stesse
            aree con cui si descrivono i candidati: è quello che permette di abbinarla a un
            progetto.
          </p>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {AREE_DISCIPLINARI.map((a) => {
            const scelta = aree.includes(a.value);
            const spenta = areePiene && !scelta;
            return (
              <button
                key={a.value}
                type="button"
                onClick={() => toggleArea(a.value)}
                disabled={spenta}
                aria-pressed={scelta}
                style={{
                  borderRadius: 999,
                  padding: "10px 18px",
                  fontSize: 15,
                  lineHeight: 1.4,
                  cursor: spenta ? "not-allowed" : "pointer",
                  opacity: spenta ? 0.45 : 1,
                  background: scelta ? "var(--primary-light)" : "#fff",
                  border: `1px solid ${scelta ? "var(--primary)" : "var(--border-color)"}`,
                  color: scelta ? "var(--dark)" : "var(--text-mid)",
                  fontWeight: scelta ? 600 : 400,
                  transition: "background .2s ease, border-color .2s ease",
                }}
              >
                {scelta && <i className="fas fa-check" style={{ marginRight: 7, fontSize: 11 }} aria-hidden="true" />}
                {a.label}
              </button>
            );
          })}
        </div>
        <div style={contatoreStyle}>
          {aree.length} / {AREE_MAX}
        </div>
      </div>

      <Campo
        id="mn-bio"
        label="Breve profilo"
        obbligatorio
        aiuto="Due righe: di che cosa si occupa e che cosa porta a un team. È il testo che compare nella pagina pubblica, se dà il consenso."
      >
        <textarea
          id="mn-bio"
          value={bio}
          rows={5}
          maxLength={MENTOR_BIO_MAX}
          onChange={(e) => setBio(e.target.value)}
          style={{ ...boxStyle, resize: "vertical", lineHeight: 1.6 }}
        />
        <div style={contatoreStyle}>
          {bio.length} / {MENTOR_BIO_MAX}
        </div>
      </Campo>

      <Campo
        id="mn-competenze"
        label="Competenze specifiche"
        aiuto="Metodi, tecniche, strumenti. Serve allo staff per l'abbinamento e non compare nella pagina pubblica, che riporta solo quello che il consenso elenca."
      >
        <textarea
          id="mn-competenze"
          value={competenze}
          rows={3}
          maxLength={MENTOR_COMPETENZE_MAX}
          onChange={(e) => setCompetenze(e.target.value)}
          style={{ ...boxStyle, resize: "vertical", lineHeight: 1.6 }}
        />
        <div style={contatoreStyle}>
          {competenze.length} / {MENTOR_COMPETENZE_MAX}
        </div>
      </Campo>

      <Campo
        id="mn-disponibilita"
        label="Tempo che può dare"
        obbligatorio
        aiuto="Anche un solo incontro è utile. Quello che non funziona è una disponibilità dichiarata e mai trovata."
      >
        <select
          id="mn-disponibilita"
          value={disponibilita}
          onChange={(e) => setDisponibilita(e.target.value)}
          style={selectStyle}
        >
          <option value="">Scegli</option>
          {DISPONIBILITA_MENTOR.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>
      </Campo>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Campo id="mn-sito" label="Sito o pagina istituzionale">
          <Input
            id="mn-sito"
            type="url"
            value={sito}
            placeholder="https://"
            onChange={(e) => setSito(e.target.value)}
          />
        </Campo>
        <Campo id="mn-linkedin" label="LinkedIn">
          <Input
            id="mn-linkedin"
            type="url"
            value={linkedin}
            placeholder="https://"
            onChange={(e) => setLinkedin(e.target.value)}
          />
        </Campo>
      </div>

      {/* ── Contatto per gli studenti ──
          Separato da email e telefono, che restano allo staff: quello e il
          recapito con cui la Fondazione scrive al mentor, questo e quello
          che il mentor sceglie di dare agli studenti. Tenerli distinti
          permette di indicare qui la casella del laboratorio invece della
          propria, e di non indicare niente. */}
      <Campo
        id="mn-contatto"
        label="Contatto per gli studenti"
        aiuto={MENTOR_NOTA_CONTATTO}
      >
        <Input
          id="mn-contatto"
          value={contattoStudenti}
          placeholder="nome@ente.it oppure https://"
          onChange={(e) => setContattoStudenti(e.target.value)}
        />
      </Campo>

      <div style={{ display: "flex", flexDirection: "column", gap: 13, paddingTop: 4 }}>
        {/* Obbligatoria: il contatto si mostra solo a chi ha accettato, e
            le regole valgono anche per chi segue un team abbinato. */}
        <Consenso checked={lineeGuida} onChange={setLineeGuida}>
          {LINEE_GUIDA_MENTOR_CONSENSO} *{" "}
          <Link
            href={LINEE_GUIDA_MENTOR_PATH}
            target="_blank"
            rel="noopener noreferrer"
            className="text-link" style={{ fontWeight: 600 }}
          >
            Leggi le linee guida
          </Link>
        </Consenso>

        <Consenso checked={pubblicazione} onChange={setPubblicazione}>
          {CONSENSO_PUBBLICAZIONE_MENTOR_TESTO}{" "}
          <strong style={{ color: "var(--text-dark)" }}>(facoltativo)</strong>
        </Consenso>
        {/* Approvata e pubblicata sono due cose distinte, e chi compila non
            ha modo di saperlo: senza questa riga la casella sembra un passo
            obbligato e chi non la vuole spuntare rinuncia del tutto. */}
        <p style={{ ...aiutoStyle, margin: "-6px 0 0 31px" }}>
          Si può essere mentor del percorso senza comparire nella pagina pubblica. Il consenso non
          incide sulla valutazione della candidatura e si può dare o ritirare anche dopo.
        </p>

        <Consenso checked={privacy} onChange={setPrivacy}>
          {CONSENSO_PRIVACY_MENTOR_TESTO} *{" "}
          <Link
            href="/legal/informativa-privacy"
            className="text-link" style={{ fontWeight: 600 }}
          >
            Leggi l&apos;informativa
          </Link>
        </Consenso>
      </div>

      <div
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}
      >
        <label htmlFor="mn-website">Non compilare questo campo</label>
        <input
          id="mn-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {errore && (
        <p style={{ color: "#B42318", fontSize: 15, margin: 0, lineHeight: 1.6 }} role="alert">
          {errore}
        </p>
      )}

      <Button type="submit" disabled={inCorso} className={stile.invia}>
        {inCorso ? "Invio in corso..." : "Invia la candidatura"}
      </Button>
    </form>
  );
}
