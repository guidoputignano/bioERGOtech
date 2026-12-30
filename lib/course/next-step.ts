import { SUBMITTABLE_LESSONS } from "@/app/courses/course-data";
import { STUDENTE_PATH } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { certificateVerified, type StudentState } from "./data";

export type NextStep = { title: string; text: string; cta: { href: string; label: string } };

const COURSE = "/courses/agentic-ai";
const CLOSING = `${COURSE}/lesson/course-closing`;

/**
 * The next lesson to open, or null when nothing is missing. Lessons 4.1 to 4.3
 * are one per track: once one is done, the other two are not "next".
 */
export function nextLesson(state: StudentState) {
  const done = new Set(state.lessons.doneSlugs);
  return SUBMITTABLE_LESSONS.find((l) => !done.has(l.slug) && (l.track === "all" || !state.lessons.trackDone)) ?? null;
}

/**
 * The one thing to do now, from the real state of the account. `state` is null
 * when it could not be read. Students of the school edition hand their project
 * in from their own area, not from the course.
 */
export function nextStep(state: StudentState | null, school: boolean): NextStep {
  if (!state) {
    return {
      title: "Continue the Agentic AI course",
      text: "Your progress could not be loaded. Your lessons are still open.",
      cta: { href: COURSE, label: "Open the course" },
    };
  }
  if (state.certificate && certificateVerified(state.certificate)) {
    return {
      title: "Course complete",
      text: "Your certificate is ready to share.",
      cta: { href: `/verify/${encodeURIComponent(state.certificate.cert_id)}`, label: "View certificate" },
    };
  }
  if (state.lessons.done === 0) {
    return {
      title: "Start the Agentic AI course",
      text: "Begin with what AI agents are and how they work.",
      cta: { href: COURSE, label: "Start the course" },
    };
  }
  const next = nextLesson(state);
  if (next) {
    return {
      title: "Pick up where you left off",
      text: `Next: ${/\d/.test(next.number) ? `${next.number} ` : ""}${next.title}`,
      cta: { href: `${COURSE}/lesson/${next.slug}`, label: "Continue" },
    };
  }
  if (school) {
    return {
      title: "Your lessons are complete",
      text: "Your team and your project are in the student area.",
      cta: { href: STUDENTE_PATH, label: "Go to student area" },
    };
  }
  if (!state.membership?.submitted_at) {
    return {
      title: "Submit your project",
      text: "Add your prototype, demo, README and ethics review to your repository.",
      cta: { href: CLOSING, label: "Submit project" },
    };
  }
  // The team approves only a project that passed the automatic checks: "in
  // review" would leave the student waiting for an answer that cannot come.
  if (state.membership.check_result && !state.membership.check_result.passed) {
    return {
      title: "Your project needs a few changes",
      text: "Some of the checks did not pass. See what to fix, then submit it again.",
      cta: { href: CLOSING, label: "See what to fix" },
    };
  }
  return {
    title: "Your project is in review",
    text: "The team will check it and email you about your certificate.",
    cta: { href: CLOSING, label: "View submission" },
  };
}
