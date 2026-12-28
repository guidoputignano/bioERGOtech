"use client";

import { useState } from "react";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import CourseSidebar from "../CourseSidebar";
import GateModal from "../GateModal";
import { AlertTriangle, ArrowRight, Check, ChevronDown } from "lucide-react";

function Block({ children }: { children: React.ReactNode }) {
  return (
    <section className="bg-white border border-[#DDD6C8] rounded-[6px] p-7 sm:p-9 mb-6">
      {children}
    </section>
  );
}

function BlockTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="font-serif text-[1.55rem] font-medium text-[#171714] pb-3.5 mb-5 border-b border-[#E6E0D3]">
      {children}
    </h2>
  );
}

function DefBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-l-[3px] border-l-[#00665F] px-4 py-3.5 bg-[#FAF7F0] rounded-r-[4px] mb-3">
      <div className="text-[0.92rem] font-semibold text-[#171714] mb-1">{title}</div>
      <div className="text-[0.9rem] text-[#525049] leading-relaxed">{children}</div>
    </div>
  );
}

function Callout({
  variant,
  label,
  children,
}: {
  variant: "info" | "tip" | "success";
  label: string;
  children: React.ReactNode;
}) {
  const palette =
    variant === "info"
      ? "bg-[#FAF7F0] border-[#DDD6C8] border-l-[#1F5673] text-[#383630]"
      : "bg-[#E3F1EF]/65 border-[#00665F]/25 border-l-[#00665F] text-[#171714]";

  return (
    <div
      className={`border border-l-[3px] rounded-r-[4px] px-5 py-4 my-5 text-[0.9rem] leading-relaxed ${palette}`}
    >
      <div className="font-mono text-[0.7rem] font-medium uppercase tracking-[0.08em] text-[#00665F] mb-1.5">
        {label}
      </div>
      {children}
    </div>
  );
}

