import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Navbar } from "@/components/navbar";
import { SiteFooter } from "@/components/site-footer";
import { CommissioneConsole } from "./CommissioneConsole";
import { COMMISSIONE_PATH, LICEI_PATH } from "../content";
import { sceltaAltri } from "../smistamento";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Commissione di valutazione . Percorso licei",
  robots: { index: false, follow: false },
};

export default async function CommissionePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  // ?altri=10 dall'email dell'offerta: preseleziona la scelta, non affida niente.
  const altri = sceltaAltri((await searchParams).altri);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <>
        <Navbar />
        <div style={{ paddingTop: "110px", minHeight: "70vh" }} className="bg-light-gray">
          <div className="container mx-auto px-6 py-16">
            <div className="card max-w-md mx-auto text-center">
              <h1 className="text-2xl font-bold text-gray-800 mb-2">Area riservata</h1>
              <p className="text-gray-600 mb-6">
                Questa area è riservata ai membri della Commissione di valutazione. Acceda con
                l&apos;email a cui ha ricevuto la nomina.
              </p>
              <div className="flex flex-col gap-3">
                <Link
                  href={
                    altri
                      ? `/auth/login?returnTo=${encodeURIComponent(`${COMMISSIONE_PATH}?altri=${altri}#altri`)}`
                      : `/auth/login?returnTo=${encodeURIComponent(COMMISSIONE_PATH)}`
                  }
                  className="btn-primary"
                >
                  Accedi
                </Link>
                <Link href={LICEI_PATH} className="btn-outline">
                  Torna al bando
                </Link>
              </div>
            </div>
          </div>
        </div>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div style={{ paddingTop: "90px", minHeight: "80vh" }} className="bg-light-gray">
        <div className="container mx-auto px-6 py-10" translate="no">
          <div style={{ maxWidth: 900, margin: "0 auto" }}>
            <CommissioneConsole altriScelti={altri} />
          </div>
        </div>
      </div>
      <SiteFooter />
    </>
  );
}
