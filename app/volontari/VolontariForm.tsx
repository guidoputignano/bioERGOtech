"use client";

/**
 * Il modulo per candidarsi come volontario della Fondazione. Le regole sono
 * in lib/volontari.ts, le stesse del server: qui si controlla prima di
 * inviare, per dire subito che cosa manca, e il server ricontrolla.
 *
 * `origine` arriva dalla pagina (?da=qr dalla slide, ?da=email dall'email
 * del Presidente): serve allo staff per sapere quale canale ha funzionato,
 * chi compila non lo vede.
 */

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trackEvent } from "@/lib/track-event";
import {
  AREE_VOLONTARIO,
  CONSENSO_PRIVACY_VOLONTARI,
  DICHIARAZIONE_MAGGIORENNE,
  MOTIVAZIONE_MAX,
  ORGANIZZAZIONE_MAX,
  PROFILI_VOLONTARIO,
  TEMPO_VOLONTARIO,
  validaCandidatura,
  type CandidaturaVolontario,
  type OrigineVolontario,
} from "@/lib/volontari";

type Errori = Partial<Record<keyof CandidaturaVolontario, string>>;

const boxStyle: React.CSSProperties = {
  width: "100%",
  borderRadius: 8,
  border: "1px solid var(--border-color)",
  background: "#fff",
  color: "var(--text-dark)",
  fontSize: 14,
  padding: "10px 12px",
  fontFamily: "inherit",
};

const erroreStyle: React.CSSProperties = { color: "#C2334D", fontSize: 12.5, margin: "2px 0 0", lineHeight: 1.5 };
const aiutoStyle: React.CSSProperties = { fontSize: 12, color: "var(--text-light)", margin: "3px 0 0", lineHeight: 1.55 };

function Campo({
  id,
  label,
  obbligatorio,
  aiuto,
  errore,
  children,
}: {
  id: string;
  label: string;
  obbligatorio?: boolean;
  aiuto?: string;
  errore?: string;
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
      {errore && (
        <p id={`${id}-errore`} style={erroreStyle}>
          {errore}
        </p>
      )}
    </div>
  );
}

function Casella({
  checked,
  onChange,
  errore,
  children,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  errore?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label style={{ display: "flex", gap: 11, alignItems: "flex-start", cursor: "pointer" }}>
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          style={{ marginTop: 3, width: 17, height: 17, flexShrink: 0, accentColor: "var(--primary)" }}
        />
        <span style={{ fontSize: 13.5, lineHeight: 1.65, color: "var(--text-mid)" }}>{children}</span>
      </label>
      {errore && <p style={{ ...erroreStyle, marginLeft: 28 }}>{errore}</p>}
    </div>
  );
}

