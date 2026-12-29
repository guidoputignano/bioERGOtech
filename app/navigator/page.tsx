"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { NAVIGATOR_QUESTIONS, NavigatorQuestion } from "@/lib/navigator/questions";
import r from "@/app/ribbon.module.css";

type Answers = Record<string, string | string[]>;
type EligibleScheme = { scheme_name: string; scheme_description: string };

const STATUS_HINTS = ["suspend", "closed", "paused", "reopen", "window", "currently"];
function splitSchemeDescription(desc: string): { main: string; status: string | null } {
  const parts = desc.split(/\s+[—-]\s+/);
  if (parts.length < 2) return { main: desc, status: null };
  const last = parts[parts.length - 1];
  const looksLikeStatus = STATUS_HINTS.some((hint) => last.toLowerCase().includes(hint));
  if (!looksLikeStatus) return { main: desc, status: null };
  return { main: parts.slice(0, -1).join(", "), status: last.replace(/\.$/, "") };
}

export default function NavigatorPage() {
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<null | EligibleScheme[]>(null);
  const [error, setError] = useState<string | null>(null);

  const visibleQuestions = NAVIGATOR_QUESTIONS.filter((q) => {
    if (!q.showIf) return true;
    return answers[q.showIf.questionId] === q.showIf.equals;
  });

  const currentQuestion: NavigatorQuestion | undefined = visibleQuestions[stepIndex];
  const isLastStep = stepIndex === visibleQuestions.length - 1;

  function setAnswer(id: string, value: string | string[]) {
    setAnswers((prev) => ({ ...prev, [id]: value }));
  }

  function canAdvance() {
    if (!currentQuestion) return false;
    if (!currentQuestion.required) return true;
    const val = answers[currentQuestion.id];
    if (Array.isArray(val)) return val.length > 0;
    return Boolean(val && String(val).trim().length > 0);
  }

  async function handleNext() {
    if (isLastStep) {
      await handleSubmit();
    } else {
      setStepIndex((i) => i + 1);
    }
  }

  async function handleSubmit() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/navigator/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(answers),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Submission failed");
      setResult(data.eligible);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (result) {
    return <NavigatorResults schemes={result} email={String(answers.email ?? "")} />;
  }

  const pct = Math.round(((stepIndex + 1) / Math.max(1, visibleQuestions.length)) * 100);

  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        <section className={r.heroCompact}>
          <div className={r.wrap}>
            <div className={r.headerRow}>
              <h1 className={r.h1}>Grant and Funding Navigator</h1>
              <p className={r.prose}>
                Answer a few questions about your organisation for an instant readout of European
                and Italian funding schemes you may qualify for.
              </p>
            </div>
          </div>
        </section>

        <section className={r.band} id="navigator" style={{ paddingTop: 56 }}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 720 }}>
              {/* Progress bar */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
                <span className={r.meta}>
                  Question {stepIndex + 1} of {visibleQuestions.length}
                </span>
                <span style={{ fontSize: 13.5, fontWeight: 500, color: "#007d74" }}>{pct}%</span>
              </div>
              <div style={{ height: 3, background: "rgba(11,31,30,0.1)", marginBottom: 40 }}>
                <div
                  style={{
                    height: "100%",
                    width: `${pct}%`,
                    background: "#007d74",
                    transition: "width 0.3s ease",
                  }}
                />
              </div>

              <div style={{ minHeight: 240 }}>
                {currentQuestion && (
                  <QuestionBlock
                    key={currentQuestion.id}
                    question={currentQuestion}
                    value={answers[currentQuestion.id]}
                    onChange={(v) => setAnswer(currentQuestion.id, v)}
                  />
                )}
              </div>

              {error && (
                <div className={r.limitBox} style={{ marginTop: 20 }}>
                  {error}
                </div>
              )}

              <div
                style={{
                  marginTop: 40,
                  paddingTop: 24,
                  borderTop: "1px solid rgba(11,31,30,0.12)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 16,
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  onClick={() => stepIndex > 0 && setStepIndex((i) => i - 1)}
                  disabled={stepIndex === 0}
                  style={{
                    background: "transparent",
                    border: "1px solid rgba(11,31,30,0.22)",
                    padding: "12px 20px",
                    fontSize: 15,
                    fontWeight: 500,
                    color: stepIndex === 0 ? "#8da3a0" : "#0b1f1e",
                    cursor: stepIndex === 0 ? "not-allowed" : "pointer",
                    fontFamily: "inherit",
                  }}
                >
                  ← Back
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!canAdvance() || submitting}
                  className={r.cta}
                >
                  <span>
                    {submitting
                      ? "Checking eligibility..."
                      : isLastStep
                        ? "See my results"
                        : "Next"}
                  </span>
                  <span className={r.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function QuestionBlock({
  question,
  value,
  onChange,
}: {
  question: NavigatorQuestion;
  value: string | string[] | undefined;
  onChange: (v: string | string[]) => void;
}) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div>
        <h2 className={r.h2} style={{ fontSize: "clamp(28px, 3vw, 40px)" }}>
          {question.prompt}
        </h2>
        {question.helpText && (
          <p className={r.meta} style={{ marginTop: 10 }}>
            {question.helpText}
          </p>
        )}
      </div>

      {question.type === "single" && question.options && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {question.options.map((opt) => {
            const selected = value === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange(opt.value)}
                className={`${r.choiceBtn} ${selected ? r.choiceBtnOn : ""}`}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
              >
                <span style={{ fontSize: 16, fontWeight: selected ? 500 : 400 }}>{opt.label}</span>
                <span
                  aria-hidden="true"
                  style={{
                    width: 14,
                    height: 14,
                    border: `2px solid ${selected ? "#007d74" : "rgba(11,31,30,0.28)"}`,
                    background: selected ? "#007d74" : "transparent",
                    flexShrink: 0,
                  }}
                />
              </button>
            );
          })}
        </div>
      )}

      {question.type === "multi" && question.options && (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {question.options.map((opt) => {
            const selected = Array.isArray(value) && value.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  const current = Array.isArray(value) ? value : [];
                  onChange(
                    selected ? current.filter((v) => v !== opt.value) : [...current, opt.value],
                  );
                }}
                className={`${r.choiceBtn} ${selected ? r.choiceBtnOn : ""}`}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
              >
                <span style={{ fontSize: 16, fontWeight: selected ? 500 : 400 }}>{opt.label}</span>
                <span
                  aria-hidden="true"
                  style={{
                    width: 16,
                    height: 16,
                    border: `2px solid ${selected ? "#007d74" : "rgba(11,31,30,0.28)"}`,
                    background: selected ? "#007d74" : "transparent",
                    color: "#ffffff",
                    display: "grid",
                    placeItems: "center",
                    fontSize: 11,
                    flexShrink: 0,
                  }}
                >
                  {selected ? "✓" : ""}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {(question.type === "text" || question.type === "email") && (
        <input
          type={question.type === "email" ? "email" : "text"}
          className={r.input}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={question.type === "email" ? "you@organisation.org" : "Type your answer"}
        />
      )}

      {question.type === "select" && question.options && (
        <select
          className={r.select}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="" disabled>
            Select a country...
          </option>
          {question.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}

function NavigatorResults({ schemes, email }: { schemes: EligibleScheme[]; email: string }) {
  const hasMatches = schemes.length > 0;

  // Preserve Google Ads conversion trigger exactly once on results screen.
  const hasFiredConversion = useRef(false);
  useEffect(() => {
    if (hasFiredConversion.current) return;
    hasFiredConversion.current = true;

    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "conversion", { send_to: "AW-17391421551/WzWCCLW5-tEcEO-Q8ORA" });
    }
  }, []);

  return (
    <div className={r.surface}>
      <Navbar />
      <main>
        <section className={r.heroCompact}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 820 }}>
              <h1 className={r.h1}>
                {hasMatches ? "Your eligible schemes" : "No exact match today"}
              </h1>
              <p className={r.lead} style={{ marginTop: 18 }}>
                {hasMatches
                  ? `${schemes.length} scheme${schemes.length > 1 ? "s" : ""} matched your profile. A copy has also been sent to ${email}.`
                  : `We sent a copy of your answers to ${email}. Our team reviews every submission by hand.`}
              </p>
            </div>
          </div>
        </section>

        <section className={r.band} style={{ paddingTop: 44 }}>
          <div className={r.wrap}>
            <div style={{ maxWidth: 820 }}>
              {hasMatches ? (
                <div className={r.ledger}>
                  {schemes.map((s) => {
                    const { main, status } = splitSchemeDescription(s.scheme_description);
                    return (
                      <div
                        key={s.scheme_name}
                        className={r.ledgerRow}
                        style={{ gridTemplateColumns: "minmax(0, 0.85fr) minmax(0, 1.35fr)" }}
                      >
                        <div>
                          <span className={r.ledgerTitle} style={{ fontSize: 23, display: "block" }}>
                            {s.scheme_name}
                          </span>
                          {status && (
                            <span
                              style={{
                                display: "inline-block",
                                marginTop: 8,
                                fontSize: 13.5,
                                fontWeight: 500,
                                color: "#7f3f1d",
                              }}
                            >
                              {status}
                            </span>
                          )}
                        </div>
                        <p className={r.prose} style={{ fontSize: 16 }}>
                          {main}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className={r.limitBox}>
                  Nothing in our current scheme list lined up directly with your answers, but our
                  team reviews every submission individually. Reply to the email we sent or contact
                  us below to discuss your situation.
                </div>
              )}

              <div className={r.actions} style={{ marginTop: 40 }}>
                <Link href="/contact" className={r.cta}>
                  <span>Talk to our team</span>
                  <span className={r.ctaArrow} aria-hidden="true">
                    <svg viewBox="0 0 20 20" fill="none">
                      <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                    </svg>
                  </span>
                </Link>
                <Link href="/programmes" className={r.altLink}>
                  See research programmes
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
