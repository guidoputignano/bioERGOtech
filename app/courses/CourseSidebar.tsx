"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { COURSE_LESSONS, PHASES } from "./course-data";
import { BookOpen, Check, Lock } from "lucide-react";

interface CourseSidebarProps {
  isAuthenticated: boolean;
  onLockedClick: () => void;
}

export default function CourseSidebar({
  isAuthenticated,
  onLockedClick,
}: CourseSidebarProps) {
  const pathname = usePathname();

  const isActive = (slug: string) =>
    pathname === `/courses/agentic-ai` && slug === "introduction"
      ? true
      : pathname.includes(slug);

  return (
    <aside className="w-full lg:w-[290px] shrink-0 lg:sticky lg:top-[88px] lg:max-h-[calc(100vh-104px)] lg:overflow-y-auto flex flex-col gap-4">
      {/* Enrol card */}
      <div className="bg-white border border-[#DDD6C8] rounded-[6px] p-5">
        {isAuthenticated ? (
          <>
            <div className="text-xs text-[#6E6B62] mb-2">
              You are enrolled in this program
            </div>
            <div className="flex items-center gap-2 text-[0.86rem] text-[#00665F] font-semibold">
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Full access unlocked</span>
            </div>
          </>
        ) : (
          <>
            <div className="text-xs text-[#6E6B62] mb-3">
              You are viewing the free introduction
            </div>
            <Link
              href="/auth/sign-up"
              className="block bg-[#00665F] hover:bg-[#004E48] text-white rounded-[4px] py-2.5 px-4 text-[0.88rem] font-semibold text-center no-underline mb-2.5 transition-colors"
            >
              Enrol for free
            </Link>
            <Link
              href="/auth/login"
              className="block text-center text-xs text-[#525049] no-underline hover:text-[#171714]"
            >
              Already enrolled?{" "}
              <span className="text-[#00665F] font-semibold underline underline-offset-2">
                Log in
              </span>
            </Link>
          </>
        )}
      </div>

      {/* Lesson list grouped by phase */}
      <div className="bg-white border border-[#DDD6C8] rounded-[6px] p-5">
        <div className="flex items-center gap-2 text-[0.88rem] font-semibold text-[#171714] mb-4">
          <BookOpen className="w-4 h-4 text-[#00665F]" aria-hidden="true" />
          <span>Course Lessons</span>
        </div>

        {PHASES.map((p) => {
          const phaseLessons = COURSE_LESSONS.filter((l) => l.phase === p.phase);
          return (
            <div key={p.phase} className="mb-4 last:mb-0">
              <div
                className="font-mono text-[0.66rem] font-medium tracking-[0.07em] uppercase pb-1.5 mb-1.5 border-b border-[#E6E0D3]"
                style={{ color: p.color }}
              >
                Phase {p.phase} · {p.name}
              </div>
              {phaseLessons.map((lesson) => {
                const active = isActive(lesson.slug);
                const accessible = lesson.free || isAuthenticated;

                return (
                  <div
                    key={lesson.slug}
                    className={`flex items-center gap-2 py-1.5 border-b border-[#FAF7F0] last:border-0 ${
                      !accessible && !active ? "opacity-60" : ""
                    }`}
                  >
                    <span className="font-mono text-[0.66rem] text-[#6E6B62] min-w-[30px]">
                      {lesson.number}
                    </span>

                    {accessible ? (
                      <Link
                        href={
                          lesson.slug === "introduction"
                            ? "/courses/agentic-ai"
                            : `/courses/agentic-ai/lesson/${lesson.slug}`
                        }
                        className={`text-[0.78rem] leading-snug flex-1 no-underline ${
                          active
                            ? "text-[#00665F] font-semibold"
                            : "text-[#525049] hover:text-[#171714]"
                        }`}
                      >
                        {lesson.title}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={onLockedClick}
                        className="text-[0.78rem] leading-snug text-[#525049] hover:text-[#171714] bg-transparent border-0 p-0 cursor-pointer flex-1 text-left"
                      >
                        {lesson.title}
                      </button>
                    )}

                    {lesson.free ? (
                      <span className="font-mono text-[0.6rem] uppercase bg-[#E3F1EF] text-[#004E48] px-1.5 py-0.5 rounded-[3px] font-medium shrink-0">
                        FREE
                      </span>
                    ) : !accessible ? (
                      <button
                        type="button"
                        onClick={onLockedClick}
                        className="bg-transparent border-0 p-0 text-[#8C8980] hover:text-[#171714] shrink-0"
                        title="Sign up to access"
                        aria-label={`Unlock ${lesson.title}`}
                      >
                        <Lock className="w-3 h-3" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Includes card */}
      <div className="bg-white border border-[#DDD6C8] rounded-[6px] p-5">
        <div className="font-mono text-[0.7rem] uppercase tracking-[0.07em] text-[#A33A20] mb-3">
          What Is Included
        </div>
        <ul className="space-y-2 list-none p-0 m-0">
          {[
            "21+ structured lessons",
            "3 technical tracks",
            "Mentor feedback sessions",
            "Verified completion certificate",
            "Launch pathway access",
            "Free forever, with no paywall",
          ].map((item) => (
            <li
              key={item}
              className="flex items-start gap-2 text-[0.82rem] text-[#525049]"
            >
              <Check className="w-3.5 h-3.5 text-[#00665F] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
