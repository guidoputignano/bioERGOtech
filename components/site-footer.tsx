import Link from "next/link";
import Image from "next/image";
import { Mail, MapPin, ArrowUpRight } from "lucide-react";
import { CookieSettingsButton } from "@/components/cookie-settings-button";
import { SOCIAL } from "@/lib/social";

export function SiteFooter() {
  return (
    <footer className="bg-[#171714] text-[#F3EEE3] border-t border-[#2D2C27]">
      <div className="max-w-[1240px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-12 border-b border-[#2D2C27]">
          {/* Colophon */}
          <div className="md:col-span-4">
            <Link
              href="/"
              className="inline-flex items-center gap-3 mb-5 no-underline"
            >
              <Image
                src="/assets/images/Logo/short_logo.webp"
                alt="bioERGOtech Foundation"
                width={32}
                height={32}
                style={{ objectFit: "contain" }}
              />
              <span className="font-serif text-[1.25rem] font-medium tracking-tight text-[#F3EEE3]">
                bioERGOtech
              </span>
            </Link>
            <p className="text-[#C8C3B8] text-[0.9rem] leading-relaxed max-w-xs mb-5">
              A non-profit life-sciences research foundation in Taranto, Italy.
              Supporting researchers and running free education programmes for
              high-school and university students.
            </p>
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.08em] text-[#2EC4B6] mb-5">
              Biology, therefore technology
            </p>
            <div className="flex items-center gap-4 text-[0.82rem]">
              <a
                href={SOCIAL.linkedin}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#C8C3B8] hover:text-[#2EC4B6] transition-colors"
              >
                LinkedIn
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <span className="text-[#45433C]" aria-hidden="true">/</span>
              <a
                href={SOCIAL.instagram}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[#C8C3B8] hover:text-[#2EC4B6] transition-colors"
              >
                Instagram
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Education */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-[0.72rem] uppercase tracking-[0.09em] text-[#2EC4B6] mb-4 font-medium">
              Student Training
            </h4>
            <ul className="space-y-2.5 text-[0.88rem] list-none p-0 m-0">
              {[
                { href: "/courses/agentic-ai", label: "Agentic AI Online Course" },
                { href: "/eventi/vivere-piu-a-lungo/licei", label: "School Programme (Taranto)" },
                { href: "/eventi/vivere-piu-a-lungo/universita", label: "University Track" },
                { href: "/eventi/vivere-piu-a-lungo/talk", label: "Talks with Experts" },
                { href: "/eventi/vivere-piu-a-lungo", label: "Vivere più a lungo (Archive)" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-[#C8C3B8] hover:text-[#F3EEE3] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Research & Ecosystem */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-[0.72rem] uppercase tracking-[0.09em] text-[#2EC4B6] mb-4 font-medium">
              Research &amp; Ecosystem
            </h4>
            <ul className="space-y-2.5 text-[0.88rem] list-none p-0 m-0">
              {[
                { href: "/programmes", label: "Research Programmes" },
                { href: "/agents", label: "Software Artefacts" },
                { href: "/people", label: "Principal Investigators" },
                { href: "/navigator", label: "Grant & Funding Navigator" },
                { href: "/taranto", label: "Taranto" },
                { href: "/partner-with-us", label: "Partner With Us" },
                { href: "/build-with-us", label: "Build With Us" },
                { href: "/join-us", label: "Join Us" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-[#C8C3B8] hover:text-[#F3EEE3] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Foundation & Contact */}
          <div className="md:col-span-2">
            <h4 className="font-mono text-[0.72rem] uppercase tracking-[0.09em] text-[#2EC4B6] mb-4 font-medium">
              Foundation
            </h4>
            <ul className="space-y-2.5 text-[0.88rem] list-none p-0 m-0 mb-6">
              {[
                { href: "/about-us", label: "About Us" },
                { href: "/articles", label: "Articles" },
                { href: "/careers", label: "Careers" },
                { href: "/contact", label: "Contact" },
                { href: "/member-portal", label: "Research Portal" },
              ].map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-[#C8C3B8] hover:text-[#F3EEE3] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="space-y-2 text-[0.82rem] text-[#A8A399]">
              <a
                href="mailto:info@bioergotech.org"
                className="flex items-center gap-2 hover:text-[#2EC4B6] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#2EC4B6] shrink-0" aria-hidden="true" />
                <span>info@bioergotech.org</span>
              </a>
              <p className="flex items-start gap-2 leading-snug">
                <MapPin className="w-3.5 h-3.5 text-[#2EC4B6] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Via Ciro Giovinazzi 70, 74123 Taranto, Italy</span>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-[0.78rem] text-[#9A958B]">
          <p className="font-mono">
            &copy; 2026 Fondazione bioERGOtech ETS. All rights reserved.
          </p>
          <div className="flex items-center gap-5 flex-wrap justify-center">
            <Link href="/legal/privacy" className="hover:text-[#F3EEE3] transition-colors">
              Privacy Policy
            </Link>
            <Link href="/cookie-policy" className="hover:text-[#F3EEE3] transition-colors">
              Cookie Policy
            </Link>
            <CookieSettingsButton
              label="Cookie settings"
              style={{ color: "#9A958B", fontSize: "0.78rem" }}
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
