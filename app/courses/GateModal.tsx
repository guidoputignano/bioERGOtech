"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AvvisoStudentiLicei } from "./AvvisoStudentiLicei";

interface GateModalProps {
  onClose: () => void;
}

export default function GateModal({ onClose }: GateModalProps) {
  const pathname = usePathname();
  const loginHref = `/auth/login?returnTo=${encodeURIComponent(pathname)}`;
  const signUpHref = `/auth/sign-up?returnTo=${encodeURIComponent(pathname)}`;

  return (
    <div
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Create a free account to continue"
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(6, 32, 30, 0.72)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
        fontFamily: "var(--font-hanken), 'Hanken Grotesk', sans-serif",
      }}
    >
      <div
        style={{
          background: "#fcfdfd",
          border: "1px solid rgba(11, 31, 30, 0.14)",
          padding: "36px 32px",
          maxWidth: 460,
          width: "100%",
          maxHeight: "calc(100svh - 40px)",
          overflowY: "auto",
          position: "relative",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          style={{
            position: "absolute",
            top: 14,
            right: 16,
            background: "none",
            border: "none",
            fontSize: 22,
            cursor: "pointer",
            color: "#516a67",
            lineHeight: 1,
            padding: 6,
          }}
        >
          ×
        </button>

        <h2
          style={{
            fontFamily: "var(--font-familjen), 'Familjen Grotesk', sans-serif",
            fontSize: 30,
            fontWeight: 500,
            letterSpacing: "-0.03em",
            lineHeight: 1.08,
            color: "#0b1f1e",
            margin: "0 0 12px",
          }}
        >
          Create a free account to continue
        </h2>

        <p
          style={{
            fontSize: 15.5,
            color: "#2a403e",
            lineHeight: 1.55,
            margin: "0 0 24px",
          }}
        >
          Lesson 1.1 and beyond are open to enrolled students. Create a free account to access all
          21 lessons, mentor sessions and your completion certificate.
        </p>

        <Link
          href={signUpHref}
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#0b1f1e",
            color: "#ffffff",
            padding: "14px 18px",
            fontSize: 15.5,
            fontWeight: 500,
            textDecoration: "none",
            marginBottom: 12,
          }}
        >
          <span>Join the programme for free</span>
          <span aria-hidden="true" style={{ color: "#2ec4b6" }}>
            →
          </span>
        </Link>

        <Link
          href={loginHref}
          style={{
            display: "block",
            textAlign: "center",
            background: "transparent",
            color: "#0b1f1e",
            padding: 13,
            border: "1px solid rgba(11, 31, 30, 0.22)",
            fontSize: 14.5,
            fontWeight: 500,
            textDecoration: "none",
          }}
        >
          Already enrolled? Log in
        </Link>

        <div style={{ marginTop: 18 }}>
          <AvvisoStudentiLicei />
        </div>
      </div>
    </div>
  );
}
