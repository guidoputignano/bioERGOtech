import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";
import { AuthShell } from "@/components/site/auth-shell";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ returnTo?: string | string[] }> }) {
  const { returnTo } = await searchParams;
  return (
    <AuthShell tab="sign-in" returnTo={returnTo} title="Sign in" lead="Welcome back. Continue where you left off.">
      <LoginForm />
    </AuthShell>
  );
}
