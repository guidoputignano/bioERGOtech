import type { Photo } from "@/components/site/parts";

/*
 * The projects of /partner-projects.
 *
 * Today both are examples written by the Foundation, and an example can never
 * carry the name of a company: the type does not allow it. To publish a real
 * project, replace an example with an entry whose status is "open",
 * "in-progress" or "presented". It needs, in writing: the partner's permission
 * to use its name and logo, a named contact person, what it gives, the source
 * and licence of the data, and the approval of the Foundation.
 */

type Challenge = {
  slug: string;
  field: string;
  /** One question, as a student would ask it. */
  question: string;
  problem: string;
  build: string;
  gives: { mentorship: string; data: string; prize: string; opportunity: string };
  /** The rest of the brief, opened on request. */
  brief: { title: string; text: string }[];
  drawing?: "trial" | "groves";
};

export type PartnerProject = Challenge &
  (
    | { status: "example"; partner: null }
    | { status: "open" | "in-progress" | "presented"; partner: { name: string; logo?: Photo } }
  );

export const STATUS_LABELS: Record<PartnerProject["status"], string> = {
  example: "Example challenge",
  open: "Open",
  "in-progress": "In progress",
  presented: "Presented",
};

export const PARTNER_PROJECTS: PartnerProject[] = [
  {
    slug: "understand-a-clinical-trial",
    status: "example",
    partner: null,
    field: "Health and AI",
    question: "Can everyone understand a clinical trial?",
    problem: "Trial records are public, but much of the language is written for specialists.",
    build: "A tool that turns one public trial record into one clear page, with every statement linked to its source.",
    gives: {
      mentorship: "An expert in clinical research",
      data: "Guidance on reading public records",
      prize: "An award for the team",
      opportunity: "A feedback session",
    },
    brief: [
      { title: "Starting material", text: "Public records in the EU Clinical Trials Information System." },
      { title: "What students learn", text: "How trials work, how to check AI output, how to write clearly." },
      { title: "A strong result", text: "Accurate, readable by a non-specialist, honest about what it does not know." },
      { title: "Limits", text: "Public records only. No patient data and no medical advice." },
    ],
    drawing: "trial",
  },
  {
    slug: "which-olive-groves-first",
    status: "example",
    partner: null,
    field: "Plant health",
    question: "Which olive groves should be checked first?",
    problem: "The bacterium Xylella fastidiosa has damaged olive groves in Puglia, and field checks take time.",
    build: "A map that ranks the areas to check, explains each choice and shows how certain it is.",
    gives: {
      mentorship: "A plant-health expert",
      data: "Guidance on open maps",
      prize: "An award for the school",
      opportunity: "A visit to the field",
    },
    brief: [
      { title: "Starting material", text: "Puglia's open monitoring data and free Sentinel-2 satellite images." },
      { title: "What students learn", text: "Plant biology, working with maps, reasoning under uncertainty." },
      { title: "A strong result", text: "Clear reasoning, tested on past data, understandable to a farmer." },
      { title: "Limits", text: "Areas, not single trees. A learning prototype that does not replace official inspections." },
    ],
    drawing: "groves",
  },
];
