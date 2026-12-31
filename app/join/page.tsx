import { redirect } from "next/navigation";
import { joinPath } from "@/lib/auth/join";

export const dynamic = "force-dynamic";

/**
 * The address teachers share: /join?code=LIC-XXXXXXXX. The step itself is on
 * /auth/join, with the other pages of the registration. The redirect also
 * takes ?code= away before any script runs: Supabase would take it for its own
 * (lib/auth/join.ts).
 */
export default async function JoinPage({ searchParams }: { searchParams: Promise<{ code?: string | string[]; codice?: string | string[] }> }) {
  const { code, codice } = await searchParams;
  const value = code ?? codice;
  redirect(joinPath(Array.isArray(value) ? value[0] : value));
}
