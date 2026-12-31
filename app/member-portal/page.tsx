export const dynamic = "force-dynamic";

import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { STUDENTE_PATH as SCHOOL_STUDENT_PATH } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { Display } from "@/components/site/display";
import { EditorialPage } from "@/components/site/editorial-page";
import { SchoolNote } from "@/components/site/school-note";
import s from "@/components/site/editorial.module.css";
import { requireMember } from "@/lib/auth/admin";
import { consentPath } from "@/lib/auth/consent";
import { mustConsent } from "@/lib/auth/consent-server";
import { accountName, cleanSchoolCode } from "@/lib/auth/join";
import { areaAccount } from "@/lib/eventi/area-account";
import { liceiAdminClient, verificaIscrizioniAperte } from "@/lib/eventi/licei-server";
import { createClient } from "@/lib/supabase/server";
import { AdminTools } from "./admin-tools";
import { readCourse, readDocuments, readUpcoming } from "./data";
import { ParticipantSpace, type Role } from "./participant-space";
import type { PartnershipLevel } from "./portal-dashboard";
import p from "./portal.module.css";

export const metadata: Metadata = {
  title: "My space",
  description:
    "Your space for the Agentic AI High School Innovation Program: lessons, project, events and certificate.",
  // Behind authentication and already disallowed in robots.txt. noindex is what
  // actually keeps it out of the index if something links to it.
  robots: { index: false, follow: false },
};

const INSIDE = ["Your lessons, in four phases", "Your project guide", "Talks and dates", "Your certificate"];

/** What a visitor who is not signed in sees. */
function Gate() {
  return (
    <EditorialPage>
      <section className={p.gate}>
        <div className={`${s.wrap} ${p.gateGrid}`}>
          <div>
            <p className={s.eyebrow}>Agentic AI High School Innovation Program</p>
            <Display text="Your space to *learn and build*." className={p.gateTitle} />
            <p className={s.lead}>Sign in to continue your lessons and project, or register for free.</p>
            <div className={s.actions}>
              <Link href="/auth/sign-up" className={s.btn}>
                Register for free
              </Link>
              <Link href="/auth/login" className={s.btnLine}>
                Sign in
              </Link>
            </div>
            <p className={p.gateForgot}>
              <Link href="/auth/forgot-password" className={s.link}>
                First time here, or forgot your password?
              </Link>
            </p>
            <SchoolNote />
          </div>
          <div className={p.gateInside}>
            <h2>Inside</h2>
            <ol>
              {INSIDE.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </EditorialPage>
  );
}

/** "Prof.ssa Maria Rossi" is greeted as Maria. */
const firstName = (name: string) => name.trim().replace(/^((dr|prof|dott|ing)(\.?ssa)?\.?\s+)+/i, "").split(/\s+/)[0] ?? "";

export default async function MemberPortal({ searchParams }: { searchParams: Promise<{ admin?: string | string[]; tool?: string | string[] }> }) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (!user || authError) return <Gate />;

  // Everyone who signs in stays here. Students, teachers and judges of the
  // programmes also get a link to their own area.
  const area = await areaAccount(user.id);

  // Accounts from before the consent, and those made elsewhere. Staff, teachers
  // and judges go on: see mustConsent.
  if (await mustConsent(liceiAdminClient(), user.id, area)) redirect(consentPath("/member-portal"));

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, partnership_level, organisation_name, city, country")
    .eq("id", user.id)
    .maybeSingle();

  const level = (profile?.partnership_level as PartnershipLevel | undefined) ?? "viewer";
  const fullName: string = profile?.full_name?.trim() || "";
  const isAdmin = level === "admin";

  const params = await searchParams;
  if (isAdmin && (params.admin !== undefined || params.tool !== undefined)) {
    return (
      <EditorialPage>
        <AdminTools
          user={{
            email: user.email ?? "",
            sub: user.id,
            full_name: fullName || undefined,
            partnership_level: level,
            display_name: fullName || profile?.organisation_name || user.email || undefined,
          }}
        />
      </EditorialPage>
    );
  }

  // For whoever could join a school. The code is the one the account arrived
  // with, on this device or another: with it the school step is in front, until
  // it is done or skipped. Without it there is only a small row.
  const canJoin = !!area && !area.portale && !area.docente && !area.studente && !area.commissione;
  const joinSchool =
    canJoin && (await verificaIscrizioniAperte(false)).ok
      ? { code: cleanSchoolCode(user.user_metadata?.school_code), name: accountName(user.user_metadata, fullName) }
      : null;

  const guard = await requireMember();
  const [course, upcoming, documents] = await Promise.all([
    guard.client ? readCourse(guard.client, user.id) : null,
    readUpcoming(guard.client),
    guard.client ? readDocuments(guard.client) : [],
  ]);

  // A judge and nothing else: the committee area is what they came for.
  const judgeOnly = !!area?.commissione && !area.studente && !area.docente && !area.portale;

  const role: Role = isAdmin
    ? "Admin"
    : area?.docente
      ? "Teacher"
      : level === "member" || level === "partner"
        ? "Partner"
        : level === "student" || area?.studente
          ? "Student"
          : judgeOnly
            ? "Judge"
            : "Participant";

  return (
    <EditorialPage>
      <ParticipantSpace
        name={firstName(fullName)}
        role={role}
        isAdmin={isAdmin}
        isTeacher={!!area?.docente}
        isSchoolStudent={area?.studente === SCHOOL_STUDENT_PATH}
        universityArea={area?.studente && area.studente !== SCHOOL_STUDENT_PATH ? area.studente : null}
        committeeArea={area?.commissione ?? null}
        judgeOnly={judgeOnly}
        joinSchool={joinSchool}
        course={course}
        upcoming={upcoming}
        documents={documents}
        details={{
          email: user.email ?? "",
          full_name: fullName,
          organisation_name: profile?.organisation_name ?? "",
          city: profile?.city ?? "",
          country: profile?.country ?? "",
        }}
      />
    </EditorialPage>
  );
}