export default function CourseIntroClient({
  isAuthenticated,
  area,
}: {
  isAuthenticated: boolean;
  area?: React.ReactNode;
}) {
  const [showModal, setShowModal] = useState(false);

  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <Navbar />

      <main>
        {/* Obsidian Editorial Course Hero */}
        <header className="pt-32 pb-0 bg-[#171714] text-[#F3EEE3] border-b border-[#2D2C27]">
          <div className="max-w-[1160px] mx-auto px-6">
            <div className="max-w-3xl pb-12">
              <p className="font-mono text-[0.72rem] uppercase tracking-[0.09em] text-[#2EC4B6] mb-4">
                Free Online Curriculum · Open Enrolment
              </p>
              <h1 className="font-serif text-[2.4rem] sm:text-[3.5rem] font-medium leading-[1.08] tracking-tight text-[#F3EEE3] mb-5">
                Agentic AI High School Innovation Program
              </h1>
              <p className="text-[1.05rem] text-[#C8C3B8] leading-relaxed max-w-2xl m-0">
                Go from understanding what AI agents are to building and demonstrating a
                working prototype. No prior coding experience is required.
              </p>
            </div>

            {/* Key Course Ledger */}
            <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-[#2D2C27]">
              {[
                { num: "10", label: "Weeks" },
                { num: "21+", label: "Structured lessons" },
                { num: "3", label: "Technical tracks" },
                { num: "100%", label: "Free of charge" },
              ].map(({ num, label }, i) => (
                <div
                  key={label}
                  className={`py-6 ${i > 0 ? "sm:border-l sm:border-[#2D2C27] sm:pl-6" : ""}`}
                >
                  <div className="font-mono text-[1.85rem] font-medium text-[#2EC4B6] leading-none">
                    {num}
                  </div>
                  <div className="font-mono text-[0.7rem] uppercase tracking-[0.06em] text-[#A8A399] mt-2">
                    {label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </header>

        {/* Body + Sidebar */}
        <div className="max-w-[1160px] mx-auto px-6 py-14 flex flex-col lg:flex-row gap-10 items-start">
          {/* Main Curriculum Content */}
          <div className="flex-1 min-w-0 w-full">
            {area}

            {/* Introduction */}
            <Block>
              <BlockTitle>Introduction</BlockTitle>
              <p className="text-[0.96rem] text-[#525049] leading-relaxed mb-4">
                This course teaches you how to build agentic AI systems: autonomous
                pipelines that perceive information, plan actions, use tools, keep
                context, and verify their results. You will work with practical tools
                and frameworks including Make, n8n, OpenClaw, Hermes Agent, and Agno.
              </p>
              <p className="text-[0.96rem] text-[#525049] leading-relaxed mb-4">
                The program is built around a single conviction: high-school students
                can design useful AI agents around real problems in domains they care
                about. You do not need a university degree or years of programming
                experience. You need curiosity, a concrete problem worth solving, and
                the discipline to verify what your agent actually does.
              </p>
              <p className="text-[0.96rem] text-[#525049] leading-relaxed m-0">
                This course is completely free, without advertisements, and open to any
                student accepted into the program.
              </p>
            </Block>

            {/* Understanding Agentic AI */}
            <Block>
              <BlockTitle>Understanding Agentic AI</BlockTitle>
              <p className="text-[0.96rem] text-[#525049] leading-relaxed mb-5">
                While the first week introduces the foundations of artificial
                intelligence and large language models, the core focus of the program is
                agentic AI, a distinct architecture that turns models into multi-step
                working software.
              </p>
              <h3 className="font-serif text-[1.15rem] font-medium text-[#171714] mb-3">
                What is the difference?
              </h3>
              <DefBlock title="AI and Machine Learning">
                The broader fields focused on enabling computers to learn from data,
                recognise patterns, and make predictions. Traditional ML includes
                classification, regression, and recommendation.
              </DefBlock>
              <DefBlock title="Large Language Models (LLMs)">
                Models trained on large text corpora that can interpret and generate
                language across many tasks. Claude, GPT-4o, Llama, and Gemini are
                examples.
              </DefBlock>
              <DefBlock title="Agentic AI">
                Systems built around LLMs that perceive inputs, plan multi-step actions,
                call external tools (APIs, databases, browsers), retain memory across a
                session, and check their outputs before finishing a task. An agent does
                not only answer a question: it executes a defined workflow.
              </DefBlock>
            </Block>

            {/* Course Phases */}
            <Block>
              <BlockTitle>What to Expect</BlockTitle>
              <p className="text-[0.96rem] text-[#525049] leading-relaxed mb-5">
                The program runs across four phases over ten weeks:
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-[0.9rem]">
                  <thead>
                    <tr className="bg-[#171714] text-[#F3EEE3]">
                      {["Phase", "Weeks", "Focus", "What You Cover"].map((h) => (
                        <th
                          key={h}
                          className="px-4 py-3 text-left font-mono text-[0.7rem] uppercase tracking-[0.07em] font-medium"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      {
                        phase: "Phase 1",
                        weeks: "1 to 2",
                        focus: "Foundation",
                        desc: "What AI agents are, how LLMs work, annotated agent demos, AI ethics, the economics of AI, and a guest talk from an agent builder.",
                      },
                      {
                        phase: "Phase 2",
                        weeks: "3 to 4",
                        focus: "Exploration",
                        desc: "The Example Gallery with 12 worked agent examples, technical track selection, first hands-on tool sessions, and Project Idea Brief submission.",
                      },
                      {
                        phase: "Phase 3",
                        weeks: "5 to 8",
                        focus: "Build",
                        desc: "Architecture design, environment setup, prototype implementation, documentation, ethics review, mid-build mentor feedback, and edge-case testing.",
                      },
                      {
                        phase: "Phase 4",
                        weeks: "9 to 10",
                        focus: "Showcase",
                        desc: "Final submission, launch pathways, and your verified program certificate.",
                      },
                    ].map((row, i) => (
                      <tr
                        key={row.phase}
                        className={`border-b border-[#E6E0D3] ${
                          i % 2 === 1 ? "bg-[#FAF7F0]" : "bg-white"
                        }`}
                      >
                        <td className="px-4 py-3.5 align-top whitespace-nowrap">
                          <span className="inline-block font-mono text-[0.7rem] uppercase bg-[#00665F] text-white px-2 py-0.5 rounded-[3px]">
                            {row.phase}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 align-top whitespace-nowrap font-mono text-[0.8rem] text-[#525049]">
                          {row.weeks}
                        </td>
                        <td className="px-4 py-3.5 align-top whitespace-nowrap font-semibold text-[#171714]">
                          {row.focus}
                        </td>
                        <td className="px-4 py-3.5 align-top text-[#525049] leading-relaxed">
                          {row.desc}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Block>

            {/* Technical Tracks */}
            <Block>
              <BlockTitle>Three Technical Tracks</BlockTitle>
              <p className="text-[0.96rem] text-[#525049] leading-relaxed mb-5">
                All students cover the same conceptual foundation in Phases 1 and 2.
                Track-specific workshops start in Week 4. Choose the track that matches
                your current background.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  {
                    tag: "Track A",
                    name: "No-Code",
                    tools: "Make · n8n",
                    desc: "For students with no prior coding background.",
                    color: "#00665F",
                  },
                  {
                    tag: "Track B",
                    name: "Low-Code",
                    tools: "OpenClaw · Hermes · VSCode",
                    desc: "For students comfortable with basic setup and configuration.",
                    color: "#1F5673",
                  },
                  {
                    tag: "Track C",
                    name: "Full-Code",
                    tools: "Agno · Python · VSCode",
                    desc: "For students confident with Python or ready to learn it.",
                    color: "#6A4C93",
                  },
                ].map((t) => (
                  <div
                    key={t.tag}
                    className="border border-[#DDD6C8] border-t-[3px] rounded-[6px] p-5 bg-[#FAF7F0]"
                    style={{ borderTopColor: t.color }}
                  >
                    <div
                      className="font-mono text-[0.68rem] uppercase tracking-[0.08em] font-medium mb-1.5"
                      style={{ color: t.color }}
                    >
                      {t.tag}
                    </div>
                    <div className="font-serif text-[1.25rem] font-medium text-[#171714] mb-1">
                      {t.name}
                    </div>
                    <div
                      className="font-mono text-[0.76rem] font-medium mb-2"
                      style={{ color: t.color }}
                    >
                      {t.tools}
                    </div>
                    <div className="text-[0.86rem] text-[#525049] leading-relaxed">
                      {t.desc}
                    </div>
                  </div>
                ))}
              </div>
            </Block>

            {/* Who Is This For */}
            <Block>
              <BlockTitle>Who Is This Course For?</BlockTitle>
              <p className="text-[0.96rem] text-[#525049] leading-relaxed mb-6">
                This course is built around the principle that domain knowledge in
                healthcare, research, education, or another real-world field is at least
                as valuable as technical skill when designing agents that solve genuine
                problems.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-5 bg-[#FAF7F0] border border-[#DDD6C8] rounded-[6px]">
                  <div className="font-mono text-[0.72rem] uppercase tracking-[0.07em] text-[#00665F] font-semibold mb-3">
                    Good fit if you:
                  </div>
                  <ul className="space-y-2.5 list-none p-0 m-0">
                    {[
                      "Are curious about AI and want to understand it accurately rather than follow hype.",
                      "Have a real problem that might benefit from structured automation or assistance.",
                      "Can commit 4 to 6 hours per week across 10 weeks.",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[0.88rem] text-[#383630]">
                        <Check className="w-4 h-4 text-[#00665F] shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-5 bg-[#F9EAE5]/45 border border-[#A33A20]/25 rounded-[6px]">
                  <div className="font-mono text-[0.72rem] uppercase tracking-[0.07em] text-[#A33A20] font-semibold mb-3">
                    Challenging if you:
                  </div>
                  <ul className="space-y-2.5 list-none p-0 m-0">
                    {[
                      "Want a passive lecture series: every lesson includes a deliverable.",
                      "Want AI theory without building anything: this course is project-first.",
                      "Are not yet comfortable using a computer for sustained independent work.",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-[0.88rem] text-[#383630]">
                        <AlertTriangle
                          className="w-4 h-4 text-[#A33A20] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Block>

            {/* What You Will Build */}
            <Block>
              <BlockTitle>What You Will Build</BlockTitle>
              <p className="text-[0.96rem] text-[#525049] leading-relaxed mb-5">
                Every student completes four concrete deliverables that form a verifiable
                portfolio project:
              </p>
              <div className="divide-y divide-[#E6E0D3] border-t border-b border-[#E6E0D3] mb-6">
                {[
                  {
                    num: "01",
                    title: "Working Agent Prototype",
                    desc: "Designed, built, and tested on your chosen track for a named group of users. Scoped-down prototypes are welcome: what matters is that it runs reliably.",
                  },
                  {
                    num: "02",
                    title: "Demo Recording",
                    desc: "A 2 to 5 minute screen recording showing the agent running on real inputs, with narration explaining what it does and stating its limitations honestly.",
                  },
                  {
                    num: "03",
                    title: "Project README",
                    desc: "Written documentation covering the problem, architecture, data sources, known limitations, and edge-case test results (minimum 400 words).",
                  },
                  {
                    num: "04",
                    title: "Ethics Review",
                    desc: "Four dimensions (privacy, bias, transparency, and accountability), each naming a concrete concern and the design decision you made to address it.",
                  },
                ].map((d) => (
                  <div key={d.num} className="flex gap-4 items-start py-4">
                    <span className="font-mono text-[0.76rem] font-medium text-[#00665F] bg-[#E3F1EF] px-2.5 py-1 rounded-[3px] shrink-0">
                      {d.num}
                    </span>
                    <div>
                      <div className="text-[0.95rem] font-semibold text-[#171714] mb-1">
                        {d.title}
                      </div>
                      <div className="text-[0.88rem] text-[#525049] leading-relaxed">
                        {d.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <Callout variant="success" label="Launch Pathways">
                Completing the program opens access to incubator referrals, an IP
                briefing, open-source release support on GitHub, publication guidance,
                and letters of recommendation. Strongest projects are selected during
                the course closing session.
              </Callout>
            </Block>

            {/* FAQ */}
            <Block>
              <BlockTitle>Frequently Asked Questions</BlockTitle>
              <div className="divide-y divide-[#E6E0D3] border-t border-b border-[#E6E0D3]">
                {[
                  {
                    q: "Does completing this course lead to a certificate?",
                    a: "Yes. Students who complete all four deliverables receive a digital certificate from Fondazione bioERGOtech ETS with a unique verification link on /verify that can be shared on LinkedIn or university applications.",
                  },
                  {
                    q: "Do I need to know how to code?",
                    a: "No. Track A (Make and n8n) requires no coding. Track B requires basic comfort installing software. Track C is designed for students who know Python or want to learn it during the program.",
                  },
                  {
                    q: "Can I work alone, or do I need a team?",
                    a: "Solo projects are permitted with mentor approval. Teams benefit from shared domain knowledge and distributed skills, and most students find 2 to 3 people works well.",
                  },
                  {
                    q: "What happens if I fall behind?",
                    a: "The program includes two structured mentor check-ins: in Week 7 and before final submission. Reach out early if you get stuck. The most common setback is over-scoping, and your mentor can help trim the project to a focused build.",
                  },
                  {
                    q: "Are my project and code my own intellectual property?",
                    a: "Yes. Everything you build belongs to you. Fondazione bioERGOtech ETS does not claim ownership over student projects, and the Launch Pathway includes an IP briefing explaining your options.",
                  },
                  {
                    q: "Where can I ask questions?",
                    a: "Each lesson page includes a questions and submission section. For broader questions, use the cohort discussion channel or your technical track channel.",
                  },
                ].map(({ q, a }) => (
                  <details key={q} className="group py-4">
                    <summary className="flex items-center justify-between gap-4 cursor-pointer list-none text-[0.94rem] font-semibold text-[#171714] [&::-webkit-details-marker]:hidden">
                      <span>{q}</span>
                      <ChevronDown
                        className="w-4 h-4 text-[#00665F] shrink-0 transition-transform group-open:rotate-180"
                        aria-hidden="true"
                      />
                    </summary>
                    <div className="pt-3 text-[0.9rem] text-[#525049] leading-relaxed">
                      {a}
                    </div>
                  </details>
                ))}
              </div>
            </Block>

            <Callout variant="info" label="After This Course">
              We recommend the{" "}
              <a
                href="https://huggingface.co/learn"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#00665F] font-semibold underline underline-offset-2"
              >
                Hugging Face LLM Course
              </a>{" "}
              (free) for deeper technical grounding in transformers and fine-tuning, and
              the{" "}
              <a
                href="https://docs.agno.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#00665F] font-semibold underline underline-offset-2"
              >
                Agno documentation
              </a>{" "}
              for Track C students who want to continue building in Python.
            </Callout>

            {/* Next lesson CTA */}
            <div className="flex justify-end mt-6">
              <button
                type="button"
                onClick={() =>
                  isAuthenticated
                    ? (window.location.href = "/courses/agentic-ai/lesson/lesson-1-1")
                    : setShowModal(true)
                }
                className="inline-flex items-center gap-2 bg-[#00665F] hover:bg-[#004E48] text-white border-0 rounded-[4px] px-6 py-3.5 text-[0.94rem] font-semibold transition-colors"
              >
                <span>Next: Lesson 1.1, What Is AI?</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Sidebar */}
          <CourseSidebar
            isAuthenticated={isAuthenticated}
            onLockedClick={() => setShowModal(true)}
          />
        </div>
      </main>

      <SiteFooter />

      {showModal && <GateModal onClose={() => setShowModal(false)} />}
    </div>
  );
}
