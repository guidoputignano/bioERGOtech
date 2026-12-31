"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { ANNI_CORSO, DICHIARAZIONE_STUDENTE } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import a from "@/components/site/auth.module.css";
import s from "@/components/site/editorial.module.css";
import { cleanSchoolCode, type AccountName } from "@/lib/auth/join";
import { CODICE_RE, annoDaClasse } from "@/lib/eventi/licei-iscrizioni";
import { createClient } from "@/lib/supabase/client";

/*
 * "Join your school": the school code, checked while it is typed, the class and
 * one consent. The name comes from the account, and its fields only show when a
 * part is missing, when first and last name are a guess to check, or when the
 * student wants to correct them. The same form is on /auth/join and in My space. It writes the registration that the teacher
 * confirms (POST /api/eventi/licei/iscrizioni).
 *
 * The step is in English like the rest of the site. The declaration stays in
 * Italian: it is the exact text saved with the registration, and the documents
 * it links to are in Italian.
 */

const API = "/api/eventi/licei/iscrizioni";

/** What the API answers with, in words for the student. Its own texts are in Italian. */
const MESSAGES: Record<string, string> = {
  accesso: "Your session has ended. Please sign in again.",
  chiuse: "School registration is closed at the moment. Your teacher will tell you when it opens.",
  dati: "Please check your details and try again.",
  codice_sconosciuto: "We do not recognise this code. Check it, or ask your teacher.",
  scuola_in_verifica: "We are still confirming your school. Your teacher will tell you when you can join.",
  edizione_conclusa: "This code is from the 2026 edition, which has ended. Ask your teacher for the new code of your school.",
  gia_iscritto: "You are already registered with this school. If something looks wrong, ask your teacher.",
  altro_ruolo: "This account cannot join as a student. If you think this is a mistake, write to info@bioergotech.org.",
  troppi_tentativi: "Too many attempts. Wait a few minutes and try again.",
};
const FAILED = "Something went wrong. Please try again.";

type School = { istituto: string; comune: string };
type Lookup = { code: string; school?: School; message?: string };
type FieldName = "nome" | "cognome" | "classe" | "anno" | "consent";

const MY_SPACE = "/member-portal";

/**
 * Takes the code away from the account when this step is done or skipped, so My
 * space does not put it in front again. If it cannot be saved the step only
 * shows once more.
 */
async function closeStep() {
  try {
    await createClient().auth.updateUser({ data: { school_code: null } });
  } catch {}
}

export function JoinSchool({
  code: initialCode = "",
  name,
  skippable = true,
}: {
  code?: string;
  /** From accountName(): what the account already says. */
  name: AccountName;
  /** Not where the step was opened on purpose and closes on its own. */
  skippable?: boolean;
}) {
  const id = useId();
  const form = useRef<HTMLFormElement | null>(null);
  const done = useRef<HTMLDivElement | null>(null);
  const [code, setCode] = useState(initialCode);
  const [codeLeft, setCodeLeft] = useState(initialCode !== "");
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const [person, setPerson] = useState(name);
  const [editingName, setEditingName] = useState(false);
  const [classe, setClasse] = useState("");
  const [anno, setAnno] = useState("");
  const [consent, setConsent] = useState(false);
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

  useEffect(() => {
    if (editingName) form.current?.querySelector<HTMLElement>('[name="nome"]')?.focus();
  }, [editingName]);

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
    if (!consent) return refuse("consent", "Tick this box to join. If you are under 14, write to info@bioergotech.org with a parent.");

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
          accetta_dichiarazione: consent,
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
    window.location.assign(MY_SPACE);
  };

  if (joined !== null) {
    return (
      <div ref={done} tabIndex={-1} role="status" className={a.joined}>
        <p>
          <b>You have joined {joined}.</b>
        </p>
        <p>Your teacher now confirms your place, and we email you when it is done. You can start the lessons today.</p>
        {/* A full load: the page behind this step was read before joining. */}
        <button type="button" className={`${s.btn} ${a.submit}`} onClick={() => window.location.assign(MY_SPACE)}>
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

  const showName = editingName || name.guessed;
  const nameFields = (
    [
      { key: "nome", label: "First name", autoComplete: "given-name" },
      { key: "cognome", label: "Last name", autoComplete: "family-name" },
    ] as const
  ).filter((f) => showName || !name[f.key]);
  const knownName = [name.nome, name.cognome].filter(Boolean).join(" ");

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
          {name.guessed && <p className={a.note}>Check your first and last name.</p>}
          {knownName && !showName && (
            <p className={a.joiningAs}>
              Joining as <b>{knownName}</b>.{" "}
              <button type="button" className={`${s.link} ${a.textButton}`} onClick={() => setEditingName(true)}>
                Edit name
              </button>
            </p>
          )}
          {nameFields.length > 0 && (
            <div className={a.pair}>
              {nameFields.map((f) => (
                <div key={f.key} className={a.field}>
                  <label htmlFor={`${id}-${f.key}`}>{f.label}</label>
                  <input id={`${id}-${f.key}`} name={f.key} type="text" autoComplete={f.autoComplete} maxLength={80} value={person[f.key]} onChange={(e) => setPerson({ ...person, [f.key]: e.target.value })} {...invalid(f.key)} />
                  {problem(f.key)}
                </div>
              ))}
            </div>
          )}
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

          <div className={a.field}>
            <label className={a.consent} lang="it">
              <input type="checkbox" name="consent" checked={consent} onChange={(e) => setConsent(e.target.checked)} {...invalid("consent")} />
              {/* A link inside a label opens without ticking the box. In a new tab, so the form stays as it is. */}
              <span>
                {DICHIARAZIONE_STUDENTE.map((x) =>
                  x.href ? (
                    <Link key={x.testo} href={x.href} target="_blank" className={s.link}>
                      {x.testo}
                    </Link>
                  ) : (
                    x.testo
                  ),
                )}
              </span>
            </label>
            {problem("consent")}
          </div>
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
          {school ? "Skip this step" : "I do not have a code, skip this step"}
        </button>
      )}
    </form>
  );
}
