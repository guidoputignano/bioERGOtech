"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  ACCETTAZIONE_REGOLAMENTO_TESTO,
  ANNI_CORSO,
  CONSENSO_PRIVACY_STUDENTE_TESTO,
  DICHIARAZIONE_ETA_TESTO,
  INFORMATIVA_STUDENTI_PATH,
  REGOLAMENTO_PATH,
} from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import a from "@/components/site/auth.module.css";
import s from "@/components/site/editorial.module.css";
import { cleanSchoolCode, splitName } from "@/lib/auth/join";
import { CODICE_RE, annoDaClasse } from "@/lib/eventi/licei-iscrizioni";
import { createClient } from "@/lib/supabase/client";

/*
 * "Join your school": the school code, checked while it is typed, and then the
 * little that the teacher needs. The same form is on /auth/join, right after
 * registering, and in My space. It writes the registration that the teacher
 * confirms (POST /api/eventi/licei/iscrizioni).
 *
 * The step is in English like the rest of the site. The three declarations
 * stay in Italian: they are the exact words saved with the registration, and
 * the documents they refer to are in Italian.
 */

const API = "/api/eventi/licei/iscrizioni";

/** What the API answers with, in words for the student. Its own texts are in Italian. */
const MESSAGES: Record<string, string> = {
  accesso: "Your session has ended. Please sign in again.",
  chiuse: "School registration is closed at the moment. Your teacher will tell you when it opens.",
  dati: "Please check your details and try again.",
  codice_sconosciuto: "We do not recognise this code. Check it, or ask your teacher.",
  scuola_in_verifica: "We are still confirming your school. Your teacher will tell you when you can join.",
  gia_iscritto: "You are already registered with this school. If something looks wrong, ask your teacher.",
  altro_ruolo: "This account cannot join as a student. If you think this is a mistake, write to info@bioergotech.org.",
  troppi_tentativi: "Too many attempts. Wait a few minutes and try again.",
};
const FAILED = "Something went wrong. Please try again.";

type School = { istituto: string; comune: string };
type Lookup = { code: string; school?: School; message?: string };
type FieldName = "nome" | "cognome" | "classe" | "anno" | "eta" | "privacy" | "regolamento";

/**
 * Remembers in the account that this step is done or was skipped, so My space
 * does not put it in front again. If it cannot be saved the step only shows
 * once more.
 */
async function closeStep() {
  try {
    await createClient().auth.updateUser({ data: { school_step: "done", school_code: null } });
  } catch {}
}

