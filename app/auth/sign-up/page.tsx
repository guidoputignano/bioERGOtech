import type { Metadata } from "next";
import { SignUpForm } from "@/components/sign-up-form";
import { AuthShell } from "@/components/site/auth-shell";

export const metadata: Metadata = { title: "Register for free" };

export default async function Page({ searchParams }: { searchParams: Promise<{ returnTo?: string | string[] }> }) {
  const { returnTo } = await searchParams;
  return (
    <AuthShell tab="register" returnTo={returnTo} title="Register for free" lead="One account for your lessons, project and certificate.">
      <SignUpForm />
    </AuthShell>
  );
}
