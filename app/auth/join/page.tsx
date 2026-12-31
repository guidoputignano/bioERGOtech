import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { REFERENTE_PATH, STUDENTE_PATH } from "@/app/eventi/vivere-piu-a-lungo/licei/content";
import { AuthShell } from "@/components/site/auth-shell";
import a from "@/components/site/auth.module.css";
import s from "@/components/site/editorial.module.css";
import { consentPath } from "@/lib/auth/consent";
import { currentConsent } from "@/lib/auth/consent-server";
import { accountName, cleanSchoolCode, joinPath } from "@/lib/auth/join";
import { liceiAdminClient, verificaIscrizioniAperte } from "@/lib/eventi/licei-server";
import { legameScuola } from "@/lib/eventi/licei-scuola";
import { createClient } from "@/lib/supabase/server";
import { JoinSchool } from "./join-school";
import { SignedInAs } from "./signed-in-as";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Join your school" };

const MY_SPACE = "/member-portal";

/**
 * The code of the school. Teachers share /join?code=LIC-XXXXXXXX. Visitors
 * register or sign in first, and the code comes back with them. Whoever opens
 * the page without a code can write one.
 */
export default async function JoinPage({ searchParams }: { searchParams: Promise<{ school?: string | string[] }> }) {
  const { school } = await searchParams;
  const code = cleanSchoolCode(Array.isArray(school) ? school[0] : school);
  const here = joinPath(code);

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const gate = await verificaIscrizioniAperte(false);
    if (gate.ok) redirect(`/auth/sign-up?returnTo=${encodeURIComponent(here)}`);
    return (
      <Closed>
        <Link href="/auth/sign-up" className={s.btn}>
          Register for the online course
        </Link>
        <Link href={`/auth/login?returnTo=${encodeURIComponent(here)}`} className={s.btnLine}>
          Sign in
        </Link>
      </Closed>
    );
  }

  const client = liceiAdminClient();
  const [link, { data: profile }] = await Promise.all([
    client ? legameScuola(client, user.id) : ({ tipo: "libero" } as const),
    supabase.from("profiles").select("full_name, partnership_level").eq("id", user.id).maybeSingle(),
  ]);
  const staff = profile?.partnership_level === "admin";
  const name = accountName(user.user_metadata, profile?.full_name);
  const account = <SignedInAs email={user.email ?? ""} returnTo={here} />;

  if (link.tipo === "docente") {
    return (
      <AuthShell title="This page is for students" lead="You are signed in as a teacher. Your students open this link, register and find your school code already filled in.">
        <div className={a.stack}>
          <Link href={REFERENTE_PATH} className={s.btn}>
            Open teacher console
          </Link>
        </div>
        {account}
      </AuthShell>
    );
  }

  if (link.tipo === "altro_ruolo") {
    return (
      <AuthShell title="This page is for students" lead="Your account has another role in our programmes, so it cannot join a school as a student.">
        <div className={a.stack}>
          <Link href={MY_SPACE} className={s.btn}>
            Go to My space
          </Link>
        </div>
        {account}
      </AuthShell>
    );
  }

  const gate = await verificaIscrizioniAperte(staff);
  const open = gate.ok;
  // Before any form of this page: the consent to the documents in force, which
  // the registration with the school refers to. Staff trying the step out give
  // it too, because what they send is saved like everyone else's.
  const consentFirst = async () => {
    if (client && (await currentConsent(client, user.id)) === null) redirect(consentPath(here));
  };

  if (link.tipo === "iscritto") {
    const confirmed = link.stato === "confermata";
    if (!confirmed && open) await consentFirst();
    return (
      <AuthShell
        title="You have joined your school"
        lead={
          confirmed
            ? `${link.istituto} has confirmed your place.`
            : `${link.istituto} has your registration. Your teacher now confirms your place, and we email you when it is done.`
        }
      >
        <div className={a.stack}>
          <Link href={confirmed ? STUDENTE_PATH : MY_SPACE} className={s.btn}>
            {confirmed ? "Open student area" : "Continue"}
          </Link>
        </div>
        {!confirmed && open && (
          <details className={a.another}>
            <summary>Wrong school? Enter another code</summary>
            <JoinSchool name={name} skippable={false} />
          </details>
        )}
        {account}
      </AuthShell>
    );
  }

  if (!open) {
    return (
      <Closed account={account}>
        <Link href={MY_SPACE} className={s.btn}>
          Continue
        </Link>
      </Closed>
    );
  }

  // Someone who signed in with Google, or had an account already, has the code
  // only in this address. With the account it is there for My space too, if they
  // leave before joining. If it cannot be saved, the step here works all the same.
  if (code && user.user_metadata?.school_code !== code) {
    const { error } = await supabase.auth.updateUser({ data: { school_code: code } });
    if (error) console.error("Join your school, code not kept:", error.message);
  }
  await consentFirst();

  return (
    <AuthShell
      title="Join your school"
      lead={code ? "Add your class, so your teacher can find you." : "Add your school code, so your teacher can find you."}
    >
      {staff && (
        <p className={a.notice}>
          <b>Staff preview.</b> What you send from here is saved for real, also while registration is closed.
        </p>
      )}
      <JoinSchool code={code} name={name} />
      {account}
    </AuthShell>
  );
}

function Closed({ account, children }: { account?: ReactNode; children: ReactNode }) {
  return (
    <AuthShell
      title="School registration is closed"
      lead="Your teacher will tell you when you can join with your school code. The online course is open to everyone."
    >
      <div className={a.stack}>{children}</div>
      {account}
    </AuthShell>
  );
}
