import Link from "next/link";
import type { Ref } from "react";
import a from "@/components/site/auth.module.css";
import s from "@/components/site/editorial.module.css";
import { CONSENT } from "@/lib/auth/consent";

/** The required box of a new account, the same at registration and at the first access. */
export function ConsentBox({
  checked,
  onChange,
  error,
  inputRef,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  error: string | null;
  inputRef: Ref<HTMLInputElement>;
}) {
  return (
    <div className={a.consentBox}>
      <label className={a.consent}>
        <input
          ref={inputRef}
          type="checkbox"
          name="account-consent"
          required
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "account-consent-error account-consent-note" : "account-consent-note"}
        />
        {/* A link inside a label opens without ticking the box. In a new tab, so the form stays as it is. */}
        <span>
          {CONSENT.map((x) =>
            x.href ? (
              <Link key={x.text} href={x.href} target="_blank" hrefLang="it" className={s.link}>
                {x.text}
              </Link>
            ) : (
              x.text
            ),
          )}
        </span>
      </label>
      <p id="account-consent-note" className={a.note}>
        Required. Both documents are in Italian and open in a new tab.
      </p>
      {error && (
        <p id="account-consent-error" role="alert" className={a.fieldError}>
          {error}
        </p>
      )}
    </div>
  );
}
