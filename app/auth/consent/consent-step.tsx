"use client";

import { useRef, useState, type FormEvent } from "react";
import { ConsentBox } from "@/components/consent-box";
import a from "@/components/site/auth.module.css";
import s from "@/components/site/editorial.module.css";
import { CONSENT_MISSING, CONSENT_TEXT, type ConsentVersions } from "@/lib/auth/consent";

const MESSAGES: Record<string, string> = {
  signed_out: "Your session has ended. Please sign in again.",
  outdated: "The documents have been updated. Reload the page and try again.",
};
const FAILED = "We could not save your answer. Please try again.";

export function ConsentStep({ versions, returnTo }: { versions: ConsentVersions; returnTo: string }) {
  const box = useRef<HTMLInputElement | null>(null);
  const [consent, setConsent] = useState(false);
  const [missing, setMissing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!consent) {
      setMissing(true);
      box.current?.focus();
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/consent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ testo: CONSENT_TEXT, versioni: versions }),
      });
      if (res.ok) {
        // A full load: the page they were going to is read again from the server.
        window.location.assign(returnTo);
        return;
      }
      const { code } = await res.json().catch(() => ({}));
      setError(MESSAGES[code] ?? FAILED);
    } catch {
      setError(FAILED);
    }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} noValidate>
      <ConsentBox
        checked={consent}
        onChange={(checked) => {
          setConsent(checked);
          setMissing(false);
        }}
        error={missing ? CONSENT_MISSING : null}
        inputRef={box}
      />
      <div className={a.form}>
        {error && (
          <p role="alert" className={a.error}>
            {error}
          </p>
        )}
        <button type="submit" className={`${s.btn} ${a.submit}`} disabled={busy}>
          {busy ? "Saving…" : "Accept and continue"}
        </button>
      </div>
    </form>
  );
}
