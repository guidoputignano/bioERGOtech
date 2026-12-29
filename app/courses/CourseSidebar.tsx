"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { COURSE_LESSONS, PHASES } from "./course-data";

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
    pathname === "/courses/agentic-ai" && slug === "introduction"
      ? true
      : pathname.includes(slug);

  return (
    <aside
      style={{
        width: "100%",
        flexShrink: 0,
        position: "sticky",
        top: 96,
        maxHeight: "calc(100vh - 116px)",
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 20,
        fontFamily: "var(--font-hanken), 'Hanken Grotesk', sans-serif",
      }}
    >
      {/* Enrol block */}
      <div
        style={{
          background: "#1A2332",
          color: "#FFFFFF",
          padding: 24,
        }}
      >
        {isAuthenticated ? (
          <>
            <div style={{ fontSize: 13, color: "#8896A6", marginBottom: 6 }}>
              Enrolled in this programme
            </div>
            <div style={{ fontSize: 15, color: "#2EC4B6", fontWeight: 500 }}>
              Full access unlocked
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 13.5, color: "#D5DAE3", marginBottom: 14, lineHeight: 1.48 }}>
              Viewing the free introduction. Create an account to open all 21 lessons.
            </div>
            <Link
              href="/auth/sign-up"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background: "#2EC4B6",
                color: "#1A2332",
                padding: "12px 16px",
                fontSize: 14.5,
                fontWeight: 500,
                textDecoration: "none",
                marginBottom: 12,
              }}
            >
              <span>Enrol for free</span>
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/auth/login"
              style={{
                display: "inline-block",
                fontSize: 13.5,
                color: "#FFFFFF",
                textDecoration: "underline",
                textUnderlineOffset: "3px",
              }}
            >
              Already enrolled? Log in
            </Link>
          </>
        )}
      </div>

      {/* Lesson syllabus */}
      <div
        style={{
          background: "#FFFFFF",
          border: "1px solid #E8EDF3",
          padding: 24,
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-familjen), 'Familjen Grotesk', sans-serif",
            fontSize: 19,
            fontWeight: 500,
            color: "#1A2332",
            marginBottom: 16,
          }}
        >
          Course syllabus
        </div>

        {PHASES.map((p) => {
          const phaseLessons = COURSE_LESSONS.filter((l) => l.phase === p.phase);
          return (
            <div key={p.phase} style={{ marginBottom: 18 }}>
              <div
                style={{
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: "#1A2332",
                  marginBottom: 6,
                  paddingBottom: 6,
                  borderBottom: "1px solid #E8EDF3",
                }}
              >
                Phase {p.phase}: {p.name}
              </div>
              {phaseLessons.map((lesson) => {
                const active = isActive(lesson.slug);
                const accessible = lesson.free || isAuthenticated;

                return (
                  <div
                    key={lesson.slug}
                    style={{
                      display: "flex",
                      alignItems: "baseline",
                      gap: 10,
                      padding: "7px 0",
                      borderBottom: "1px solid #F7F9FC",
                      opacity: !accessible && !active ? 0.62 : 1,
                    }}
                  >
                    <span
                      style={{
                        fontSize: 11.5,
                        fontWeight: 500,
                        color: "#8896A6",
                        minWidth: 32,
                      }}
                    >
                      {lesson.number}
                    </span>

                    {accessible ? (
                      <Link
                        href={
                          lesson.slug === "introduction"
                            ? "/courses/agentic-ai"
                            : `/courses/agentic-ai/lesson/${lesson.slug}`
                        }
                        style={{
                          fontSize: 13,
                          color: active ? "#1A2332" : "#4A5568",
                          fontWeight: active ? 600 : 400,
                          textDecoration: active ? "underline" : "none",
                          textDecorationColor: "#2EC4B6",
                          textUnderlineOffset: "3px",
                          flex: 1,
                          lineHeight: 1.4,
                        }}
                      >
                        {lesson.title}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={onLockedClick}
                        style={{
                          fontSize: 13,
                          color: "#4A5568",
                          background: "none",
                          border: "none",
                          padding: 0,
                          cursor: "pointer",
                          flex: 1,
                          textAlign: "left",
                          lineHeight: 1.4,
                          fontFamily: "inherit",
                        }}
                      >
                        {lesson.title}
                      </button>
                    )}

                    {lesson.free && (
                      <span
                        style={{
                          fontSize: 11,
                          color: "#1A2332",
                          fontWeight: 600,
                          flexShrink: 0,
                        }}
                      >
                        Free
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Included summary */}
      <div
        style={{
          background: "#F7F9FC",
          border: "1px solid #E8EDF3",
          padding: 24,
        }}
      >
        <div
          style={{
            fontFamily: "var(--font-familjen), 'Familjen Grotesk', sans-serif",
            fontSize: 18,
            fontWeight: 500,
            color: "#1A2332",
            marginBottom: 10,
          }}
        >
          Included
        </div>
        {[
          "21 structured lessons",
          "3 technical tracks",
          "Mentor feedback sessions",
          "Verified completion certificate",
          "Free with no paywall",
        ].map((item) => (
          <div
            key={item}
            style={{
              fontSize: 13.5,
              color: "#4A5568",
              padding: "4px 0",
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </aside>
  );
}
