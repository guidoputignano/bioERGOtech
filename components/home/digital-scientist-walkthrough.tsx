"use client";

import { useState } from "react";
import { BookOpen, FlaskConical, FileText, UserCheck, ArrowRight, AlertTriangle } from "lucide-react";

type StageId = "read" | "test" | "explain" | "decide";

interface WalkthroughExample {
  id: string;
  domain: string;
  question: string;
  audience: string;
  read: {
    summary: string;
    sources: { ref: string; detail: string; status: "Kept" | "Excluded" }[];
  };
  test: {
    summary: string;
    metrics: { label: string; value: string; note: string }[];
    caveat: string;
  };
  explain: {
    summary: string;
    takeaways: string[];
    limits: string;
  };
  decide: {
    role: string;
    decision: string;
    whyHuman: string;
  };
}

const EXAMPLES: WalkthroughExample[] = [
  {
    id: "sport-load",
    domain: "Sport & Longevity",
    question: "Does weekly training load predict tendon overuse in adolescent athletes?",
    audience: "Sports physician and youth athletics coach",
    read: {
      summary:
        "The agent queries sports-medicine literature and club training logs, separating prospective youth cohorts from adult marathon studies.",
      sources: [
        {
          ref: "BJSM 2023 · Prospective youth cohort (n = 412)",
          detail: "Tracks acute-to-chronic workload ratio against patellar tendinopathy over two seasons.",
          status: "Kept",
        },
        {
          ref: "J Sports Sci 2024 · Longitudinal load audit (n = 268)",
          detail: "Includes sleep hours and growth-spurt height velocity alongside session RPE.",
          status: "Kept",
        },
        {
          ref: "Adult marathon survey (n = 1,100)",
          detail: "Self-reported retrospectively; age 25 to 55. Does not generalise to adolescents.",
          status: "Excluded",
        },
      ],
    },
    test: {
      summary:
        "Checks weekly workload spikes (> 1.4x four-week baseline) against reported tendon soreness across the synthetic training dataset.",
      metrics: [
        { label: "Spike weeks flagged", value: "18 / 120", note: "Weeks exceeding 1.4x rolling average" },
        { label: "Overuse correlation", value: "r = 0.41", note: "Moderate signal; wide individual spread" },
        { label: "Missing sleep logs", value: "27%", note: "Reduces confidence in recovery estimates" },
      ],
      caveat: "High variance during adolescent growth spurts; load alone misses rapid height change.",
    },
    explain: {
      summary:
        "Sudden week-to-week load jumps raise tendon irritation risk, especially when paired with poor sleep, but training volume alone cannot diagnose an injury.",
      takeaways: [
        "Flag load jumps above 30% week-on-week as a prompt for a short check-in, not an automatic benching.",
        "Collect morning stiffness and growth measurements alongside training minutes.",
      ],
      limits:
        "Observational data only. Cannot distinguish benign soreness from early structural tendinopathy.",
    },
    decide: {
      role: "Sports physician and coach",
      decision:
        "Adjust jump-training volume for two flagged athletes this week and schedule an in-person physiotherapy check.",
      whyHuman:
        "Only a clinician and coach who know the athlete's pain history, exam findings, and exam-week stress can decide whether to modify training.",
    },
  },
  {
    id: "cell-therapy",
    domain: "Oncology Literature",
    question: "Which phase-2 cell therapy protocols report durable remission with lower severe toxicity?",
    audience: "Translational oncology research group",
    read: {
      summary:
        "Reads published phase-2 trial reports and protocol appendices, standardising toxicity grading scales before comparing outcomes.",
      sources: [
        {
          ref: "Lancet Haematol 2025 · Phase-2 multicentre trial (n = 84)",
          detail: "Reports 12-month progression-free survival with ASTCT Grade 3+ CRS rates.",
          status: "Kept",
        },
        {
          ref: "Blood Adv 2024 · Dose-fractionation cohort (n = 61)",
          detail: "Split-dose infusion schedule with matched follow-up endpoints.",
          status: "Kept",
        },
        {
          ref: "Single-centre case series (n = 9)",
          detail: "No comparator arm and incomplete 6-month follow-up.",
          status: "Excluded",
        },
      ],
    },
    test: {
      summary:
        "Aligns follow-up windows to 12 months and checks whether lower Grade 3+ cytokine release syndrome (CRS) co-occurs with lower complete response.",
      metrics: [
        { label: "Comparable arms", value: "6 trials", note: "Aligned on ASTCT grading and 12m follow-up" },
        { label: "Grade 3+ CRS range", value: "4% to 19%", note: "Lower in fractionated dosing arms" },
        { label: "Median follow-up", value: "14.2 mo", note: "Too short for 3-year durability claims" },
      ],
      caveat: "Cross-trial comparison is confounded by differences in prior lines of therapy.",
    },
    explain: {
      summary:
        "Split-dose infusion protocols show lower severe CRS in published phase-2 cohorts without an obvious drop in early response, though head-to-head randomised data are absent.",
      takeaways: [
        "Every figure is traced back to its source table and DOI for manual verification.",
        "Cohort baseline disease burden differs across trials and must be checked before protocol design.",
      ],
      limits:
        "Literature synthesis for research planning only. Not a clinical recommendation and not a medical device.",
    },
    decide: {
      role: "Principal investigator and ethics board",
      decision:
        "Select two fractionated-dosing references for full-text journal club review before drafting a preclinical hypothesis.",
      whyHuman:
        "Scientific accountability, protocol design, and patient safety remain entirely with qualified researchers and clinicians.",
    },
  },
  {
    id: "taranto-soil",
    domain: "Environment & Health",
    question: "Can phytoremediation crops reduce heavy-metal bioavailability in Taranto soil plots?",
    audience: "Environmental biologist and municipal agronomist",
    read: {
      summary:
        "Gathers Mediterranean field trials on industrial hemp and Brassica species alongside Apulian regional soil-monitoring reports.",
      sources: [
        {
          ref: "ARPA Puglia Monitoring Report · Soil metal baselines",
          detail: "Baseline lead, zinc, and cadmium concentrations across peri-urban parcels.",
          status: "Kept",
        },
        {
          ref: "Sci Total Environ 2024 · Hemp field trial (3 seasons)",
          detail: "Measures root-to-shoot translocation factors under semi-arid Mediterranean rainfall.",
          status: "Kept",
        },
        {
          ref: "Hydroponic greenhouse study (14 days)",
          detail: "Artificial nutrient solution; overstates uptake compared to field clay soils.",
          status: "Excluded",
        },
      ],
    },
    test: {
      summary:
        "Estimates multi-season metal extraction rates against local soil pH and irrigation constraints from regional climate records.",
      metrics: [
        { label: "Field trials matched", value: "11 plots", note: "Mediterranean calcareous soils (pH 7.4 to 8.1)" },
        { label: "Estimated timeline", value: "5 to 9 yrs", note: "To lower bioavailable topsoil fraction meaningfully" },
        { label: "Biomass disposal step", value: "Required", note: "Harvested stalks cannot enter food or feed chains" },
      ],
      caveat: "High soil pH reduces metal mobility; lab uptake numbers rarely hold in field clay.",
    },
    explain: {
      summary:
        "Phytoremediation can gradually reduce bioavailable metals over multi-year cycles, provided local soil pH and safe non-food biomass disposal are planned from day one.",
      takeaways: [
        "Field validation on actual local soil cores is required before projecting cleanup timelines.",
        "Downstream industrial uses for harvested fibres must pass trace-metal safety thresholds.",
      ],
      limits:
        "Model projection only. Cannot substitute for accredited laboratory soil assays.",
    },
    decide: {
      role: "Agronomist and environmental authority",
      decision:
        "Commission accredited soil-core assays on two test parcels before designing a controlled pilot plot.",
      whyHuman:
        "Land-use safety, environmental compliance, and community oversight require accredited specialists and public accountability.",
    },
  },
];

