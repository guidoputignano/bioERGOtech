"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import s from "@/components/site/editorial.module.css";
import p from "./portal.module.css";

export type Details = { email: string; full_name: string; organisation_name: string; city: string; country: string };

const FIELDS = [
  { key: "full_name", label: "Full name", hint: "As it should appear on your certificate.", autoComplete: "name", required: true },
  { key: "organisation_name", label: "School or organisation", autoComplete: "organization" },
  { key: "city", label: "City", autoComplete: "address-level2" },
  { key: "country", label: "Country", autoComplete: "country-name" },
] as const;

/** The few details of the account that a participant can change, saved through /api/profile. */
export function MyDetails({ details }: { details: Details }) {
  const router = useRouter();
  const [form, setForm] = useState(details);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("saving");
    try {
      const { full_name, organisation_name, city, country } = form;
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: full_name.trim(),
          organisation_name: organisation_name.trim() || null,
          city: city.trim() || null,
          country: country.trim() || null,
        }),
      });
      if (!res.ok) throw new Error();
      setStatus("saved");
      // The greeting at the top of the page is rendered on the server.
      router.refresh();
    } catch {
      setStatus("error");
    }
  };

  return (
    <form className={s.form} onSubmit={save}>
      {FIELDS.map((f) => (
        <div key={f.key} className={s.field}>
          <label htmlFor={`details-${f.key}`}>{f.label}</label>
          <input
            id={`details-${f.key}`}
            type="text"
            autoComplete={f.autoComplete}
            required={"required" in f}
            aria-describedby={"hint" in f ? `details-${f.key}-hint` : undefined}
            value={form[f.key]}
            onChange={(e) => {
              setForm({ ...form, [f.key]: e.target.value });
              setStatus("idle");
            }}
          />
          {"hint" in f && (
            <p className={p.hint} id={`details-${f.key}-hint`}>
              {f.hint}
            </p>
          )}
        </div>
      ))}
      <div className={`${s.fieldWide} ${p.detailsFoot}`}>
        <button type="submit" className={s.btnLine} disabled={status === "saving"}>
          {status === "saving" ? "Saving…" : "Save details"}
        </button>
        <p role="status">
          {status === "saved" && "Your details are saved."}
          {status === "error" && "Your details could not be saved. Please try again."}
        </p>
      </div>
    </form>
  );
}
