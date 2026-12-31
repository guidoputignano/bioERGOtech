import { schoolCodeIn } from "@/lib/auth/join";
import { liceiAdminClient } from "@/lib/eventi/licei-server";
import { scuolaDaCodice } from "@/lib/eventi/licei-scuola";

/**
 * The school that invited the visitor, for the sign-in and sign-up pages
 * opened from a teacher's link, or null. Only its name, which is public. A
 * code that does not work is dealt with on /auth/join, where it can be corrected.
 */
export async function invitingSchool(returnTo: string | string[] | undefined): Promise<string | null> {
  const code = schoolCodeIn(Array.isArray(returnTo) ? returnTo[0] : returnTo);
  const client = code ? liceiAdminClient() : null;
  if (!client) return null;
  const school = await scuolaDaCodice(client, code);
  return school.esito === "trovata" ? school.istituto : null;
}
