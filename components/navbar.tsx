"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
// Keep the tiny module import so the navbar never pulls the full event bundle.
import { ARCHIVE_MODE } from "@/app/eventi/vivere-piu-a-lungo/archivio";

// Clear separation between active student training programmes and research
// programmes, without renaming or removing any indexed route.
const navLinks = [
  { href: "/courses/agentic-ai", label: "AI Course" },
  { href: "/eventi/vivere-piu-a-lungo/licei", label: "Schools" },
  { href: "/programmes", label: "Research" },
  { href: "/eventi/vivere-piu-a-lungo", label: "Events" },
  { href: "/about-us", label: "About" },
  { href: "/articles", label: "Articles" },
];

const accesso = { href: "/auth/login", label: "Log in" };
const account = { href: "/member-portal", label: "My account" };

const primaryCtaEn = { href: "/courses/agentic-ai", label: "Start AI Course" };
const primaryCtaEventi = ARCHIVE_MODE
  ? { href: "/eventi/vivere-piu-a-lungo", label: "Archivio evento" }
  : { href: "/eventi/vivere-piu-a-lungo#iscrizione", label: "Iscriviti all'evento" };

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname() ?? "";
  const isEventRoute = pathname === "/eventi" || pathname.startsWith("/eventi/");
  const cta = isEventRoute ? primaryCtaEventi : primaryCtaEn;

  // Students of the programmes see their own area when signed in. Checked
  // only when a Supabase session cookie is present so visitors make no extra request.
  const [portale, setPortale] = useState(accesso);

  useEffect(() => {
    if (!document.cookie.includes("-auth-token")) return;
    setPortale(account);
    let attivo = true;
    fetch("/api/account/area", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { area?: { href: string; etichetta: string } | null } | null) => {
        if (attivo && d?.area?.href?.startsWith("/")) {
          setPortale({ href: d.area.href, label: d.area.etichetta });
        }
      })
      .catch(() => {});
    return () => {
      attivo = false;
    };
  }, []);

  const isLinkActive = (href: string) => {
    if (href === "/eventi/vivere-piu-a-lungo") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      <div
        id="progressBar"
        className="fixed top-0 left-0 h-[2px] bg-[#00665F] z-[9999] w-0 transition-[width] duration-200"
      />

      <nav
        id="navbar"
        aria-label="Primary"
        className="navbar fixed top-0 left-0 right-0 z-[1000] bg-[#F3EEE3]/95 backdrop-blur-sm border-b border-[#DDD6C8]"
      >
        <div className="max-w-[1240px] mx-auto px-6 flex items-center justify-between h-[72px]">
          <Link
            href="/"
            className="flex items-center gap-2.5 no-underline shrink-0"
            aria-label="bioERGOtech Foundation home"
          >
            <Image
              src="/assets/images/Logo/full_bioergotech.webp"
              alt="bioERGOtech Foundation"
              width={154}
              height={34}
              className="mix-blend-multiply"
              style={{ objectFit: "contain" }}
              priority
            />
          </Link>

          {/* Desktop navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = isLinkActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`px-3.5 py-2 text-[0.875rem] font-medium transition-colors rounded-[4px] ${
                    active
                      ? "text-[#00665F] bg-[#E3F1EF]/70 font-semibold"
                      : "text-[#171714] hover:text-[#00665F] hover:bg-[#E3F1EF]/40"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <span className="h-4 w-px bg-[#DDD6C8] mx-2" aria-hidden="true" />

            <Link
              key={portale.href}
              href={portale.href}
              className="px-3 py-2 text-[0.875rem] font-medium text-[#525049] hover:text-[#00665F] transition-colors"
            >
              {portale.label}
            </Link>

            <Link
              key={cta.href}
              href={cta.href}
              className="ml-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-[4px] bg-[#00665F] hover:bg-[#004E48] text-white text-[0.85rem] font-semibold transition-colors"
            >
              <span>{cta.label}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            className="lg:hidden inline-flex items-center justify-center p-2 rounded-[4px] text-[#171714] hover:bg-[#DDD6C8]/40 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Mobile menu panel */}
        {mobileOpen && (
          <div className="lg:hidden bg-[#FAF7F0] border-t border-[#DDD6C8] px-6 py-4">
            <div className="flex flex-col divide-y divide-[#E6E0D3]">
              {navLinks.map((link) => {
                const active = isLinkActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`py-3 text-[0.95rem] font-medium transition-colors ${
                      active ? "text-[#00665F] font-semibold" : "text-[#171714]"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <Link
                href={portale.href}
                onClick={() => setMobileOpen(false)}
                className="py-3 text-[0.95rem] font-semibold text-[#00665F]"
              >
                {portale.label}
              </Link>
            </div>

            <Link
              href={cta.href}
              onClick={() => setMobileOpen(false)}
              className="mt-4 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-[4px] bg-[#00665F] hover:bg-[#004E48] text-white font-semibold text-[0.95rem]"
            >
              <span>{cta.label}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </nav>
    </>
  );
}
