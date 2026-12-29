import type { Metadata } from "next";
import Link from "next/link";

/**
 * Sign-in, sign-up and password flows.
 *
 * robots.txt already disallows /auth/, but a disallowed URL can still be
 * indexed if something links to it: noindex keeps it out.
 */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: "100svh",
        background: "#fcfdfd",
        color: "#0b1f1e",
        fontFamily: "var(--font-hanken), 'Hanken Grotesk', sans-serif",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          height: 76,
          borderBottom: "1px solid rgba(11, 31, 30, 0.1)",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 1440,
            margin: "0 auto",
            padding: "0 clamp(20px, 3vw, 40px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Link href="/" aria-label="bioERGOtech Foundation home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/images/home-ribbon/logo-light.png"
              alt="bioERGOtech"
              style={{ height: 24, width: "auto", display: "block" }}
            />
          </Link>
          <Link
            href="/"
            style={{
              fontSize: 15,
              color: "#0b1f1e",
              textDecoration: "underline",
              textUnderlineOffset: "3px",
            }}
          >
            Back to site
          </Link>
        </div>
      </header>
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>{children}</div>
    </div>
  );
}
