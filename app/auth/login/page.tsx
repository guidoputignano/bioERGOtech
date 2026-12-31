import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { AuthShell } from "@/components/site/auth-shell";
import { invitingSchool } from "@/lib/auth/inviting-school";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ returnTo?: string | string[] }> }) {
  const { returnTo } = await searchParams;
  const school = await invitingSchool(returnTo);
  return (
    <AuthShell
      tab="sign-in"
      returnTo={returnTo}
      title="Sign in"
      lead={school ? `Sign in to join ${school}.` : "Welcome back. Continue where you left off."}
    >
      <LoginForm />
    </AuthShell>
  );
}
