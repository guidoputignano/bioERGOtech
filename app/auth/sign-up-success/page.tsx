import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/site/auth-shell";
import a from "@/components/site/auth.module.css";
import s from "@/components/site/editorial.module.css";

export const metadata: Metadata = { title: "Check your email" };

/**
 * Only a path on this site: "/x", never "//host" or a backslash trick. The
 * login page checks it again before redirecting.
 */
function safePath(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value;
  if (!v || !v.startsWith("/") || v.startsWith("//") || v.includes("\\")) return null;
  return v;
}

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  // Arrived from a page that asked for an account (a talk open to everyone,
  // for example): signing in from here brings the person back to it.
  const returnTo = safePath((await searchParams).returnTo);

  return (
    <AuthShell title="Check your email" lead="Open the link we sent you to confirm your account, then sign in.">
      <div className={a.stack}>
        <Link href={returnTo ? `/auth/login?returnTo=${encodeURIComponent(returnTo)}` : "/auth/login"} className={s.btn}>
          {returnTo ? "Sign in and continue" : "Sign in"}
        </Link>
      </div>
    </AuthShell>
  );
}
