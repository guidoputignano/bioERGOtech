import Link from "next/link";
import type { ReactNode } from "react";
import { EditorialPage } from "./editorial-page";
import a from "./auth.module.css";

/**
 * The frame of the sign-in and sign-up pages: one card, and above it the two
 * ways in, so that both are always in sight. `tab` says which one is open;
 * the pages that are neither have no tabs.
 */
export function AuthShell({
  tab,
  returnTo,
  title,
  lead,
  children,
}: {
  tab?: "sign-in" | "register";
  returnTo?: string | string[];
  title: string;
  lead: string;
  children: ReactNode;
}) {
  const value = Array.isArray(returnTo) ? returnTo[0] : returnTo;
  const query = value ? `?returnTo=${encodeURIComponent(value)}` : "";
  return (
    <EditorialPage>
      <section className={a.ground}>
        <div className={a.card}>
          {tab && (
            <nav className={a.tabs} aria-label="Sign in or register">
              <Link href={`/auth/login${query}`} aria-current={tab === "sign-in" ? "page" : undefined}>
                Sign in
              </Link>
              <Link href={`/auth/sign-up${query}`} aria-current={tab === "register" ? "page" : undefined}>
                Register for free
              </Link>
            </nav>
          )}
          <h1>{title}</h1>
          <p className={a.lead}>{lead}</p>
          {children}
        </div>
      </section>
    </EditorialPage>
  );
}
