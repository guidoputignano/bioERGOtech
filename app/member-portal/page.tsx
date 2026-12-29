export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { areaAccount, areaAlPostoDelPortale } from "@/lib/eventi/area-account";
import Link from "next/link";
import type { Metadata } from "next";
import BioERGOtechPortal, { type PortalUser, type PartnershipLevel } from "./portal-dashboard";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Research Portal",
  description:
    "The bioERGOtech Foundation research portal: active programmes, methods and evidence, facilities, and the people working on them.",
  // Behind authentication and already disallowed in robots.txt. noindex is what
  // actually keeps it out of the index if something links to it.
  robots: { index: false, follow: false },
};

export default async function MemberPortal() {
  const supabase = await createClient();

  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (!user || authError) {
    return (
      <div style={{ minHeight: "100vh", background: "#fcfdfd", color: "#0b1f1e" }}>
        <Navbar />
        <div style={{ paddingTop: "76px" }}>
          <section className="bg-light-gray" style={{ padding: "64px 0 44px", borderBottom: "1px solid rgba(11,31,30,0.12)" }}>
            <div className="container">
              <div style={{ maxWidth: 680 }}>
                <h1 style={{ fontSize: "clamp(2.4rem, 4.6vw, 3.6rem)", letterSpacing: "-0.04em", marginBottom: 14 }}>
                  Research Portal
                </h1>
                <p style={{ fontSize: 18, color: "var(--text-mid)", lineHeight: 1.55 }}>
                  Where the work is documented. Programmes, methods, facilities,
                  and the people running them.
                </p>
              </div>
            </div>
          </section>

          <section className="section" style={{ paddingTop: "56px", paddingBottom: "72px" }}>
            <div className="container">
              <div style={{ maxWidth: 520 }}>
                <div className="card">
                  <h2 style={{ fontSize: 28, marginBottom: 8 }}>
                    Sign in
                  </h2>
                  <p style={{ color: "var(--text-mid)", marginBottom: 24 }}>
                    Access your bioERGOtech Foundation portal dashboard.
                  </p>
                  <div className="flex flex-col gap-3">
                    <Link
                      href="/auth/login"
                      className="btn-primary text-center w-full"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/auth/sign-up"
                      className="btn-outline text-center w-full"
                    >
                      Create an account
                    </Link>
                  </div>
                  <p style={{ fontSize: 14, color: "var(--text-light)", marginTop: 20 }}>
                    <Link href="/auth/forgot-password" style={{ color: "#007d74", textDecoration: "underline", textUnderlineOffset: "3px" }}>
                      First time, or forgot your password?
                    </Link>
                  </p>
                </div>

                <div style={{ marginTop: 40 }}>
                  <h3 style={{ fontSize: 22, marginBottom: 16 }}>
                    What is inside
                  </h3>
                  <div style={{ borderTop: "1px solid rgba(11,31,30,0.12)" }}>
                    {[
                      "Programmes, with pillar, phase and lead",
                      "Methods and evidence: protocols, reports, shared documents",
                      "Facilities, and how to request instrument use",
                      "People, and what each is working on",
                      "Events",
                    ].map((label) => (
                      <div key={label} style={{ padding: "12px 0", borderBottom: "1px solid rgba(11,31,30,0.12)", color: "var(--text-mid)", fontSize: 15.5 }}>
                        {label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
        <SiteFooter />
      </div>
    );
  }

  // Students of the programmes have their own area and do not use the
  // portal: here they read "Viewer" and find the Foundation's members. They
  // go to their area instead, also when they follow a link or the navbar.
  // Members, partners, staff and teachers keep the portal.
  const alPosto = areaAlPostoDelPortale(await areaAccount(user.id));
  if (alPosto) redirect(alPosto);

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, partnership_level, organisation_name")
    .eq("id", user.id)
    .single();


  // Il fallback torna a "viewer", che e anche il default della tabella profiles.
  //
  // Era stato alzato a "member" perche un viewer non vedeva nulla: la vecchia
  // matrice gli lasciava solo la dashboard. Ora un viewer legge programmi,
  // metodi, persone ed eventi, quindi il motivo e sparito, e le due parti
  // tornano a dire la stessa cosa: le rotte API leggono il livello vero dal
  // profilo, e questa pagina ne inventava uno piu alto per la sola interfaccia.
  const partnershipLevel: PartnershipLevel =
    (profile?.partnership_level as PartnershipLevel) ?? "viewer";

  const fullName = profile?.full_name || "";
  const initials = fullName
    ? fullName.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : user.email!.slice(0, 2).toUpperCase();

  const portalUser: PortalUser = {
    email: user.email!,
    sub: user.id,
    full_name: fullName || undefined,
    partnership_level: partnershipLevel,
    initials,
    display_name: fullName || profile?.organisation_name || user.email!,
  };

  return <BioERGOtechPortal user={portalUser} />;
}
