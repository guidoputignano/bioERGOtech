import { createClient } from "@/lib/supabase/server";
import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

/**
 * Only a page of this site. An email template may pass `next` as a full
 * address: it counts when it is this site's.
 */
function safeNext(next: string | null, requestUrl: string, fallback: string): string {
  if (!next) return fallback;
  try {
    const u = new URL(next, requestUrl);
    const own = [new URL(requestUrl).origin];
    if (process.env.NEXT_PUBLIC_SITE_URL) own.push(new URL(process.env.NEXT_PUBLIC_SITE_URL).origin);
    if (!own.includes(u.origin) || u.pathname.startsWith("//")) return fallback;
    return `${u.pathname}${u.search}${u.hash}`;
  } catch {
    return fallback;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const next = safeNext(
    searchParams.get("next"),
    request.url,
    type === "recovery" || type === "invite" ? "/auth/update-password" : "/member-portal",
  );

  if (token_hash && type) {
    const supabase = await createClient();

    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });
    if (!error) {
      // redirect user to specified redirect URL or root of app
      redirect(next);
    } else {
      // redirect the user to an error page with some instructions
      redirect(`/auth/error?error=${error?.message}`);
    }
  }

  // redirect the user to an error page with some instructions
  redirect(`/auth/error?error=No token hash or type`);
}
