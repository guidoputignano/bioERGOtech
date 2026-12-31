"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { MACRO_REGIONS, regionByName, regionsOf } from "@/lib/italy-regions";
import { trackEvent } from "@/lib/track-event";
import { REGION_EVENT } from "./network-map";
import s from "./editorial.module.css";

const ABROAD = "Another European country";

const PROFILES = [
  "Researcher",
  "Teacher or educator",
  "Life-science professional",
  "University staff",
  "Institutional representative",
  "Other",
];

type Fields = { name: string; email: string; region: string; profile: string; organisation: string; message: string };
const EMPTY: Fields = { name: "", email: "", region: "", profile: "", organisation: "", message: "" };
type Errors = Partial<Record<keyof Fields, string>>;

function validate(f: Fields): Errors {
  const e: Errors = {};
  if (!f.name.trim()) e.name = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Enter a valid email address, for example name@example.com.";
  if (!f.region) e.region = "Choose the region you would represent.";
  if (!f.profile) e.profile = "Choose the profile closest to yours.";
  if (f.message.trim().length < 20) e.message = "Write at least 20 characters about your local network and why you would like to join.";
  return e;
}

/**
 * The Ambassador application. It goes through /api/contact, the same endpoint
 * as the contact page: the staff receive it by email with the region in the
 * subject and can reply directly, and the applicant gets a confirmation. No
 * table, no migration: nothing is stored on the site.
 */
export function AmbassadorForm() {
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [confirmed, setConfirmed] = useState(false);
  const form = useRef<HTMLFormElement | null>(null);
  const done = useRef<HTMLDivElement | null>(null);

  // A region chosen on the map arrives here already selected: in the address
  // when the visitor comes from the homepage, as an event on this page.
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("region") ?? "";
    if (regionByName(asked)) setFields((f) => ({ ...f, region: f.region || asked }));
    const choose = (e: Event) => {
      setFields((f) => ({ ...f, region: String((e as CustomEvent).detail) }));
      setErrors((x) => ({ ...x, region: undefined }));
    };
    window.addEventListener(REGION_EVENT, choose);
    return () => window.removeEventListener(REGION_EVENT, choose);
  }, []);

  useEffect(() => {
    if (state === "sent") done.current?.focus();
  }, [state]);

  const set = (key: keyof Fields) => (e: { target: { value: string } }) => {
    const { value } = e.target;
    setFields((f) => ({ ...f, [key]: value }));
    setErrors((x) => ({ ...x, [key]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    const found = validate(fields);
    setErrors(found);
    const first = (Object.keys(EMPTY) as (keyof Fields)[]).find((k) => found[k]);
    if (first) {
      form.current?.querySelector<HTMLElement>(`#ambassador-${first}`)?.focus();
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fields.name.trim(),
          email: fields.email.trim(),
          organisation: fields.organisation.trim(),
          subject: `Ambassador Network, ${fields.region}`,
          message: `Region: ${fields.region}\nProfile: ${fields.profile}\n\n${fields.message.trim()}`,
        }),
      });
      const data = await res.json().catch(() => null);
      setConfirmed(data?.confirmationSent === true);
      setState(res.ok ? "sent" : "failed");
      if (res.ok) trackEvent("ambassador_application");
    } catch {
      setState("failed");
    }
  };

  if (state === "sent") {
    return (
      <div className={s.formStatus} ref={done} tabIndex={-1} role="status">
        <p className={s.text}>
          {confirmed
            ? `Application sent. A confirmation is on its way to ${fields.email.trim()}.`
            : "Application sent. The confirmation email could not be sent: if your address was wrong, write to info@bioergotech.org."}
        </p>
      </div>
    );
  }

  const props = (key: keyof Fields) => ({
    id: `ambassador-${key}`,
    name: key,
    value: fields[key],
    onChange: set(key),
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `ambassador-${key}-error` : undefined,
  });
  const error = (key: keyof Fields) =>
    errors[key] && (
      <p className={s.fieldError} id={`ambassador-${key}-error`}>
        {errors[key]}
      </p>
    );

  return (
    <form ref={form} className={s.form} onSubmit={submit} noValidate>
      <div className={s.field}>
        <label htmlFor="ambassador-name">Full name</label>
        <input {...props("name")} type="text" autoComplete="name" required />
        {error("name")}
      </div>
      <div className={s.field}>
        <label htmlFor="ambassador-email">Email address</label>
        <input {...props("email")} type="email" autoComplete="email" required />
        {error("email")}
      </div>
      <div className={s.field}>
        <label htmlFor="ambassador-region">Region</label>
        <select {...props("region")} required>
          <option value="">Choose a region</option>
          {MACRO_REGIONS.map((m) => (
            <optgroup key={m} label={m}>
              {regionsOf(m).map((r) => (
                <option key={r.name}>{r.name}</option>
              ))}
            </optgroup>
          ))}
          <optgroup label="Europe">
            <option>{ABROAD}</option>
          </optgroup>
        </select>
        {error("region")}
      </div>
      <div className={s.field}>
        <label htmlFor="ambassador-profile">Your profile</label>
        <select {...props("profile")} required>
          <option value="">Choose a profile</option>
          {PROFILES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
        {error("profile")}
      </div>
      <div className={`${s.field} ${s.fieldWide}`}>
        <label htmlFor="ambassador-organisation">Organisation, school or university (optional)</label>
        <input {...props("organisation")} type="text" autoComplete="organization" />
      </div>
      <div className={`${s.field} ${s.fieldWide}`}>
        <label htmlFor="ambassador-message">Your local network, and why you would like to join</label>
        <textarea {...props("message")} required />
        {error("message")}
      </div>
      {state === "failed" && (
        <div className={`${s.formStatus} ${s.formStatusError} ${s.fieldWide}`} role="alert">
          <p className={s.text}>
            The application could not be sent. Your answers are still here: try again, or write to{" "}
            <a className={s.link} href="mailto:info@bioergotech.org">
              info@bioergotech.org
            </a>
            .
          </p>
        </div>
      )}
      <div className={s.fieldWide}>
        <button type="submit" className={s.btn} disabled={state === "sending"}>
          {state === "sending" ? "Sending your application…" : "Send your application"}
        </button>
        <p className={s.small} style={{ marginTop: 16 }}>
          We use these details only to handle your application. Read the{" "}
          <Link className={s.link} href="/legal/privacy">
            privacy policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
