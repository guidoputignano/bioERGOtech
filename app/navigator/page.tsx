"use client";

import { useEffect, useRef, useState } from "react";
import {
  Building2,
  Globe2,
  TrendingUp,
  Sparkles,
  Coins,
  Target,
  Mail,
  Landmark,
  CheckCircle2,
  Check,
} from "lucide-react";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { NAVIGATOR_QUESTIONS, NavigatorQuestion } from "@/lib/navigator/questions";

type Answers = Record<string, string | string[]>;
type EligibleScheme = { scheme_name: string; scheme_description: string };

const inputClass =
  "w-full px-3.5 py-2.5 rounded-[4px] border border-[#C6BEB0] text-[0.9rem] text-[#171714] bg-[#FAF7F0]/50 outline-none transition-colors focus:border-[#00665F] focus:bg-white focus:ring-2 focus:ring-[#00665F]/15 placeholder:text-[#8C8980]";

const QUESTION_ICONS: Record<string, typeof Building2> = {
  organisation_name: Building2,
  org_type: Landmark,
  region: Globe2,
  stage: TrendingUp,
  interest_areas: Sparkles,
  existing_support: Coins,
  existing_support_detail: Coins,
  goals: Target,
  email: Mail,
};

// Approved scheme copy from the database may carry a trailing status caveat
// after a dash. Split it into a distinct status badge on display without
// altering the underlying scheme wording.
const STATUS_HINTS = ["suspend", "closed", "paused", "reopen", "window", "currently"];
function splitSchemeDescription(desc: string): { main: string; status: string | null } {
  const parts = desc.split(/\s+[\u2014-]\s+/);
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

  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <style>{`
        @keyframes navStepIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        .nav-step-anim { animation: navStepIn 220ms ease-out; }
        @media (prefers-reduced-motion: reduce) {
          .nav-step-anim { animation: none; }
        }
      `}</style>
      <Navbar />
      <main>
        <header className="pt-32 pb-12 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6 text-center">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
              Ecosystem Tool
            </p>
            <h1 className="font-serif text-[2.3rem] sm:text-[3.2rem] font-medium leading-[1.1] text-[#171714] mb-4">
              Grant and Funding Eligibility Navigator
            </h1>
            <p className="text-[1.02rem] max-w-2xl mx-auto text-[#525049] leading-relaxed m-0">
              Answer a few questions about your organisation to get an immediate readout
              of Italian, regional, and European funding schemes you may be eligible for.
            </p>
          </div>
        </header>

        <section className="py-16" id="navigator">
          <div className="max-w-[660px] mx-auto px-6">
            <div className="bg-white border border-[#DDD6C8] rounded-[6px] p-7 sm:p-10">
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-[0.7rem] uppercase tracking-[0.07em] text-[#6E6B62]">
                  Step
                </span>
                <span className="font-mono text-[0.72rem] font-medium">
                  <span className="text-[#00665F]">
                    {String(stepIndex + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[#A8A399]">
                    {" "}
                    / {String(visibleQuestions.length).padStart(2, "0")}
                  </span>
                </span>
              </div>
              <div className="h-1 bg-[#E6E0D3] overflow-hidden mb-7 rounded-[2px]">
                <div
                  className="h-full bg-[#00665F] transition-all duration-300 ease-out motion-reduce:transition-none"
                  style={{
                    width: `${((stepIndex + 1) / visibleQuestions.length) * 100}%`,
                  }}
                />
              </div>

              <div style={{ minHeight: 220 }}>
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
                <div className="mt-4 p-3 rounded-[4px] bg-[#F9EAE5] border border-[#A33A20]/30 text-sm text-[#A33A20]">
                  {error}
                </div>
              )}

              <div className="flex justify-between items-center mt-8 pt-6 border-t border-[#E6E0D3]">
                <button
                  onClick={() => stepIndex > 0 && setStepIndex((i) => i - 1)}
                  disabled={stepIndex === 0}
                  className="px-5 py-2.5 rounded-[4px] text-sm font-semibold transition-colors"
                  style={{
                    background: stepIndex === 0 ? "#FAF7F0" : "#FFFFFF",
                    border: "1px solid #DDD6C8",
                    color: stepIndex === 0 ? "#A8A399" : "#171714",
                    cursor: stepIndex === 0 ? "default" : "pointer",
                  }}
                >
                  ← Back
                </button>
                <button
                  onClick={handleNext}
                  disabled={!canAdvance() || submitting}
                  className="px-6 py-2.5 rounded-[4px] text-sm font-semibold transition-colors flex items-center gap-2"
                  style={{
                    background: canAdvance() && !submitting ? "#00665F" : "#E6E0D3",
                    color: canAdvance() && !submitting ? "#FFFFFF" : "#8C8980",
                    cursor: canAdvance() && !submitting ? "pointer" : "default",
                  }}
                >
                  {submitting
                    ? "Checking eligibility..."
                    : isLastStep
                      ? "See my results"
                      : "Next →"}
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
  const Icon = QUESTION_ICONS[question.id];

  return (
    <div className="flex flex-col gap-5 nav-step-anim">
      <div className="flex items-start gap-3">
        {Icon && (
          <div className="w-10 h-10 rounded-[6px] bg-[#E3F1EF] text-[#00665F] flex items-center justify-center shrink-0">
            <Icon size={18} strokeWidth={2} />
          </div>
        )}
        <div>
          <h2 className="font-serif text-[1.5rem] font-medium text-[#171714] mb-1 leading-snug">
            {question.prompt}
          </h2>
          {question.helpText && (
            <p className="text-[0.88rem] text-[#525049] m-0">{question.helpText}</p>
          )}
        </div>
      </div>

      {question.type === "single" && question.options && (
        <div className="flex flex-col gap-2.5">
          {question.options.map((opt) => {
            const selected = value === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => onChange(opt.value)}
                className="flex items-center gap-3 text-left rounded-[4px] border px-4 py-3 text-[0.9rem] font-medium transition-colors"
                style={{
                  borderColor: selected ? "#00665F" : "#DDD6C8",
                  background: selected ? "#E3F1EF" : "#FFFFFF",
                  color: selected ? "#004E48" : "#171714",
                }}
              >
                <span
                  className="w-4 h-4 rounded-full flex items-center justify-center shrink-0 border-2 transition-colors"
                  style={{ borderColor: selected ? "#00665F" : "#C6BEB0" }}
                >
                  <span
                    className="rounded-full transition-all"
                    style={{
                      width: selected ? 8 : 0,
                      height: selected ? 8 : 0,
                      background: "#00665F",
                    }}
                  />
                </span>
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {question.type === "multi" && question.options && (
        <div className="flex flex-col gap-2.5">
          {question.options.map((opt) => {
            const selected = Array.isArray(value) && value.includes(opt.value);
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  const current = Array.isArray(value) ? value : [];
                  onChange(
                    selected
                      ? current.filter((v) => v !== opt.value)
                      : [...current, opt.value]
                  );
                }}
                className="flex items-center gap-3 text-left rounded-[4px] border px-4 py-3 text-[0.9rem] font-medium transition-colors"
                style={{
                  borderColor: selected ? "#00665F" : "#DDD6C8",
                  background: selected ? "#E3F1EF" : "#FFFFFF",
                  color: selected ? "#004E48" : "#171714",
                }}
              >
                <span
                  className="w-4 h-4 rounded-[3px] flex items-center justify-center shrink-0 transition-colors"
                  style={{
                    background: selected ? "#00665F" : "#FFFFFF",
                    border: selected ? "none" : "1.5px solid #C6BEB0",
                  }}
                >
                  {selected && <Check className="w-3 h-3 text-white" aria-hidden="true" />}
                </span>
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {(question.type === "text" || question.type === "email") && (
        <input
          type={question.type === "email" ? "email" : "text"}
          className={inputClass}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            question.type === "email" ? "you@organisation.org" : "Type your answer"
          }
        />
      )}

      {question.type === "select" && question.options && (
        <select
          className={inputClass}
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

function NavigatorResults({
  schemes,
  email,
}: {
  schemes: EligibleScheme[];
  email: string;
}) {
  const hasMatches = schemes.length > 0;

  // Fire Google Ads conversion once when the visitor reaches results after a
  // successful submission, guarded by a ref against Strict Mode double calls.
  const hasFiredConversion = useRef(false);
  useEffect(() => {
    if (hasFiredConversion.current) return;
    hasFiredConversion.current = true;

    if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "conversion", {
        send_to: "AW-17391421551/WzWCCLW5-tEcEO-Q8ORA",
      });
    } else if (process.env.NODE_ENV !== "production") {
      console.warn("[Navigator] gtag is not available; conversion event was not sent.");
    }
  }, []);

  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <Navbar />
      <main className="pt-32 pb-20 px-6">
        <div className="max-w-[740px] mx-auto nav-step-anim">
          <div className="bg-white border border-[#DDD6C8] rounded-[6px] p-7 sm:p-10">
            <div className="text-center mb-8">
              <div
                className="w-14 h-14 rounded-[6px] flex items-center justify-center mx-auto mb-5"
                style={{ background: hasMatches ? "#E3F1EF" : "#FAF7F0" }}
              >
                {hasMatches ? (
                  <CheckCircle2 size={28} color="#00665F" strokeWidth={2} />
                ) : (
                  <Mail size={24} color="#6E6B62" strokeWidth={2} />
                )}
              </div>
              <h1 className="font-serif text-[2rem] font-medium text-[#171714] mb-2">
                {hasMatches ? "Your results" : "No exact match today"}
              </h1>
              <p className="text-[0.9rem] text-[#525049]">
                {hasMatches
                  ? `${schemes.length} scheme${schemes.length > 1 ? "s" : ""} matched your profile. We have also sent a copy to ${email}.`
                  : `We have sent a copy of your answers to ${email}.`}
              </p>
            </div>

            {hasMatches ? (
              <div className="flex flex-col gap-4 text-left">
                {schemes.map((s) => {
                  const { main, status } = splitSchemeDescription(s.scheme_description);
                  return (
                    <div
                      key={s.scheme_name}
                      className="rounded-[6px] bg-[#FAF7F0] px-5 py-4 border border-[#DDD6C8] border-l-[3px] border-l-[#00665F]"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-9 h-9 rounded-[4px] bg-[#E3F1EF] text-[#00665F] flex items-center justify-center shrink-0">
                          <Landmark size={16} strokeWidth={2} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="font-serif text-[1.15rem] font-medium text-[#171714] mb-1">
                            {s.scheme_name}
                          </div>
                          <p className="text-[0.88rem] text-[#525049] leading-relaxed m-0">
                            {main}
                          </p>
                          {status && (
                            <span className="inline-block mt-2 px-2.5 py-0.5 rounded-[3px] font-mono text-[0.7rem] bg-[#F9EAE5] text-[#A33A20]">
                              {status}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-[6px] px-5 py-5 text-left bg-[#FAF7F0] border border-[#DDD6C8]">
                <p className="text-[0.9rem] text-[#383630] leading-relaxed mb-3">
                  Nothing in our current scheme list lines up with your answers, but that
                  does not mean there is no fit. Our team reviews every submission by
                  hand.
                </p>
                <p className="text-[0.9rem] text-[#383630] leading-relaxed m-0">
                  Reply directly to the email we just sent, or talk to us below, and we
                  will take a closer look at your specific situation.
                </p>
              </div>
            )}

            <div className="text-center mt-8">
              <a href="/contact" className="btn-primary">
                Talk to our team
              </a>
            </div>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
