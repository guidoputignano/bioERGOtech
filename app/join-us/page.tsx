"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import r from "@/app/ribbon.module.css";

type Step = 0 | 1 | 2 | 3 | 4;

interface OrgResult {
  id: string;
  name: string;
  org_type: string;
  city: string;
  country: string;
}

interface FormData {
  partnership_type: string;
  full_name: string;
  contact_role: string;
  email: string;
  organisation_id: string;
  organisation_name: string;
  organisation_type: string;
  organisation_website: string;
  country: string;
  city: string;
  areas_of_interest: string[];
  what_you_bring: string;
  what_you_seek: string;
  collaboration_type: string;
  expected_timeline: string;
  mobile_phone: string;
  strategic_email: string;
  tax_id: string;
  newsletter_consent: boolean;
  referred_by: string;
}

const EMPTY_FORM: FormData = {
  partnership_type: "",
  full_name: "",
  contact_role: "",
  email: "",
  organisation_id: "",
  organisation_name: "",
  organisation_type: "",
  organisation_website: "",
  country: "",
  city: "",
  areas_of_interest: [],
  what_you_bring: "",
  what_you_seek: "",
  collaboration_type: "",
  expected_timeline: "",
  mobile_phone: "",
  strategic_email: "",
  tax_id: "",
  newsletter_consent: true,
  referred_by: "",
};

const ORG_TYPES = [
  { value: "startup", label: "Startup" },
  { value: "sme", label: "SME / Company" },
  { value: "hospital", label: "Hospital / Clinic" },
  { value: "university", label: "University / Research Institute" },
  { value: "investor", label: "Investor / VC" },
  { value: "international_partner", label: "International Partner" },
  { value: "other", label: "Other" },
];

const PARTNERSHIP_TYPES = [
  {
    value: "community_partner",
    label: "Community Partner",
    desc: "Join the ecosystem, connect with others and take part in public initiatives.",
  },
  {
    value: "project_partner",
    label: "Project Partner",
    desc: "Collaborate on a defined scientific, clinical or educational initiative.",
  },
  {
    value: "strategic_partner",
    label: "Strategic Partner",
    desc: "Build a longer-term collaboration spanning multiple programmes.",
  },
];

const SCIENTIFIC_PILLARS = [
  {
    value: "scientific_innovation",
    label: "Scientific Research and Innovation",
    desc: "Research projects, scientific exploration and joint studies.",
  },
  {
    value: "education_dissemination",
    label: "Training and Scientific Dissemination",
    desc: "Education, student mentoring and public science talks.",
  },
  {
    value: "technology_transfer",
    label: "Technology Development and Transfer",
    desc: "Turning research findings into validated prototypes and tools.",
  },
  {
    value: "biotech_collaboration",
    label: "Biotech Collaboration and Research Networks",
    desc: "Cross-organisation and interdisciplinary research networks.",
  },
  {
    value: "sustainability_social_impact",
    label: "Sustainability and Social Responsibility",
    desc: "Responsible innovation and long-term regional value.",
  },
  {
    value: "clinical_validation",
    label: "Clinical Trials and Therapeutic Validation",
    desc: "Clinical relevance, observational studies and validation.",
  },
  {
    value: "support_services",
    label: "Support Services",
    desc: "Operational, legal, technical or enabling support.",
  },
  { value: "other", label: "Other", desc: "Another area not listed above." },
];

const STEPS = [
  { num: 0 as Step, label: "Partnership" },
  { num: 1 as Step, label: "Your details" },
  { num: 2 as Step, label: "Organisation" },
  { num: 3 as Step, label: "Interests" },
  { num: 4 as Step, label: "Review" },
];

function Field({
  label,
  required,
  children,
  hint,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div className={r.field}>
      <label className={r.label}>
        {label}
        {required && <span style={{ color: "#007d74" }}> *</span>}
      </label>
      {children}
      {hint && <span className={r.hint}>{hint}</span>}
    </div>
  );
}