export function VolontariForm({ origine }: { origine: OrigineVolontario }) {
  const [inviata, setInviata] = useState<{ nome: string; conferma: boolean } | null>(null);
  const [inCorso, setInCorso] = useState(false);
  const [errore, setErrore] = useState<string | null>(null);
  const [errori, setErrori] = useState<Errori>({});

  const [nome, setNome] = useState("");
  const [cognome, setCognome] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [profilo, setProfilo] = useState("");
  const [organizzazione, setOrganizzazione] = useState("");
  const [aree, setAree] = useState<string[]>([]);
  const [tempo, setTempo] = useState("");
  const [motivazione, setMotivazione] = useState("");
  const [maggiorenne, setMaggiorenne] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  // Campo trappola: invisibile a chi legge, la rotta risponde come a un invio buono.
  const [website, setWebsite] = useState("");

  const invia = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrore(null);
    const dati = { nome, cognome, email, telefono, profilo, organizzazione, aree, tempo, motivazione, maggiorenne, privacy };
    const v = validaCandidatura(dati);
    if (!v.ok) {
      setErrori(v.errori);
      setErrore("Alcuni campi vanno controllati: li trovi segnati qui sopra.");
      return;
    }
    setErrori({});
    setInCorso(true);
    try {
      const res = await fetch("/api/volontari", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...dati, origine, website }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.campi) setErrori(data.campi);
        setErrore(data.error || "Non siamo riusciti a inviare la candidatura. Riprova fra qualche minuto.");
        return;
      }
      setInviata({ nome: v.dati.nome, conferma: data.conferma === true });
      trackEvent("volunteer_application");
    } catch {
      setErrore("Sembra che non ci sia connessione: la candidatura non è partita. Riprova.");
    } finally {
      setInCorso(false);
    }
  };

  if (inviata) {
    return (
      <div
        role="status"
        style={{
          background: "#ECFAF6",
          border: "1px solid #B4E3D8",
          borderRadius: 12,
          padding: "20px 22px",
          color: "#08594A",
          lineHeight: 1.7,
        }}
      >
        <p style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>Grazie, {inviata.nome}.</p>
        <p style={{ margin: "6px 0 0", fontSize: 14.5 }}>
          {inviata.conferma
            ? "Abbiamo ricevuto la tua candidatura e ti abbiamo mandato una conferma per email."
            : "Abbiamo ricevuto la tua candidatura. La conferma per email non è partita: se l'indirizzo era sbagliato, scrivici a info@bioergotech.org."}{" "}
          Leggiamo tutte le candidature dopo l&apos;evento e ti ricontattiamo noi.
        </p>
      </div>
    );
  }

  const area = (v: string) => setAree((xs) => (xs.includes(v) ? xs.filter((x) => x !== v) : [...xs, v]));

  return (
    <form onSubmit={invia} noValidate className="card" style={{ padding: 24, display: "grid", gap: 20, position: "relative" }}>
      <div className="grid gap-5 md:grid-cols-2">
        <Campo id="vo-nome" label="Nome" obbligatorio errore={errori.nome}>
          <Input id="vo-nome" value={nome} autoComplete="given-name" onChange={(e) => setNome(e.target.value)} />
        </Campo>
        <Campo id="vo-cognome" label="Cognome" obbligatorio errore={errori.cognome}>
          <Input id="vo-cognome" value={cognome} autoComplete="family-name" onChange={(e) => setCognome(e.target.value)} />
        </Campo>
        <Campo id="vo-email" label="Email" obbligatorio errore={errori.email}>
          <Input id="vo-email" type="email" value={email} autoComplete="email" onChange={(e) => setEmail(e.target.value)} />
        </Campo>
        <Campo id="vo-telefono" label="Telefono" aiuto="Facoltativo: per sentirci più in fretta." errore={errori.telefono}>
          <Input id="vo-telefono" type="tel" value={telefono} autoComplete="tel" onChange={(e) => setTelefono(e.target.value)} />
        </Campo>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Campo id="vo-profilo" label="Chi sei" obbligatorio errore={errori.profilo}>
          <select id="vo-profilo" value={profilo} onChange={(e) => setProfilo(e.target.value)} style={{ ...boxStyle, height: 40, padding: "0 10px" }}>
            <option value="">Scegli</option>
            {PROFILI_VOLONTARIO.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </Campo>
        <Campo id="vo-org" label="Scuola, università o organizzazione" aiuto="Facoltativo." errore={errori.organizzazione}>
          <Input
            id="vo-org"
            value={organizzazione}
            maxLength={ORGANIZZAZIONE_MAX}
            onChange={(e) => setOrganizzazione(e.target.value)}
          />
        </Campo>
      </div>

      <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 600, color: "var(--text-dark)", fontSize: 14, marginBottom: 4 }}>
          In cosa ti piacerebbe dare una mano *
        </legend>
        <p style={{ ...aiutoStyle, margin: "0 0 10px" }}>Anche più di una cosa.</p>
        <div className="grid gap-2 md:grid-cols-2">
          {AREE_VOLONTARIO.map((a) => (
            <label key={a.value} style={{ display: "flex", gap: 10, alignItems: "center", cursor: "pointer", fontSize: 14, color: "var(--text-dark)" }}>
              <input
                type="checkbox"
                checked={aree.includes(a.value)}
                onChange={() => area(a.value)}
                style={{ width: 17, height: 17, accentColor: "var(--primary)" }}
              />
              {a.label}
            </label>
          ))}
        </div>
        {errori.aree && <p style={erroreStyle}>{errori.aree}</p>}
      </fieldset>

      <fieldset style={{ border: "none", padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 600, color: "var(--text-dark)", fontSize: 14, marginBottom: 8 }}>
          Quanto tempo potresti dedicarci *
        </legend>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 18px" }}>
          {TEMPO_VOLONTARIO.map((t) => (
            <label key={t.value} style={{ display: "flex", gap: 8, alignItems: "center", cursor: "pointer", fontSize: 14, color: "var(--text-dark)" }}>
              <input
                type="radio"
                name="vo-tempo"
                value={t.value}
                checked={tempo === t.value}
                onChange={() => setTempo(t.value)}
                style={{ width: 16, height: 16, accentColor: "var(--primary)" }}
              />
              {t.label}
            </label>
          ))}
        </div>
        {errori.tempo && <p style={erroreStyle}>{errori.tempo}</p>}
      </fieldset>

      <Campo
        id="vo-motivazione"
        label="Perché vorresti unirti a noi"
        obbligatorio
        aiuto="Due o tre righe bastano: che cosa ti piacerebbe fare e che cosa sai fare."
        errore={errori.motivazione}
      >
        <textarea
          id="vo-motivazione"
          rows={5}
          value={motivazione}
          maxLength={MOTIVAZIONE_MAX}
          onChange={(e) => setMotivazione(e.target.value)}
          style={{ ...boxStyle, resize: "vertical", lineHeight: 1.6 }}
        />
        <div style={{ fontSize: 11, color: "var(--text-light)", textAlign: "right" }}>
          {motivazione.length}/{MOTIVAZIONE_MAX}
        </div>
      </Campo>

      <div style={{ display: "grid", gap: 13 }}>
        <Casella checked={maggiorenne} onChange={setMaggiorenne} errore={errori.maggiorenne}>
          {DICHIARAZIONE_MAGGIORENNE} *
        </Casella>
        <Casella checked={privacy} onChange={setPrivacy} errore={errori.privacy}>
          {CONSENSO_PRIVACY_VOLONTARI} *{" "}
          <Link
            href="/legal/informativa-privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-link" style={{ fontWeight: 600 }}
          >
            Leggi l&apos;informativa
          </Link>
        </Casella>
      </div>

      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
        <label htmlFor="vo-website">Non compilare questo campo</label>
        <input
          id="vo-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {errore && (
        <p style={{ color: "#C2334D", fontSize: 14, margin: 0, lineHeight: 1.6 }} role="alert">
          {errore}
        </p>
      )}

      <Button type="submit" disabled={inCorso}>
        {inCorso ? "Invio in corso..." : "Invia la candidatura"}
      </Button>
    </form>
  );
}
