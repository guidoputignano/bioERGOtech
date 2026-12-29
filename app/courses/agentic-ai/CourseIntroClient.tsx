"use client";

import { useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import CourseSidebar from "../CourseSidebar";
import GateModal from "../GateModal";
import r from "@/app/ribbon.module.css";

const PHASES_TABLE = [
  {
    phase: "Foundation",
    weeks: "Weeks 1 to 2",
    desc: "What AI agents are, how language models work, real agent demos, AI ethics, and how agentic tools create value.",
  },
  {
    phase: "Exploration",
    weeks: "Weeks 3 to 4",
    desc: "Worked healthcare and research examples, technical track setup, and your six-section Project Idea Brief.",
  },
  {
    phase: "Build",
    weeks: "Weeks 5 to 8",
    desc: "Architecture design, build environment, first working prototype, mid-build mentor feedback, and edge-case testing.",
  },
  {
    phase: "Showcase",
    weeks: "Weeks 9 to 10",
    desc: "Final prototype demo, ethics review, launch pathways, and your verifiable completion certificate.",
  },
] as const;

const TRACKS_DETAIL = [
  {
    name: "No-Code",
    track: "Track A",
    tools: "Make and n8n",
    desc: "For students with no coding background. Visual triggers, actions and API pipelines.",
  },
  {
    name: "Low-Code",
    track: "Track B",
    tools: "OpenClaw, Hermes and VSCode",
    desc: "For students comfortable with basic setup, configuration and local persistent agents.",
  },
  {
    name: "Full-Code",
    track: "Track C",
    tools: "Agno, Python and VSCode",
    desc: "For students confident with Python or ready to learn it during the programme.",
  },
] as const;

const DELIVERABLES = [
  {
    title: "Working agent prototype",
    desc: "Designed, built and tested in your chosen track for a named group of users. Scoped-down prototypes are fine; what matters is that it runs.",
  },
  {
    title: "Demo recording",
    desc: "A 2 to 5 minute screen recording showing the agent on real input, with narration describing both what it does and where it falls short.",
  },
  {
    title: "Project README",
    desc: "Clear documentation covering the problem, architecture, data sources, known limitations and edge-case test results (minimum 400 words).",
  },
  {
    title: "Ethics review",
    desc: "Four dimensions (privacy, bias, transparency and accountability), each with a concrete risk and the design decision you made.",
  },
] as const;

const FAQS = [
  {
    q: "Does completing this course lead to a certificate?",
    a: "Yes. Students who complete all four submission requirements receive a digital certificate from the bioERGOtech Foundation with a unique verification link on bioergotech.org/verify.",
  },
  {
    q: "Do I need to know how to code?",
    a: "No. Track A (Make and n8n) requires no coding at all. Track B needs basic comfort with installing software. Track C is for students who already know Python or want to learn it.",
  },
  {
    q: "Can I work alone, or do I need a team?",
    a: "Solo projects are permitted with mentor approval. Most students work best in teams of 2 to 3 combining domain knowledge and technical skills.",
  },
  {
    q: "What happens if I fall behind?",
    a: "There are two formal mentor touchpoints: Week 7 and before final submission. Reach out early; mentors help trim over-ambitious scope so your prototype still ships.",
  },
  {
    q: "Are my project and code my own intellectual property?",
    a: "Yes. Everything you build belongs to you. The bioERGOtech Foundation does not claim ownership over student projects.",
  },
  {
    q: "Where can I ask questions?",
    a: "Each lesson page on the portal includes space for reflections and questions, and teams can reach mentors directly during track sessions.",
  },
] as const;

export default function CourseIntroClient({
  isAuthenticated,
  area,
}: {
  isAuthenticated: boolean;
  /** Link to the student's school or university programme area when confirmed. */
  area?: React.ReactNode;
}) {
  const [showModal, setShowModal] = useState(false);

  const startLesson = () => {
    if (isAuthenticated) {
      window.location.href = "/courses/agentic-ai/lesson/lesson-1-1";
    } else {
      setShowModal(true);
    }
  };

  return (
    <div className={r.surface}>
      <Navbar />

      <main>
        {/* Hero */}
        <section className={r.heroDark}>
          <div className={r.wrap}>
            <div className={r.splitCenter}>
              <div>
                <h1 className={r.h1Dark}>
                  Agentic AI <span className={r.accentWordDark}>High School</span> Program
                </h1>
                <p className={r.leadDark} style={{ marginTop: 24 }}>
                  Go from understanding what AI agents are to building and demonstrating a working
                  prototype in ten weeks. Free, online, no prior coding experience required.
                </p>
                <div className={r.actions} style={{ marginTop: 32 }}>
                  <button type="button" onClick={startLesson} className={`${r.cta} ${r.ctaOnDark}`}>
                    <span>{isAuthenticated ? "Continue to Lesson 1.1" : "Start Lesson 1.1"}</span>
                    <span className={r.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </button>
                  {!isAuthenticated && (
                    <Link href="/auth/sign-up?returnTo=%2Fcourses%2Fagentic-ai" className={r.altOnDark}>
                      Create free account
                    </Link>
                  )}
                </div>
              </div>

              <div className={r.cols2} style={{ gap: "28px 32px" }}>
                {[
                  { num: "10", label: "Weeks, 4 to 6 hours each" },
                  { num: "21", label: "Guided lessons plus intro" },
                  { num: "3", label: "Technical tracks" },
                  { num: "Free", label: "No fees, students keep IP" },
                ].map((stat) => (
                  <div key={stat.label} className={r.ruleItemDark}>
                    <span className={r.statNumDark}>{stat.num}</span>
                    <span className={r.metaDark}>{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Body + Sticky Course Sidebar */}
        <section className={r.band} style={{ paddingTop: 64 }}>
          <div className={r.wrap}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(12, minmax(0, 1fr))",
                columnGap: 32,
                rowGap: 40,
                alignItems: "start",
              }}
              className="course-landing-grid"
            >
              <style>{`
                .course-landing-main { grid-column: 1 / span 8; min-width: 0; }
                .course-landing-side { grid-column: 10 / span 3; min-width: 0; }
                @media (max-width: 1120px) {
                  .course-landing-grid {
                    grid-template-columns: 1fr !important;
                  }
                  .course-landing-main,
                  .course-landing-side {
                    grid-column: 1 / -1 !important;
                  }
                }
              `}</style>

              <div className="course-landing-main">
                {area}

                {/* Introduction */}
                <section>
                  <h2 className={r.h2}>What this course teaches</h2>
                  <p className={r.prose} style={{ marginTop: 20 }}>
                    This course teaches agentic AI: software systems that perceive information, plan
                    actions, use external tools, keep memory across steps and verify their own
                    outputs, using Make, n8n, OpenClaw, Hermes and Agno.
                  </p>
                  <p className={r.prose} style={{ marginTop: 16 }}>
                    You do not need a university degree or years of programming. You need curiosity,
                    a concrete question in health, sport, longevity or science, and the discipline
                    to test where your agent works and where it fails.
                  </p>
                </section>

                {/* Core concepts */}
                <section style={{ marginTop: 60 }}>
                  <h2 className={r.h3} style={{ marginBottom: 24 }}>
                    AI, LLMs and agents: the difference
                  </h2>
                  <div className={r.cols3} style={{ gap: 28 }}>
                    <div className={r.ruleItem}>
                      <h3 style={{ fontSize: 21 }}>Machine learning</h3>
                      <p className={r.meta} style={{ lineHeight: 1.55 }}>
                        Models trained on data to classify, predict or rank patterns.
                      </p>
                    </div>
                    <div className={r.ruleItem}>
                      <h3 style={{ fontSize: 21 }}>Language models</h3>
                      <p className={r.meta} style={{ lineHeight: 1.55 }}>
                        Large models trained on text that interpret instructions and generate
                        structured answers.
                      </p>
                    </div>
                    <div className={r.ruleItem}>
                      <h3 style={{ fontSize: 21 }}>Agentic AI</h3>
                      <p className={r.meta} style={{ lineHeight: 1.55 }}>
                        Systems built on language models that call tools, read data, check their own
                        work and act toward a goal.
                      </p>
                    </div>
                  </div>
                </section>

                {/* Four Phases */}
                <section style={{ marginTop: 64 }}>
                  <h2 className={r.h2}>Four phases across ten weeks</h2>
                  <div className={r.ledger} style={{ marginTop: 28 }}>
                    {PHASES_TABLE.map((row) => (
                      <div
                        key={row.phase}
                        style={{
                          display: "grid",
                          gridTemplateColumns: "156px 132px minmax(0, 1fr)",
                          gap: "12px 32px",
                          alignItems: "baseline",
                          padding: "22px 0",
                          borderBottom: "1px solid #E8EDF3",
                        }}
                        className="course-phase-row"
                      >
                        <span className={r.ledgerTitle} style={{ fontSize: 23 }}>
                          {row.phase}
                        </span>
                        <span style={{ fontSize: 14.5, fontWeight: 500, color: "#1A2332" }}>
                          {row.weeks}
                        </span>
                        <span className={r.ledgerDesc}>{row.desc}</span>
                      </div>
                    ))}
                    <style>{`
                      @media (max-width: 680px) {
                        .course-phase-row {
                          grid-template-columns: 1fr !important;
                          gap: 4px !important;
                        }
                      }
                    `}</style>
                  </div>
                </section>

                {/* Three Tracks */}
                <section style={{ marginTop: 64 }}>
                  <h2 className={r.h2}>Three technical tracks</h2>
                  <p className={r.prose} style={{ marginTop: 14 }}>
                    Everyone shares Phases 1 and 2. Track-specific workshops start in Week 4.
                  </p>
                  <div className={r.cols3} style={{ marginTop: 32 }}>
                    {TRACKS_DETAIL.map((t) => (
                      <div key={t.track} className={r.ruleItem}>
                        <span style={{ fontSize: 13.5, fontWeight: 500, color: "#1A2332" }}>
                          {t.track} · {t.tools}
                        </span>
                        <h3 className={r.h3} style={{ fontSize: 25 }}>
                          {t.name}
                        </h3>
                        <p className={r.meta} style={{ lineHeight: 1.55 }}>
                          {t.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Who this is for */}
                <section style={{ marginTop: 64 }}>
                  <h2 className={r.h2}>Who this is for</h2>
                  <div className={r.cols2} style={{ marginTop: 28 }}>
                    <div className={r.ruleItem}>
                      <h3 className={r.h3} style={{ fontSize: 22, color: "#1A2332" }}>
                        Good fit if you
                      </h3>
                      <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 10 }}>
                        <li className={r.prose} style={{ fontSize: 15.5 }}>
                          Want to understand AI accurately rather than follow hype.
                        </li>
                        <li className={r.prose} style={{ fontSize: 15.5 }}>
                          Have a real problem worth testing with an agent.
                        </li>
                        <li className={r.prose} style={{ fontSize: 15.5 }}>
                          Can commit 4 to 6 hours per week across 10 weeks.
                        </li>
                      </ul>
                    </div>

                    <div className={r.ruleItem}>
                      <h3 className={r.h3} style={{ fontSize: 22 }}>
                        Challenging if you
                      </h3>
                      <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 10 }}>
                        <li className={r.prose} style={{ fontSize: 15.5 }}>
                          Prefer passive video lectures without weekly deliverables.
                        </li>
                        <li className={r.prose} style={{ fontSize: 15.5 }}>
                          Want abstract theory without building a prototype.
                        </li>
                        <li className={r.prose} style={{ fontSize: 15.5 }}>
                          Are not yet comfortable using a computer for sustained work.
                        </li>
                      </ul>
                    </div>
                  </div>
                </section>

                {/* Four Deliverables */}
                <section style={{ marginTop: 64 }}>
                  <h2 className={r.h2}>What you will finish with</h2>
                  <div className={r.cols2} style={{ marginTop: 28 }}>
                    {DELIVERABLES.map((d) => (
                      <div key={d.title} className={r.ruleItem}>
                        <h3 className={r.h3} style={{ fontSize: 22 }}>
                          {d.title}
                        </h3>
                        <p className={r.prose} style={{ fontSize: 15.5 }}>
                          {d.desc}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      marginTop: 32,
                      background: "#F7F9FC",
                      borderLeft: "2px solid #2EC4B6",
                      padding: "24px 28px",
                    }}
                  >
                    <p className={r.prose} style={{ fontSize: 15.5 }}>
                      <strong style={{ color: "#1A2332" }}>Launch pathways.</strong> Students who
                      complete the programme can access incubator referrals, an IP briefing,
                      open-source release on GitHub, publication support and recommendation letters.
                    </p>
                  </div>
                </section>

                {/* FAQ */}
                <section style={{ marginTop: 64 }}>
                  <h2 className={r.h2}>Questions</h2>
                  <div className={r.ledger} style={{ marginTop: 24 }}>
                    {FAQS.map(({ q, a }) => (
                      <details
                        key={q}
                        style={{
                          borderBottom: "1px solid #E8EDF3",
                          padding: "18px 0",
                        }}
                      >
                        <summary
                          style={{
                            cursor: "pointer",
                            listStyle: "none",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 16,
                            fontFamily: "var(--font-familjen), sans-serif",
                            fontSize: 21,
                            fontWeight: 500,
                            color: "#1A2332",
                          }}
                        >
                          <span>{q}</span>
                          <span style={{ color: "#1A9E92", fontSize: 22, flexShrink: 0 }}>+</span>
                        </summary>
                        <p className={r.prose} style={{ marginTop: 12, fontSize: 15.5 }}>
                          {a}
                        </p>
                      </details>
                    ))}
                  </div>
                </section>

                {/* Next lesson action */}
                <div style={{ marginTop: 48, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
                  <div className={r.meta}>
                    Further reading:{" "}
                    <a
                      href="https://huggingface.co/learn"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={r.altLink}
                    >
                      Hugging Face LLM Course
                    </a>{" "}
                    and{" "}
                    <a
                      href="https://docs.agno.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={r.altLink}
                    >
                      Agno docs
                    </a>
                    .
                  </div>

                  <button type="button" onClick={startLesson} className={r.cta}>
                    <span>Next: Lesson 1.1</span>
                    <span className={r.ctaArrow} aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                      </svg>
                    </span>
                  </button>
                </div>
              </div>

              <div className="course-landing-side">
                <CourseSidebar
                  isAuthenticated={isAuthenticated}
                  onLockedClick={() => setShowModal(true)}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      {showModal && <GateModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