function OrgSearch({
  data,
  onSelectOrg,
  onChange,
}: {
  data: FormData;
  onSelectOrg: (org: OrgResult | null) => void;
  onChange: (k: keyof FormData, v: string) => void;
}) {
  const [query, setQuery] = useState(data.organisation_name);
  const [results, setResults] = useState<OrgResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isNewOrg, setIsNewOrg] = useState(!data.organisation_id);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!query.trim() || query.length < 2) {
      setResults([]);
      setShowDropdown(false);
      return;
    }
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/organisations/search?q=${encodeURIComponent(query)}`);
        const d = await res.json();
        setResults(d.organisations || []);
        setShowDropdown(true);
      } catch {
        setResults([]);
      } finally {
        setSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div>
        <h2 className={r.h3}>Your organisation</h2>
        <p className={r.meta} style={{ marginTop: 6 }}>
          Search for your organisation or enter a new one.
        </p>
      </div>
      <Field label="Organisation name" required>
        <div style={{ position: "relative" }} ref={dropdownRef}>
          <input
            className={r.input}
            placeholder="Search by organisation name..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              onChange("organisation_name", e.target.value);
              onChange("organisation_id", "");
              setIsNewOrg(true);
            }}
            onFocus={() => {
              if (results.length > 0) setShowDropdown(true);
            }}
          />
          {searching && (
            <span className={r.hint} style={{ display: "block", marginTop: 6 }}>
              Searching...
            </span>
          )}
          {data.organisation_id && (
            <div style={{ marginTop: 8, display: "flex", alignItems: "center", justifyContent: "space-between", background: "#eaf4f2", padding: "10px 14px", fontSize: 14 }}>
              <span style={{ color: "#007d74", fontWeight: 500 }}>
                Linked to existing organisation
              </span>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setIsNewOrg(true);
                  onSelectOrg(null);
                }}
                style={{ background: "none", border: "none", cursor: "pointer", color: "#0b1f1e", textDecoration: "underline", font: "inherit" }}
              >
                Clear
              </button>
            </div>
          )}
          {showDropdown && results.length > 0 && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                marginTop: 4,
                background: "#ffffff",
                border: "1px solid rgba(11,31,30,0.2)",
                zIndex: 50,
              }}
            >
              {results.map((org) => (
                <button
                  key={org.id}
                  type="button"
                  onClick={() => {
                    setQuery(org.name);
                    setShowDropdown(false);
                    setIsNewOrg(false);
                    onSelectOrg(org);
                  }}
                  style={{
                    width: "100%",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "12px 14px",
                    textAlign: "left",
                    background: "none",
                    border: "none",
                    borderBottom: "1px solid rgba(11,31,30,0.08)",
                    cursor: "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 500, color: "#0b1f1e", fontSize: 15 }}>{org.name}</div>
                    <div className={r.hint}>{[org.city, org.country].filter(Boolean).join(", ")}</div>
                  </div>
                  <span style={{ fontSize: 13, color: "#007d74" }}>{org.org_type}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </Field>

      {(isNewOrg || data.organisation_id) && query.trim().length > 0 && (
        <>
          <Field label="Organisation type" required>
            <select
              className={r.select}
              value={data.organisation_type}
              onChange={(e) => onChange("organisation_type", e.target.value)}
              disabled={!!data.organisation_id}
            >
              <option value="">Select a type...</option>
              {ORG_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </Field>
          <div className={r.cols2} style={{ gap: 16 }}>
            <Field label="Country" required>
              <input
                className={r.input}
                placeholder="e.g. Italy"
                value={data.country}
                onChange={(e) => onChange("country", e.target.value)}
                disabled={!!data.organisation_id}
              />
            </Field>
            <Field label="City" required>
              <input
                className={r.input}
                placeholder="e.g. Taranto"
                value={data.city}
                onChange={(e) => onChange("city", e.target.value)}
                disabled={!!data.organisation_id}
              />
            </Field>
          </div>
          <Field label="Website" hint="Optional. Helps us learn more about your organisation.">
            <input
              className={r.input}
              placeholder="https://yourorganisation.com"
              value={data.organisation_website}
              onChange={(e) => onChange("organisation_website", e.target.value)}
            />
          </Field>
        </>
      )}
    </div>
  );
}

export default function JoinUs() {
  const [step, setStep] = useState<Step>(0);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (key: keyof FormData, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));
  const toggleNewsletter = (value: boolean) =>
    setForm((prev) => ({ ...prev, newsletter_consent: value }));
  const togglePillar = (value: string) =>
    setForm((prev) => ({
      ...prev,
      areas_of_interest: prev.areas_of_interest.includes(value)
        ? prev.areas_of_interest.filter((v) => v !== value)
        : [...prev.areas_of_interest, value],
    }));

  const ORG_TYPE_MAP: Record<string, string> = {
    Foundation: "other",
    University: "university",
    Startup: "startup",
    SME: "sme",
    "Clinical Center": "hospital",
    Investor: "investor",
    "International Partner": "international_partner",
  };

  const handleSelectOrg = (org: OrgResult | null) => {
    if (org) {
      setForm((prev) => ({
        ...prev,
        organisation_id: org.id,
        organisation_name: org.name,
        organisation_type: ORG_TYPE_MAP[org.org_type] || org.org_type.toLowerCase(),
        city: org.city || "",
        country: org.country || "",
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        organisation_id: "",
        organisation_name: "",
        organisation_type: "",
        city: "",
        country: "",
        organisation_website: "",
      }));
    }
  };

  const canAdvance = (): boolean => {
    if (step === 0) return !!form.partnership_type;
    if (step === 1) return !!(form.full_name.trim() && form.contact_role.trim() && form.email.trim());
    if (step === 2)
      return !!(
        form.organisation_name.trim() &&
        form.organisation_type &&
        form.country.trim() &&
        form.city.trim()
      );
    if (step === 3)
      return !!(
        form.areas_of_interest.length > 0 &&
        form.what_you_bring.trim() &&
        form.what_you_seek.trim()
      );
    return true;
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again or email join@bioergotech.org.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className={r.surface}>
        <Navbar />
        <main>
          <section className={r.hero}>
            <div className={r.wrap}>
              <div style={{ maxWidth: 680 }}>
                <h1 className={r.h1}>Application submitted.</h1>
                <p className={r.lead} style={{ marginTop: 22 }}>
                  Thank you, <strong>{form.full_name}</strong>. Your application for{" "}
                  <strong>{form.organisation_name}</strong> has been received. We will review it
                  and write back to <strong>{form.email}</strong> within 5 business days.
                </p>
                {form.newsletter_consent && (
                  <p style={{ marginTop: 14, color: "#007d74", fontWeight: 500 }}>
                    You are subscribed to occasional updates from the Foundation.
                  </p>
                )}
                <div className={r.actions} style={{ marginTop: 32 }}>
                  <Link href="/" className={r.cta}>
                    <span>Back to homepage</span>
                    <span className={r.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const orgLabel = ORG_TYPES.find((t) => t.value === form.organisation_type)?.label ?? "Not specified";
  const partnershipLabel =
    PARTNERSHIP_TYPES.find((t) => t.value === form.partnership_type)?.label ?? "Not specified";
  const pillars = SCIENTIFIC_PILLARS.filter((p) => form.areas_of_interest.includes(p.value)).map(
    (p) => p.label,
  );

  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        <section className={r.heroCompact}>
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h1 className={r.h1}>Work with us</h1>
              <p className={r.prose}>
                Apply to join the bioERGOtech Foundation ecosystem. Every application is reviewed
                personally within 5 business days.
              </p>
            </div>
          </div>
        </section>

        <section className={r.band} id="apply" style={{ paddingTop: 56 }}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 820 }}>
              {/* Clean horizontal progress strip */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
                  gap: 10,
                  marginBottom: 40,
                }}
              >
                {STEPS.map((st) => {
                  const active = step === st.num;
                  const done = step > st.num;
                  return (
                    <div
                      key={st.num}
                      style={{
                        borderTop: `2px solid ${active || done ? "#007d74" : "rgba(11,31,30,0.14)"}`,
                        paddingTop: 10,
                        fontSize: 13.5,
                        fontWeight: active ? 600 : 400,
                        color: active ? "#0b1f1e" : done ? "#007d74" : "#6a8884",
                      }}
                    >
                      {st.label}
                    </div>
                  );
                })}
              </div>

              <div style={{ minHeight: 320 }}>
                {step === 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    <div>
                      <h2 className={r.h3}>Choose your partnership path</h2>
                      <p className={r.meta} style={{ marginTop: 6 }}>
                        Tell us how you would like to collaborate with Fondazione bioERGOtech ETS.
                      </p>
                    </div>
                    <div className={r.cols3} style={{ gap: 16 }}>
                      {PARTNERSHIP_TYPES.map((type) => {
                        const selected = form.partnership_type === type.value;
                        return (
                          <button
                            key={type.value}
                            type="button"
                            onClick={() => update("partnership_type", type.value)}
                            className={`${r.choiceBtn} ${selected ? r.choiceBtnOn : ""}`}
                          >
                            <div
                              style={{
                                fontFamily: "var(--font-familjen), sans-serif",
                                fontSize: 22,
                                fontWeight: 500,
                                marginBottom: 8,
                              }}
                            >
                              {type.label}
                            </div>
                            <div className={r.meta} style={{ lineHeight: 1.5 }}>
                              {type.desc}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                    <div>
                      <h2 className={r.h3}>Your details</h2>
                      <p className={r.meta} style={{ marginTop: 6 }}>
                        Who will be the primary contact for this application?
                      </p>
                    </div>
                    <Field label="Full name" required>
                      <input
                        className={r.input}
                        placeholder="e.g. Maria Rossi"
                        value={form.full_name}
                        onChange={(e) => update("full_name", e.target.value)}
                      />
                    </Field>
                    <Field label="Role or title" required>
                      <input
                        className={r.input}
                        placeholder="e.g. Principal Investigator"
                        value={form.contact_role}
                        onChange={(e) => update("contact_role", e.target.value)}
                      />
                    </Field>
                    <Field label="Email address" required>
                      <input
                        type="email"
                        className={r.input}
                        placeholder="e.g. maria@example.org"
                        value={form.email}
                        onChange={(e) => update("email", e.target.value)}
                      />
                    </Field>
                    <Field
                      label="Referral code"
                      hint="If a bioERGOtech member referred you, enter their code here (optional)."
                    >
                      <input
                        className={r.input}
                        placeholder="e.g. AB12CD34"
                        value={form.referred_by}
                        onChange={(e) => update("referred_by", e.target.value.toUpperCase())}
                        maxLength={8}
                      />
                    </Field>
                    {form.partnership_type === "strategic_partner" && (
                      <>
                        <Field label="Mobile phone" hint="Optional for strategic partnerships">
                          <input
                            className={r.input}
                            placeholder="e.g. +39 320 123 4567"
                            value={form.mobile_phone}
                            onChange={(e) => update("mobile_phone", e.target.value)}
                          />
                        </Field>
                        <Field label="Additional contact email" hint="Optional">
                          <input
                            type="email"
                            className={r.input}
                            placeholder="Optional second contact email"
                            value={form.strategic_email}
                            onChange={(e) => update("strategic_email", e.target.value)}
                          />
                        </Field>
                        <Field label="Codice Fiscale / P.IVA" hint="Optional">
                          <input
                            className={r.input}
                            placeholder="Optional tax identifier"
                            value={form.tax_id}
                            onChange={(e) => update("tax_id", e.target.value)}
                          />
                        </Field>
                      </>
                    )}
                  </div>
                )}

                {step === 2 && (
                  <OrgSearch data={form} onSelectOrg={handleSelectOrg} onChange={update} />
                )}

                {step === 3 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                    <div>
                      <h2 className={r.h3}>Interests and contribution</h2>
                      <p className={r.meta} style={{ marginTop: 6 }}>
                        Help us understand how your work connects to the Foundation.
                      </p>
                    </div>
                    <Field label="Areas of interest" required hint="Select one or more areas.">
                      <div className={r.cols2} style={{ gap: 12, marginTop: 4 }}>
                        {SCIENTIFIC_PILLARS.map((p) => {
                          const selected = form.areas_of_interest.includes(p.value);
                          return (
                            <button
                              key={p.value}
                              type="button"
                              onClick={() => togglePillar(p.value)}
                              className={`${r.choiceBtn} ${selected ? r.choiceBtnOn : ""}`}
                              style={{ padding: "14px 16px" }}
                            >
                              <div style={{ fontWeight: 500, fontSize: 15 }}>{p.label}</div>
                              <div className={r.hint} style={{ marginTop: 4 }}>
                                {p.desc}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </Field>
                    <Field
                      label="What do you bring to the ecosystem?"
                      required
                      hint="Skills, networks, clinical access, mentoring or expertise."
                    >
                      <textarea
                        className={r.textarea}
                        rows={4}
                        placeholder="Tell us concretely what you can contribute..."
                        value={form.what_you_bring}
                        onChange={(e) => update("what_you_bring", e.target.value)}
                      />
                    </Field>
                    <Field
                      label="What are you looking for?"
                      required
                      hint="Collaborators, joint grants, research questions or student projects."
                    >
                      <textarea
                        className={r.textarea}
                        rows={4}
                        placeholder="What would a useful collaboration look like for you?"
                        value={form.what_you_seek}
                        onChange={(e) => update("what_you_seek", e.target.value)}
                      />
                    </Field>
                    {form.partnership_type === "strategic_partner" && (
                      <>
                        <Field label="Type of strategic contribution" hint="Optional">
                          <input
                            className={r.input}
                            placeholder="e.g. In-kind resources, advisory support"
                            value={form.collaboration_type}
                            onChange={(e) => update("collaboration_type", e.target.value)}
                          />
                        </Field>
                        <Field label="Expected timeline" hint="Optional">
                          <input
                            className={r.input}
                            placeholder="e.g. Annual, 6 months, project-based"
                            value={form.expected_timeline}
                            onChange={(e) => update("expected_timeline", e.target.value)}
                          />
                        </Field>
                      </>
                    )}
                  </div>
                )}

                {step === 4 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
                    <div>
                      <h2 className={r.h3}>Review your application</h2>
                      <p className={r.meta} style={{ marginTop: 6 }}>
                        Check your details before submitting.
                      </p>
                    </div>
                    <div className={r.ledger}>
                      {[
                        ["Partnership", partnershipLabel],
                        ["Name", form.full_name],
                        ["Role", form.contact_role],
                        ["Email", form.email],
                        ["Organisation", form.organisation_name],
                        ["Type", orgLabel],
                        ["Location", [form.city, form.country].filter(Boolean).join(", ")],
                        ["Areas", pillars.join(", ") || "None selected"],
                        ["What you bring", form.what_you_bring],
                        ["What you seek", form.what_you_seek],
                      ].map(([k, v]) => (
                        <div
                          key={k}
                          className={r.ledgerRow}
                          style={{ gridTemplateColumns: "180px minmax(0, 1fr)", padding: "14px 0" }}
                        >
                          <span className={r.meta}>{k}</span>
                          <span style={{ fontSize: 15.5, color: "#0b1f1e" }}>{v}</span>
                        </div>
                      ))}
                    </div>

                    <label
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 12,
                        padding: 16,
                        background: "#eaf4f2",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={form.newsletter_consent}
                        onChange={(e) => toggleNewsletter(e.target.checked)}
                        style={{ marginTop: 3 }}
                      />
                      <span style={{ fontSize: 14.5, color: "#0b1f1e", lineHeight: 1.5 }}>
                        Subscribe to occasional bioERGOtech Foundation updates by email. You can
                        unsubscribe at any time.
                      </span>
                    </label>
                  </div>
                )}
              </div>

              {error && (
                <div className={r.limitBox} style={{ marginTop: 20 }}>
                  <strong>Submission failed.</strong> {error}
                </div>
              )}

              <div
                style={{
                  marginTop: 36,
                  paddingTop: 24,
                  borderTop: "1px solid rgba(11,31,30,0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 16,
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={() => step > 0 && setStep((st) => (st - 1) as Step)}
                  disabled={step === 0}
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(11,31,30,0.22)",
                    padding: "12px 20px",
                    fontSize: 15,
                    fontWeight: 500,
                    color: step === 0 ? "#8da3a0" : "#0b1f1e",
                    cursor: step === 0 ? "not-allowed" : "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  ← Back
                </button>

                <span className={r.meta}>Step {step + 1} of 5</span>

                {step < 4 ? (
                  <button
                    type="button"
                    onClick={() => setStep((st) => (st + 1) as Step)}
                    disabled={!canAdvance()}
                    className={r.cta}
                  >
                    <span>Continue</span>
                    <span className={r.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className={r.cta}
                  >
                    <span>{submitting ? "Submitting..." : "Submit application"}</span>
                    <span className={r.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </button>
                )}
              </div>

              <p className={r.meta} style={{ marginTop: 28 }}>
                Already a member?{" "}
                <Link href="/member-portal" className={r.altLink}>
                  Sign in to the member portal
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
