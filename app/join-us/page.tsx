"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { Check, Loader2, X } from "lucide-react";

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
    desc: "Join the ecosystem, connect with peers, and participate in educational and scientific activities.",
  },
  {
    value: "project_partner",
    label: "Project Partner",
    desc: "Collaborate on a defined scientific, educational, or operational initiative with clear scope.",
  },
  {
    value: "strategic_partner",
    label: "Strategic Partner",
    desc: "Build a long-term collaboration across multiple programmes with sustained institutional contribution.",
  },
];

const SCIENTIFIC_PILLARS = [
  {
    value: "scientific_innovation",
    label: "Scientific Research and Innovation",
    desc: "Research projects, scientific exploration, and collaborative studies.",
  },
  {
    value: "education_dissemination",
    label: "Training and Scientific Dissemination",
    desc: "Student education, mentoring, public talks, and knowledge sharing.",
  },
  {
    value: "technology_transfer",
    label: "Technology Development and Transfer",
    desc: "Turning research findings into practical tools and applied projects.",
  },
  {
    value: "biotech_collaboration",
    label: "Biotech Collaboration and Research Networks",
    desc: "Cross-organisation and interdisciplinary life-sciences collaboration.",
  },
  {
    value: "sustainability_social_impact",
    label: "Sustainability and Social Responsibility",
    desc: "Responsible innovation and long-term societal value.",
  },
  {
    value: "clinical_validation",
    label: "Clinical Trials and Therapeutic Validation",
    desc: "Clinical relevance, validation, and evidence review.",
  },
  {
    value: "support_services",
    label: "Support Services",
    desc: "Operational, technical, or enabling support for the ecosystem.",
  },
  {
    value: "other",
    label: "Other",
    desc: "Any other area not captured above.",
  },
];

const STEPS = [
  { num: 0 as Step, label: "Partnership" },
  { num: 1 as Step, label: "Your Details" },
  { num: 2 as Step, label: "Organisation" },
  { num: 3 as Step, label: "Interests" },
  { num: 4 as Step, label: "Review" },
];

