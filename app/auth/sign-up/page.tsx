import type { Metadata } from "next";
import { SignUpForm } from "@/components/sign-up-form";
import { AuthShell } from "@/components/site/auth-shell";
import { versioniInVigore } from "@/app/eventi/vivere-piu-a-lungo/licei/versioni";
import { invitingSchool } from "@/lib/auth/inviting-school";

export const metadata: Metadata = { title: "Register for free" };

export default async function Page({ searchParams }: { searchParams: Promise<{ returnTo?: string | string[] }> }) {
  const { returnTo } = await searchParams;
  const school = await invitingSchool(returnTo);
  return (
    <AuthShell
      tab="register"
      returnTo={returnTo}
      title="Register for free"
      lead={school ? `You are joining ${school}. Create your account, then add your class.` : "One account for your lessons, project and certificate."}
    >
      <SignUpForm versions={versioniInVigore()} />
    </AuthShell>
  );
}
