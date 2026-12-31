import { NextResponse } from "next/server";
import { isCurrent, recordConsent } from "@/lib/auth/consent-server";
import { liceiAdminClient } from "@/lib/eventi/licei-server";
import { createClient } from "@/lib/supabase/server";

const answer = (status: number, body: Record<string, unknown>) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

/**
 * POST { testo, versioni }: the consent of the account of the session, from
 * the step on /auth/consent. The two fields are what the page showed. If they
 * are not the ones in force (a page left open while the documents changed) nothing
 * is saved, and the person reads the new ones first.
 */
export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return answer(401, { code: "signed_out" });
  if (!isCurrent(await request.json().catch(() => null))) return answer(409, { code: "outdated" });
  const client = liceiAdminClient();
  if (!client || !(await recordConsent(client, user, "accesso"))) return answer(500, { code: "failed" });
  return answer(200, { success: true });
}