function StepIndicator({ current }: { current: Step }) {
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {STEPS.map((s, i) => {
        const done = current > s.num;
        const active = current === s.num;
        return (
          <div key={s.num} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div
                className="w-8 h-8 rounded-[4px] flex items-center justify-center font-mono text-xs font-medium transition-colors"
                style={{
                  background: done || active ? "#00665F" : "#FAF7F0",
                  border: `1px solid ${done || active ? "#00665F" : "#DDD6C8"}`,
                  color: done || active ? "#FFFFFF" : "#6E6B62",
                }}
              >
                {done ? <Check className="w-4 h-4" aria-hidden="true" /> : `0${s.num + 1}`}
              </div>
              <span
                className="font-mono text-[0.68rem] uppercase tracking-[0.05em] hidden sm:block"
                style={{ color: active ? "#00665F" : "#6E6B62" }}
              >
                {s.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className="w-12 sm:w-16 h-px mx-1.5 mb-5 transition-colors"
                style={{ background: done ? "#00665F" : "#DDD6C8" }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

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
    <div className="flex flex-col gap-1.5">
      <label className="text-[0.84rem] font-semibold text-[#171714]">
        {label}
        {required && <span className="text-[#A33A20]"> *</span>}
      </label>
      {children}
      {hint && <p className="text-[0.78rem] text-[#6E6B62] m-0">{hint}</p>}
    </div>
  );
}

const inputClass =
  "w-full px-3.5 py-2.5 rounded-[4px] border border-[#C6BEB0] text-[0.9rem] text-[#171714] bg-[#FAF7F0]/50 outline-none transition-colors focus:border-[#00665F] focus:bg-white focus:ring-2 focus:ring-[#00665F]/15 placeholder:text-[#8C8980]";

function Step0({
  data,
  onChange,
}: {
  data: FormData;
  onChange: (k: keyof FormData, v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-serif text-[1.6rem] font-medium text-[#171714] mb-1">
          Choose your partnership path
        </h2>
        <p className="text-[0.9rem] text-[#525049] m-0">
          Tell us how you would like to engage with Fondazione bioERGOtech ETS.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PARTNERSHIP_TYPES.map((type) => {
          const selected = data.partnership_type === type.value;
          return (
            <button
              key={type.value}
              type="button"
              onClick={() => onChange("partnership_type", type.value)}
              className="text-left rounded-[6px] border p-5 transition-colors"
              style={{
                borderColor: selected ? "#00665F" : "#DDD6C8",
                background: selected ? "#E3F1EF" : "#FFFFFF",
              }}
            >
              <div className="font-serif text-[1.15rem] font-medium text-[#171714] mb-2">
                {type.label}
              </div>
              <div className="text-[0.86rem] text-[#525049] leading-relaxed">{type.desc}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Step1({
  data,
  onChange,
}: {
  data: FormData;
  onChange: (k: keyof FormData, v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-serif text-[1.6rem] font-medium text-[#171714] mb-1">
          Tell us about yourself
        </h2>
        <p className="text-[0.9rem] text-[#525049] m-0">
          Who will be the primary contact for this application?
        </p>
      </div>
      <Field label="Full Name" required>
        <input
          className={inputClass}
          placeholder="e.g. Maria Rossi"
          value={data.full_name}
          onChange={(e) => onChange("full_name", e.target.value)}
        />
      </Field>
      <Field label="Your Role / Title" required>
        <input
          className={inputClass}
          placeholder="e.g. Chief Scientific Officer"
          value={data.contact_role}
          onChange={(e) => onChange("contact_role", e.target.value)}
        />
      </Field>
      <Field label="Email Address" required>
        <input
          type="email"
          className={inputClass}
          placeholder="e.g. maria@example.com"
          value={data.email}
          onChange={(e) => onChange("email", e.target.value)}
        />
      </Field>
      <Field
        label="Referral Code"
        hint="If a bioERGOtech member referred you, enter their referral code here (optional)."
      >
        <input
          className={inputClass}
          placeholder="e.g. AB12CD34"
          value={data.referred_by}
          onChange={(e) => onChange("referred_by", e.target.value.toUpperCase())}
          maxLength={8}
        />
      </Field>
      {data.partnership_type === "strategic_partner" && (
        <>
          <Field label="Mobile Phone" hint="Optional for strategic partnerships.">
            <input
              className={inputClass}
              placeholder="e.g. +39 320 123 4567"
              value={data.mobile_phone}
              onChange={(e) => onChange("mobile_phone", e.target.value)}
            />
          </Field>
          <Field label="Additional Contact Email" hint="Optional for strategic partnerships.">
            <input
              type="email"
              className={inputClass}
              placeholder="Optional second contact email"
              value={data.strategic_email}
              onChange={(e) => onChange("strategic_email", e.target.value)}
            />
          </Field>
          <Field label="Codice Fiscale / P.IVA" hint="Optional for strategic partnerships.">
            <input
              className={inputClass}
              placeholder="Optional tax identifier"
              value={data.tax_id}
              onChange={(e) => onChange("tax_id", e.target.value)}
            />
          </Field>
        </>
      )}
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

  const typeLabels: Record<string, string> = {
    startup: "Startup",
    sme: "SME",
    hospital: "Hospital",
    university: "University",
    investor: "Investor",
    international_partner: "Int. Partner",
    other: "Other",
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-serif text-[1.6rem] font-medium text-[#171714] mb-1">
          Your Organisation
        </h2>
        <p className="text-[0.9rem] text-[#525049] m-0">
          Search for your organisation or add a new one.
        </p>
      </div>
      <Field label="Organisation Name" required>
        <div className="relative" ref={dropdownRef}>
          <div className="relative">
            <input
              className={inputClass}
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
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <Loader2 className="animate-spin w-4 h-4 text-[#6E6B62]" aria-hidden="true" />
              </div>
            )}
            {data.organisation_id && (
              <button
                onClick={() => {
                  setQuery("");
                  setIsNewOrg(true);
                  onSelectOrg(null);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E6B62] hover:text-[#171714]"
                type="button"
                aria-label="Clear selected organisation"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
          {data.organisation_id && (
            <div className="mt-2 flex items-center gap-2 px-3 py-2 rounded-[4px] border border-[#00665F] bg-[#E3F1EF] text-sm">
              <Check className="w-4 h-4 text-[#004E48]" aria-hidden="true" />
              <span className="font-semibold text-[#004E48]">
                Linked to existing organisation
              </span>
            </div>
          )}
          {showDropdown && results.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-[6px] border border-[#DDD6C8] shadow-md z-50 overflow-hidden">
              {results.map((org) => (
                <button
                  key={org.id}
                  onClick={() => {
                    setQuery(org.name);
                    setShowDropdown(false);
                    setIsNewOrg(false);
                    onSelectOrg(org);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-[#FAF7F0] transition-colors border-b border-[#E6E0D3] last:border-0"
                  type="button"
                >
                  <div className="w-8 h-8 rounded-[4px] bg-[#E3F1EF] text-[#004E48] flex items-center justify-center shrink-0 font-mono text-xs font-semibold">
                    {org.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-[#171714] truncate">
                      {org.name}
                    </div>
                    <div className="text-xs text-[#6E6B62]">
                      {[org.city, org.country].filter(Boolean).join(", ")}
                    </div>
                  </div>
                  <span className="font-mono text-[0.68rem] uppercase px-2 py-0.5 rounded-[3px] bg-[#FAF7F0] border border-[#DDD6C8] text-[#525049] shrink-0">
                    {typeLabels[org.org_type] || org.org_type}
                  </span>
                </button>
              ))}
              <div className="px-4 py-2 text-xs text-[#6E6B62] bg-[#FAF7F0]">
                Not finding your organisation? Keep typing to add a new one.
              </div>
            </div>
          )}
        </div>
      </Field>
      {(isNewOrg || data.organisation_id) && query.trim().length > 0 && (
        <>
          <Field label="Organisation Type" required>
            <select
              className={inputClass}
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
          <div className="grid grid-cols-2 gap-4">
            <Field label="Country" required>
              <input
                className={inputClass}
                placeholder="e.g. Italy"
                value={data.country}
                onChange={(e) => onChange("country", e.target.value)}
                disabled={!!data.organisation_id}
              />
            </Field>
            <Field label="City" required>
              <input
                className={inputClass}
                placeholder="e.g. Taranto"
                value={data.city}
                onChange={(e) => onChange("city", e.target.value)}
                disabled={!!data.organisation_id}
              />
            </Field>
          </div>
          <Field
            label="Website"
            hint="Optional. Helps us learn more about your organisation."
          >
            <input
              className={inputClass}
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

function Step3({
  data,
  onTogglePillar,
  onChange,
}: {
  data: FormData;
  onTogglePillar: (v: string) => void;
  onChange: (k: keyof FormData, v: string) => void;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-serif text-[1.6rem] font-medium text-[#171714] mb-1">
          Your Interests and Contribution
        </h2>
        <p className="text-[0.9rem] text-[#525049] m-0">
          Help us understand how your work fits with the Foundation.
        </p>
      </div>
      <Field
        label="Areas of Interest"
        required
        hint="Select one or more areas relevant to your interest in the Foundation."
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
          {SCIENTIFIC_PILLARS.map((p) => {
            const selected = data.areas_of_interest.includes(p.value);
            return (
              <button
                key={p.value}
                type="button"
                onClick={() => onTogglePillar(p.value)}
                className="flex items-start gap-3 px-4 py-3 rounded-[4px] border text-left transition-colors"
                style={{
                  borderColor: selected ? "#00665F" : "#DDD6C8",
                  background: selected ? "#E3F1EF" : "#FFFFFF",
                  color: selected ? "#004E48" : "#171714",
                }}
              >
                <div
                  className="w-4 h-4 rounded-[3px] flex items-center justify-center shrink-0 mt-0.5 transition-colors"
                  style={{
                    background: selected ? "#00665F" : "#FAF7F0",
                    border: `1px solid ${selected ? "#00665F" : "#C6BEB0"}`,
                  }}
                >
                  {selected && <Check className="w-3 h-3 text-white" aria-hidden="true" />}
                </div>
                <div>
                  <div className="text-sm font-semibold">{p.label}</div>
                  <div className="text-xs text-[#525049] mt-0.5">{p.desc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </Field>
      <Field
        label="What do you bring to the ecosystem?"
        required
        hint="Skills, resources, networks, equipment, or expertise. Be specific."
      >
        <textarea
          className={inputClass}
          rows={4}
          placeholder="e.g. We bring a clinical network of 12 hospitals in Puglia..."
          value={data.what_you_bring}
          onChange={(e) => onChange("what_you_bring", e.target.value)}
        />
      </Field>
      <Field
        label="What are you looking for?"
        required
        hint="Collaborators, resources, funding, or expertise. Describe what success looks like for you."
      >
        <textarea
          className={inputClass}
          rows={4}
          placeholder="e.g. We are looking for computational biology partners..."
          value={data.what_you_seek}
          onChange={(e) => onChange("what_you_seek", e.target.value)}
        />
      </Field>
      {data.partnership_type === "strategic_partner" && (
        <>
          <Field label="Type of Strategic Contribution" hint="Optional.">
            <input
              className={inputClass}
              placeholder="e.g. Financial support, in-kind resources, advisory support"
              value={data.collaboration_type}
              onChange={(e) => onChange("collaboration_type", e.target.value)}
            />
          </Field>
          <Field label="Expected Timeline" hint="Optional.">
            <input
              className={inputClass}
              placeholder="e.g. Annual, 6 months, project-based"
              value={data.expected_timeline}
              onChange={(e) => onChange("expected_timeline", e.target.value)}
            />
          </Field>
        </>
      )}
    </div>
  );
}

function Step4({
  data,
  onToggleNewsletter,
}: {
  data: FormData;
  onToggleNewsletter: (v: boolean) => void;
}) {
  const orgLabel =
    ORG_TYPES.find((t) => t.value === data.organisation_type)?.label ?? "Not specified";
  const partnershipLabel =
    PARTNERSHIP_TYPES.find((t) => t.value === data.partnership_type)?.label ??
    "Not specified";
  const pillars = SCIENTIFIC_PILLARS.filter((p) =>
    data.areas_of_interest.includes(p.value)
  ).map((p) => p.label);

  const Row = ({ label, value }: { label: string; value: string }) => (
    <div className="flex flex-col sm:flex-row sm:items-start gap-1 py-3 border-b border-[#E6E0D3] last:border-0">
      <span className="font-mono text-[0.7rem] text-[#6E6B62] uppercase tracking-[0.06em] w-40 shrink-0 pt-0.5">
        {label}
      </span>
      <span className="text-[0.9rem] text-[#171714]">{value || "Not provided"}</span>
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="font-serif text-[1.6rem] font-medium text-[#171714] mb-1">
          Review your application
        </h2>
        <p className="text-[0.9rem] text-[#525049] m-0">
          Please check everything is accurate before submitting.
        </p>
      </div>
      <div className="rounded-[6px] border border-[#DDD6C8] bg-[#FAF7F0] px-5 py-2">
        <p className="font-mono text-[0.7rem] text-[#A33A20] uppercase tracking-[0.07em] pt-3 pb-1 m-0">
          Partnership
        </p>
        <Row label="Type" value={partnershipLabel} />
      </div>
      <div className="rounded-[6px] border border-[#DDD6C8] bg-[#FAF7F0] px-5 py-2">
        <p className="font-mono text-[0.7rem] text-[#A33A20] uppercase tracking-[0.07em] pt-3 pb-1 m-0">
          Contact
        </p>
        <Row label="Name" value={data.full_name} />
        <Row label="Role" value={data.contact_role} />
        <Row label="Email" value={data.email} />
        {data.referred_by && <Row label="Referral Code" value={data.referred_by} />}
        {data.partnership_type === "strategic_partner" && (
          <>
            <Row label="Mobile Phone" value={data.mobile_phone} />
            <Row label="Additional Email" value={data.strategic_email} />
            <Row label="Codice Fiscale / P.IVA" value={data.tax_id} />
          </>
        )}
      </div>
      <div className="rounded-[6px] border border-[#DDD6C8] bg-[#FAF7F0] px-5 py-2">
        <p className="font-mono text-[0.7rem] text-[#A33A20] uppercase tracking-[0.07em] pt-3 pb-1 m-0">
          Organisation
        </p>
        <Row label="Name" value={data.organisation_name} />
        <Row label="Type" value={orgLabel} />
        <Row label="Location" value={[data.city, data.country].filter(Boolean).join(", ")} />
        <Row label="Website" value={data.organisation_website} />
      </div>
      <div className="rounded-[6px] border border-[#DDD6C8] bg-[#FAF7F0] px-5 py-2">
        <p className="font-mono text-[0.7rem] text-[#A33A20] uppercase tracking-[0.07em] pt-3 pb-1 m-0">
          Interests and Contribution
        </p>
        <Row label="Areas of Interest" value={pillars.join(", ") || "None selected"} />
        <Row label="What you bring" value={data.what_you_bring} />
        <Row label="What you seek" value={data.what_you_seek} />
        {data.partnership_type === "strategic_partner" && (
          <>
            <Row label="Strategic Contribution" value={data.collaboration_type} />
            <Row label="Timeline" value={data.expected_timeline} />
          </>
        )}
      </div>
      <button
        type="button"
        className="flex items-start gap-3 p-4 rounded-[6px] border text-left transition-colors"
        style={{
          borderColor: data.newsletter_consent ? "#00665F" : "#DDD6C8",
          background: data.newsletter_consent ? "#E3F1EF" : "#FAF7F0",
        }}
        onClick={() => onToggleNewsletter(!data.newsletter_consent)}
      >
        <div
          className="w-5 h-5 rounded-[3px] flex items-center justify-center shrink-0 mt-0.5 transition-colors"
          style={{
            background: data.newsletter_consent ? "#00665F" : "#FFFFFF",
            border: `1.5px solid ${data.newsletter_consent ? "#00665F" : "#C6BEB0"}`,
          }}
        >
          {data.newsletter_consent && <Check className="w-3.5 h-3.5 text-white" aria-hidden="true" />}
        </div>
        <div>
          <p
            className="text-sm font-semibold m-0"
            style={{ color: data.newsletter_consent ? "#004E48" : "#171714" }}
          >
            Subscribe to bioERGOtech newsletter
          </p>
          <p className="text-xs text-[#525049] mt-0.5 mb-0">
            Receive updates, news, and insights from the Foundation. You can unsubscribe at any time.
          </p>
        </div>
      </button>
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
    if (step === 1)
      return !!(form.full_name.trim() && form.contact_role.trim() && form.email.trim());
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
          : "Something went wrong. Please try again or email join@bioergotech.org."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
        <Navbar />
        <main className="pt-32 pb-20 px-6 min-h-[75vh] flex items-center justify-center">
          <div className="max-w-md mx-auto bg-white border border-[#DDD6C8] rounded-[6px] p-9 text-center">
            <div className="w-14 h-14 rounded-[6px] bg-[#E3F1EF] flex items-center justify-center mx-auto mb-5">
              <Check className="w-7 h-7 text-[#00665F]" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-[2rem] font-medium text-[#171714] mb-3">
              Application submitted
            </h1>
            <p className="text-[0.95rem] text-[#525049] mb-2">
              Thank you, <strong>{form.full_name}</strong>. Your application for{" "}
              <strong>{form.organisation_name}</strong> has been received.
            </p>
            <p className="text-[0.86rem] text-[#6E6B62] mb-4">
              We will review your application and reply to <strong>{form.email}</strong>{" "}
              within 5 business days.
            </p>
            {form.newsletter_consent && (
              <p className="font-mono text-[0.76rem] text-[#00665F] mb-7">
                Subscribed to the bioERGOtech newsletter.
              </p>
            )}
            <Link href="/" className="btn-primary">
              Back to homepage
            </Link>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="bg-[#F3EEE3] text-[#171714] min-h-screen">
      <Navbar />
      <main>
        <header className="pt-32 pb-12 border-b border-[#DDD6C8]">
          <div className="max-w-[1240px] mx-auto px-6 text-center">
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#A33A20] mb-3">
              Membership Application
            </p>
            <h1 className="font-serif text-[2.4rem] sm:text-[3.2rem] font-medium leading-[1.1] text-[#171714] mb-4">
              Work with the Foundation
            </h1>
            <p className="text-[1.02rem] max-w-2xl mx-auto text-[#525049] leading-relaxed m-0">
              Apply for membership to Fondazione bioERGOtech ETS. We review every
              application personally and aim to respond within 5 business days.
            </p>
          </div>
        </header>

        <section className="py-16" id="apply">
          <div className="max-w-[760px] mx-auto px-6">
            <div className="bg-white border border-[#DDD6C8] rounded-[6px] p-7 sm:p-10">
              <StepIndicator current={step} />
              <div style={{ minHeight: 320 }}>
                {step === 0 && <Step0 data={form} onChange={update} />}
                {step === 1 && <Step1 data={form} onChange={update} />}
                {step === 2 && (
                  <OrgSearch data={form} onSelectOrg={handleSelectOrg} onChange={update} />
                )}
                {step === 3 && (
                  <Step3 data={form} onTogglePillar={togglePillar} onChange={update} />
                )}
                {step === 4 && (
                  <Step4 data={form} onToggleNewsletter={toggleNewsletter} />
                )}
              </div>
              {error && (
                <div className="mt-4 p-3 rounded-[4px] bg-[#F9EAE5] border border-[#A33A20]/30 text-sm text-[#A33A20]">
                  {error}
                </div>
              )}
              <div className="flex justify-between items-center mt-8 pt-6 border-t border-[#E6E0D3]">
                <button
                  onClick={() => {
                    if (step > 0) setStep((s) => (s - 1) as Step);
                  }}
                  disabled={step === 0}
                  className="px-5 py-2.5 rounded-[4px] text-sm font-semibold transition-colors"
                  style={{
                    background: step === 0 ? "#FAF7F0" : "#FFFFFF",
                    border: "1px solid #DDD6C8",
                    color: step === 0 ? "#A8A399" : "#171714",
                    cursor: step === 0 ? "default" : "pointer",
                  }}
                >
                  ← Back
                </button>
                <span className="font-mono text-[0.74rem] text-[#6E6B62]">
                  Step {step + 1} of 5
                </span>
                {step < 4 ? (
                  <button
                    onClick={() => {
                      if (step < 4) setStep((s) => (s + 1) as Step);
                    }}
                    disabled={!canAdvance()}
                    className="px-6 py-2.5 rounded-[4px] text-sm font-semibold transition-colors"
                    style={{
                      background: canAdvance() ? "#00665F" : "#E6E0D3",
                      color: canAdvance() ? "#FFFFFF" : "#8C8980",
                      cursor: canAdvance() ? "pointer" : "default",
                    }}
                  >
                    Continue →
                  </button>
                ) : (
                  <button
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-[4px] text-sm font-semibold transition-colors flex items-center gap-2"
                    style={{
                      background: submitting ? "#E6E0D3" : "#00665F",
                      color: submitting ? "#8C8980" : "#FFFFFF",
                      cursor: submitting ? "default" : "pointer",
                    }}
                  >
                    {submitting ? "Submitting..." : "Submit application"}
                  </button>
                )}
              </div>
            </div>
            <p className="text-center text-sm text-[#525049] mt-6">
              Already a member?{" "}
              <Link
                href="/member-portal"
                className="text-[#00665F] font-semibold underline underline-offset-2"
              >
                Sign in to your portal
              </Link>
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