const STAGES: { id: StageId; num: string; label: string; icon: typeof BookOpen }[] = [
  { id: "read", num: "01", label: "Read sources", icon: BookOpen },
  { id: "test", num: "02", label: "Test and check", icon: FlaskConical },
  { id: "explain", num: "03", label: "Explain plainly", icon: FileText },
  { id: "decide", num: "04", label: "Human decision", icon: UserCheck },
];

export function DigitalScientistWalkthrough() {
  const [exampleId, setExampleId] = useState<string>(EXAMPLES[0].id);
  const [stage, setStage] = useState<StageId>("read");

  const current = EXAMPLES.find((e) => e.id === exampleId) ?? EXAMPLES[0];
  const stageIndex = STAGES.findIndex((s) => s.id === stage);
  const nextStage = STAGES[(stageIndex + 1) % STAGES.length];

  return (
    <div className="bg-white border border-[#DDD6C8] rounded-[6px] overflow-hidden">
      {/* Figure header bar */}
      <div className="px-6 py-4 bg-[#FAF7F0] border-b border-[#DDD6C8] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] font-medium">
            Fig. 02 · Interactive Walkthrough
          </span>
          <span className="text-[#C6BEB0]" aria-hidden="true">|</span>
          <span className="font-mono text-[0.72rem] uppercase tracking-[0.06em] text-[#6E6B62]">
            Prepared examples · No live AI calls
          </span>
        </div>
        <span className="font-mono text-[0.72rem] text-[#00665F]">
          Step {stageIndex + 1} of 4
        </span>
      </div>

      {/* Question selector */}
      <div className="px-6 pt-5 pb-4 border-b border-[#E6E0D3]">
        <p className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-[#6E6B62] mb-2.5">
          Select a life-sciences question
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5" role="tablist" aria-label="Research questions">
          {EXAMPLES.map((ex) => {
            const active = ex.id === current.id;
            return (
              <button
                key={ex.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setExampleId(ex.id);
                  setStage("read");
                }}
                className={`text-left p-3.5 rounded-[4px] border transition-colors ${
                  active
                    ? "bg-[#E3F1EF]/65 border-[#00665F] text-[#171714]"
                    : "bg-[#FAF7F0]/60 border-[#DDD6C8] text-[#525049] hover:border-[#00665F]/60 hover:text-[#171714]"
                }`}
              >
                <span
                  className={`block font-mono text-[0.68rem] uppercase tracking-[0.07em] mb-1 ${
                    active ? "text-[#00665F] font-semibold" : "text-[#6E6B62]"
                  }`}
                >
                  {ex.domain}
                </span>
                <span className="block text-[0.84rem] font-medium leading-snug">
                  {ex.question}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage stepper */}
      <div
        className="grid grid-cols-2 sm:grid-cols-4 border-b border-[#DDD6C8] bg-[#FAF7F0]/50"
        role="tablist"
        aria-label="Digital scientist workflow stages"
      >
        {STAGES.map((st, idx) => {
          const Icon = st.icon;
          const active = st.id === stage;
          const isHuman = st.id === "decide";
          return (
            <button
              key={st.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setStage(st.id)}
              className={`flex items-center gap-2.5 px-4 py-3.5 text-left transition-colors border-b-2 ${
                idx > 0 ? "sm:border-l sm:border-l-[#E6E0D3]" : ""
              } ${
                active
                  ? isHuman
                    ? "border-b-[#A33A20] bg-[#F9EAE5]/60 text-[#171714]"
                    : "border-b-[#00665F] bg-white text-[#171714]"
                  : "border-b-transparent text-[#525049] hover:bg-white/60 hover:text-[#171714]"
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active
                    ? isHuman
                      ? "text-[#A33A20]"
                      : "text-[#00665F]"
                    : "text-[#6E6B62]"
                }`}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <span className="block font-mono text-[0.65rem] uppercase tracking-[0.07em] text-[#6E6B62]">
                  {st.num}
                </span>
                <span className="block text-[0.82rem] font-semibold truncate">
                  {st.label}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active stage body */}
      <div className="p-6 sm:p-7" role="tabpanel">
        <div className="mb-5 pb-4 border-b border-[#E6E0D3] flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-serif text-[1.3rem] font-medium text-[#171714] m-0 leading-snug">
            {current.question}
          </h3>
          <span className="font-mono text-[0.7rem] text-[#6E6B62]">
            Prepared for: {current.audience}
          </span>
        </div>

        {stage === "read" && (
          <div className="space-y-4">
            <p className="text-[0.94rem] text-[#525049] leading-relaxed m-0">
              {current.read.summary}
            </p>
            <div className="divide-y divide-[#E6E0D3] border border-[#DDD6C8] rounded-[4px]">
              {current.read.sources.map((src) => (
                <div
                  key={src.ref}
                  className="p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2 bg-[#FAF7F0]/40"
                >
                  <div>
                    <div className="font-mono text-[0.76rem] font-medium text-[#171714]">
                      {src.ref}
                    </div>
                    <p className="text-[0.85rem] text-[#525049] mt-1 mb-0">
                      {src.detail}
                    </p>
                  </div>
                  <span
                    className={`self-start shrink-0 font-mono text-[0.68rem] uppercase tracking-[0.06em] px-2 py-0.5 rounded-[3px] ${
                      src.status === "Kept"
                        ? "bg-[#E3F1EF] text-[#004E48]"
                        : "bg-[#F9EAE5] text-[#A33A20]"
                    }`}
                  >
                    {src.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {stage === "test" && (
          <div className="space-y-4">
            <p className="text-[0.94rem] text-[#525049] leading-relaxed m-0">
              {current.test.summary}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {current.test.metrics.map((m) => (
                <div
                  key={m.label}
                  className="p-4 bg-[#FAF7F0] border border-[#DDD6C8] rounded-[4px]"
                >
                  <div className="font-mono text-[0.68rem] uppercase tracking-[0.06em] text-[#6E6B62]">
                    {m.label}
                  </div>
                  <div className="font-mono text-[1.35rem] font-medium text-[#00665F] my-1.5">
                    {m.value}
                  </div>
                  <div className="text-[0.8rem] text-[#525049] leading-snug">
                    {m.note}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex items-start gap-2.5 p-3.5 bg-[#F9EAE5]/60 border-l-2 border-[#A33A20] rounded-r-[4px]">
              <AlertTriangle className="w-4 h-4 text-[#A33A20] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-[0.85rem] text-[#171714] m-0">
                <strong className="font-semibold">Uncertainty flag:</strong> {current.test.caveat}
              </p>
            </div>
          </div>
        )}

        {stage === "explain" && (
          <div className="space-y-4">
            <p className="font-serif text-[1.1rem] text-[#171714] leading-relaxed m-0">
              {current.explain.summary}
            </p>
            <ul className="space-y-2 m-0 pl-0 list-none">
              {current.explain.takeaways.map((t) => (
                <li
                  key={t}
                  className="flex items-start gap-2.5 text-[0.9rem] text-[#525049] leading-relaxed"
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[#00665F] mt-2 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <div className="p-3.5 bg-[#FAF7F0] border border-[#DDD6C8] rounded-[4px]">
              <span className="font-mono text-[0.68rem] uppercase tracking-[0.07em] text-[#A33A20] block mb-1">
                Stated limits
              </span>
              <p className="text-[0.85rem] text-[#525049] m-0 leading-relaxed">
                {current.explain.limits}
              </p>
            </div>
          </div>
        )}

        {stage === "decide" && (
          <div className="space-y-4">
            <div className="p-5 bg-[#F9EAE5]/55 border border-[#A33A20]/30 border-l-[3px] border-l-[#A33A20] rounded-r-[4px]">
              <span className="font-mono text-[0.7rem] uppercase tracking-[0.08em] text-[#A33A20] block mb-1.5">
                Decision owner · {current.decide.role}
              </span>
              <p className="font-serif text-[1.15rem] text-[#171714] leading-snug mb-3">
                {current.decide.decision}
              </p>
              <p className="text-[0.88rem] text-[#525049] leading-relaxed m-0">
                {current.decide.whyHuman}
              </p>
            </div>
          </div>
        )}

        {/* Footer step control */}
        <div className="mt-6 pt-4 border-t border-[#E6E0D3] flex items-center justify-between gap-4">
          <span className="font-mono text-[0.72rem] text-[#6E6B62]">
            {stage === "decide"
              ? "The agent assists; the person decides."
              : "Click any stage above or step forward."}
          </span>
          <button
            type="button"
            onClick={() => setStage(nextStage.id)}
            className="inline-flex items-center gap-1.5 text-[0.84rem] font-semibold text-[#00665F] hover:text-[#004E48] transition-colors bg-transparent border-0 p-0"
          >
            <span>
              {stage === "decide"
                ? "Restart at 01 Read sources"
                : `Next: ${nextStage.num} ${nextStage.label}`}
            </span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
