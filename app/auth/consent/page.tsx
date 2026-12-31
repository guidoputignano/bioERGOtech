import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { versioniInVigore } from "@/app/eventi/vivere-piu-a-lungo/licei/versioni";
import { SignedInAs } from "@/app/auth/join/signed-in-as";
import { AuthShell } from "@/components/site/auth-shell";
import { afterConsent, consentPath } from "@/lib/auth/consent";
import { currentConsent } from "@/lib/auth/consent-server";
import { liceiAdminClient } from "@/lib/eventi/licei-server";
import { createClient } from "@/lib/supabase/server";
import { ConsentStep } from "./consent-step";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Before you continue" };

/**
 * The consent of an account that never gave it: made before it was asked, or
 * with Google from the sign-in page. My space and "Join your school" send
 * people here, and it brings them back. It goes on by itself only with the
 * consent saved, so it never sends anyone back and forth.
 */
export default async function ConsentPage({ searchParams }: { searchParams: Promise<{ returnTo?: string | string[] }> }) {
  const { returnTo } = await searchParams;
  const next = afterConsent(Array.isArray(returnTo) ? returnTo[0] : returnTo);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/auth/login?returnTo=${encodeURIComponent(consentPath(next))}`);

  const client = liceiAdminClient();
  if (client && (await currentConsent(client, user.id))) redirect(next);

  return (
    <AuthShell title="Before you continue" lead="We need your confirmation once. We only ask again if these documents change.">
      <ConsentStep versions={versioniInVigore()} returnTo={next} />
      <SignedInAs email={user.email ?? ""} returnTo={next} />
    </AuthShell>
  );
}