export function JoinSchool({
  code: initialCode = "",
  name = "",
  next,
  skippable = true,
}: {
  code?: string;
  /** Full name of the account: a starting point for the two fields. */
  name?: string;
  /** Where to go when this step is over. */
  next: string;
  skippable?: boolean;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement | null>(null);
  const done = useRef<HTMLDivElement | null>(null);
  const [code, setCode] = useState(initialCode);
  const [codeLeft, setCodeLeft] = useState(initialCode !== "");
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [person, setPerson] = useState(() => splitName(name));
  const [classe, setClasse] = useState("");
  const [anno, setAnno] = useState("");
  const [consents, setConsents] = useState({ eta: false, privacy: false, regolamento: false });
  const [error, setError] = useState<{ field?: FieldName; message: string } | null>(null);
  const [busy, setBusy] = useState<"join" | "skip" | null>(null);
  const [joined, setJoined] = useState<string | null>(null);

  const clean = cleanSchoolCode(code);
  const complete = CODICE_RE.test(clean);
  const answer = lookup?.code === clean ? lookup : null;
  const school = answer?.school;
  const readYear = annoDaClasse(classe);

  useEffect(() => {
    if (!complete) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`${API}?codice=${encodeURIComponent(clean)}`, { signal: abort.signal });
        const data = await res.json();
        setLookup(res.ok ? { code: clean, school: data } : { code: clean, message: MESSAGES[data.code] ?? FAILED });
      } catch {
        if (!abort.signal.aborted) setLookup({ code: clean, message: FAILED });
      }
    }, 250);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [clean, complete]);

  useEffect(() => {
    if (joined !== null) done.current?.focus();
  }, [joined]);

  const refuse = (field: FieldName, message: string) => {
    setError({ field, message });
    form.current?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !school) return;
    setError(null);
    if (!person.nome.trim()) return refuse("nome", "Enter your first name.");
    if (!person.cognome.trim()) return refuse("cognome", "Enter your last name.");
    if (!classe.trim()) return refuse("classe", "Enter your class, for example 4A.");
    if (!readYear && !anno) return refuse("anno", "Choose your year. The programme is for years 3, 4 and 5.");
    if (!consents.eta) return refuse("eta", "You need to be at least 14 to join.");
    if (!consents.privacy) return refuse("privacy", "Please read the privacy notice and tick this box.");
    if (!consents.regolamento) return refuse("regolamento", "Please read the rules and tick this box.");

    setBusy("join");
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codice: clean,
          nome: person.nome,
          cognome: person.cognome,
          classe,
          anno_corso: readYear ?? Number(anno),
          dichiara_14_anni: consents.eta,
          consenso_privacy: consents.privacy,
          accetta_regolamento: consents.regolamento,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError({ message: MESSAGES[data.code] ?? FAILED });
        return;
      }
      setJoined(data.istituto);
      void closeStep();
    } catch {
      setError({ message: FAILED });
    } finally {
      setBusy(null);
    }
  };

  const skip = async () => {
    setBusy("skip");
    await closeStep();
    window.location.assign(next);
  };

  if (joined !== null) {
    return (
      <div ref={done} tabIndex={-1} role="status" className={a.joined}>
        <p>
          <b>You have joined {joined}.</b>
        </p>
        <p>Your teacher now confirms your place, and we email you when it is done. You can start the lessons today.</p>
        {/* A full load: the page behind this step was read before joining. */}
        <button type="button" className={`${s.btn} ${a.submit}`} onClick={() => window.location.assign(next)}>
          Continue
        </button>
      </div>
    );
  }

  const codeProblem =
    answer?.message ?? (codeLeft && clean && !complete ? "A school code is LIC- followed by 8 letters and numbers." : null);
  const problem = (field: FieldName) =>
    error?.field === field ? (
      <p id={`${id}-${field}-error`} role="alert" className={a.fieldError}>
        {error.message}
      </p>
    ) : null;
  const invalid = (field: FieldName) =>
    error?.field === field ? ({ "aria-invalid": true, "aria-describedby": `${id}-${field}-error` } as const) : {};

  return (
    <form ref={form} onSubmit={submit} className={a.form} noValidate>
      <div className={a.field}>
        <label htmlFor={`${id}-code`}>School code</label>
        <input
          id={`${id}-code`}
          name="code"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          autoCorrect="off"
          spellCheck={false}
          placeholder="LIC-XXXXXXXX"
          className={a.code}
          value={code}
          onChange={(e) => {
            setCode(e.target.value.toUpperCase());
            setError(null);
          }}
          onBlur={() => setCodeLeft(true)}
          aria-invalid={codeProblem ? true : undefined}
          aria-describedby={`${id}-code-status`}
        />
        <div id={`${id}-code-status`} aria-live="polite">
          {codeProblem ? (
            <p className={a.fieldError}>{codeProblem}</p>
          ) : school ? (
            <p className={a.school}>
              <b>{school.istituto}</b>
              {school.comune && <span>{school.comune}</span>}
            </p>
          ) : (
            <p className={a.note}>{complete ? "Checking…" : "It is in the message from your teacher."}</p>
          )}
        </div>
      </div>

      {school && (
        <>
          <div className={a.pair}>
            <div className={a.field}>
              <label htmlFor={`${id}-nome`}>First name</label>
              <input id={`${id}-nome`} name="nome" type="text" autoComplete="given-name" maxLength={80} value={person.nome} onChange={(e) => setPerson({ ...person, nome: e.target.value })} {...invalid("nome")} />
              {problem("nome")}
            </div>
            <div className={a.field}>
              <label htmlFor={`${id}-cognome`}>Last name</label>
              <input id={`${id}-cognome`} name="cognome" type="text" autoComplete="family-name" maxLength={80} value={person.cognome} onChange={(e) => setPerson({ ...person, cognome: e.target.value })} {...invalid("cognome")} />
              {problem("cognome")}
            </div>
          </div>
          <div className={a.field}>
            <label htmlFor={`${id}-classe`}>Class</label>
            <input id={`${id}-classe`} name="classe" type="text" autoComplete="off" maxLength={40} placeholder="4A" value={classe} onChange={(e) => setClasse(e.target.value)} {...invalid("classe")} />
            {problem("classe")}
          </div>
          {/* The year is almost always in the class: asked only when it is not. */}
          {classe.trim() && !readYear && (
            <div className={a.field}>
              <label htmlFor={`${id}-anno`}>School year</label>
              <select id={`${id}-anno`} name="anno" value={anno} onChange={(e) => setAnno(e.target.value)} {...invalid("anno")}>
                <option value="">Choose your year</option>
                {ANNI_CORSO.map((x) => (
                  <option key={x.anno} value={x.anno}>
                    Year {x.anno}
                  </option>
                ))}
              </select>
              {problem("anno")}
            </div>
          )}

          <fieldset className={a.consents}>
            <legend className={a.srOnly}>Declarations, in Italian</legend>
            <Consent name="eta" checked={consents.eta} onChange={(eta) => setConsents({ ...consents, eta })} {...invalid("eta")}>
              {DICHIARAZIONE_ETA_TESTO}
            </Consent>
            {problem("eta")}
            <Consent name="privacy" checked={consents.privacy} onChange={(privacy) => setConsents({ ...consents, privacy })} {...invalid("privacy")}>
              {CONSENSO_PRIVACY_STUDENTE_TESTO} <Document href={INFORMATIVA_STUDENTI_PATH}>Leggi l&apos;informativa</Document>
            </Consent>
            {problem("privacy")}
            <Consent name="regolamento" checked={consents.regolamento} onChange={(regolamento) => setConsents({ ...consents, regolamento })} {...invalid("regolamento")}>
              {ACCETTAZIONE_REGOLAMENTO_TESTO} <Document href={REGOLAMENTO_PATH}>Leggi il regolamento</Document>
            </Consent>
            {problem("regolamento")}
          </fieldset>
        </>
      )}

      {error && !error.field && (
        <p role="alert" className={a.error}>
          {error.message}
        </p>
      )}

      <button type="submit" className={`${s.btn} ${a.submit}`} disabled={busy !== null || !school}>
        {busy === "join" ? "Joining…" : "Join your school"}
      </button>
      {skippable && (
        <button type="button" className={`${s.link} ${a.skipStep}`} onClick={skip} disabled={busy !== null}>
          I do not have a code, skip this step
        </button>
      )}
    </form>
  );
}

function Consent({
  name,
  checked,
  onChange,
  children,
  ...aria
}: {
  name: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  children: ReactNode;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
}) {
  return (
    <label className={a.consent} lang="it">
      <input type="checkbox" name={name} checked={checked} onChange={(e) => onChange(e.target.checked)} {...aria} />
      <span>{children}</span>
    </label>
  );
}

/** Opens in a new tab, so what is already in the form stays there. */
function Document({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} target="_blank" className={s.link}>
      {children}
    </Link>
  );
}
