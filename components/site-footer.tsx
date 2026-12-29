import Link from "next/link";
import { CookieSettingsButton } from "@/components/cookie-settings-button";
import { SOCIAL } from "@/lib/social";
import s from "@/app/ribbon-chrome.module.css";

const LEARN_LINKS = [
  { href: "/courses/agentic-ai", label: "Agentic AI course" },
  { href: "/eventi/vivere-piu-a-lungo/licei", label: "School programme" },
  { href: "/eventi/vivere-piu-a-lungo/universita", label: "University track" },
  { href: "/eventi/vivere-piu-a-lungo/talk", label: "Talks with experts" },
  { href: "/eventi/vivere-piu-a-lungo", label: "Vivere più a lungo 2026" },
];

const RESEARCH_LINKS = [
  { href: "/programmes", label: "Research programmes" },
  { href: "/agents", label: "Software and agents" },
  { href: "/navigator", label: "Grant and Funding Navigator" },
  { href: "/partner-with-us", label: "Partner with us" },
  { href: "/build-with-us", label: "Build with us" },
  { href: "/join-us", label: "Join us" },
];

const FOUNDATION_LINKS = [
  { href: "/about-us", label: "About us" },
  { href: "/people", label: "People" },
  { href: "/taranto", label: "Taranto" },
  { href: "/articles", label: "Articles" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

export function SiteFooter() {
  return (
    <footer className={`${s.footer} no-print`}>
      <div className={s.footerWrap}>
        <div className={s.footerGrid}>
          <div>
            <Link href="/" className={s.footerLogoLink} aria-label="bioERGOtech Foundation home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/images/Logo/short_logo.webp"
                alt=""
                className={s.brandMark}
                width={30}
                height={30}
              />
              <span className={s.brandWordmark}>bioERGOtech</span>
            </Link>
            <p className={s.footerNote}>
              Fondazione bioERGOtech ETS is a non-profit research foundation in Taranto, founded in
              April 2025 under the Italian Third Sector Code.
            </p>
            <div className={s.footerAddress}>
              <span>Via Ciro Giovinazzi 70, 74123 Taranto, Italy</span>
              <a href="mailto:info@bioergotech.org" className={s.footerInlineLink}>
                info@bioergotech.org
              </a>
            </div>
            <div className={s.footerSocial}>
              <a
                href={SOCIAL.linkedin}
                target="_blank"
                rel="noreferrer"
                className={s.footerSocialLink}
              >
                LinkedIn
              </a>
              <a
                href={SOCIAL.instagram}
                target="_blank"
                rel="noreferrer"
                className={s.footerSocialLink}
              >
                Instagram
              </a>
            </div>
          </div>

          <div className={s.footerCol}>
            <h3>Learn</h3>
            <ul>
              {LEARN_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={s.footerCol}>
            <h3>Research</h3>
            <ul>
              {RESEARCH_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={s.footerCol}>
            <h3>Foundation</h3>
            <ul>
              {FOUNDATION_LINKS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={s.footerBottom}>
          <span>&copy; 2026 Fondazione bioERGOtech ETS. All rights reserved.</span>
          <div className={s.footerLegal}>
            <Link href="/legal/privacy">Privacy Policy</Link>
            <Link href="/cookie-policy">Cookie Policy</Link>
            <CookieSettingsButton
              label="Cookie settings"
              style={{
                color: "#8896A6",
                fontSize: "13.5px",
                textDecoration: "underline",
                textUnderlineOffset: "3px",
              }}
            />
          </div>
        </div>
      </div>
    </footer>
  );
}
