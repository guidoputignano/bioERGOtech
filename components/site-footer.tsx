import Link from "next/link";
import Image from "next/image";
import { CookieSettingsButton } from "@/components/cookie-settings-button";
import { SOCIAL } from "@/lib/social";
import c from "@/components/site/chrome.module.css";

const EVENTO = "/eventi/vivere-piu-a-lungo";

/** Every public section of the site, so that nothing online is out of reach. */
const COLUMNS = [
  {
    title: "Foundation",
    links: [
      { href: "/about-us", label: "Mission" },
      { href: "/people", label: "Researchers" },
      { href: "/articles", label: "Stories" },
      { href: "/taranto", label: "Taranto" },
      { href: "/careers", label: "Careers" },
      { href: "/contact", label: "Contact us" },
    ],
  },
  {
    title: "Programmes",
    links: [
      { href: "/programmes", label: "All programmes" },
      { href: `${EVENTO}/licei`, label: "High-school programme" },
      { href: `${EVENTO}/universita`, label: "University track" },
      { href: "/courses/agentic-ai", label: "Online course" },
      { href: "/auth/sign-up", label: "Register for free" },
      { href: `${EVENTO}/talk`, label: "Talks with experts" },
      { href: EVENTO, label: "Vivere più a lungo, the event" },
    ],
  },
  {
    title: "Network",
    links: [
      { href: "/ambassadors", label: "Ambassadors" },
      { href: "/mentors", label: "Mentors" },
      { href: "/partner-with-us", label: "Partner with us" },
      { href: "/partner-projects", label: "Partner projects" },
      { href: "/join-us", label: "Get involved" },
      { href: "/member-portal", label: "My space" },
      { href: "/build-with-us", label: "Build with us" },
      { href: "/navigator", label: "Grant and funding navigator" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className={c.footer}>
      <div className={c.footerWrap}>
        {/* The name, read as the sentence it hides. */}
        <div className={c.signature}>
          <p className={c.signatureName}>
            bio, <em lang="la">ergo</em>, tech.
          </p>
          <p className={c.signatureText}>Biology, therefore technology.</p>
        </div>
        <div className={c.footerTop}>
          <div className={c.footerBrand}>
            <Link href="/" className={c.brand}>
              <Image src="/assets/images/Logo/short_logo.webp" alt="" width={36} height={31} />
              bioERGOtech Foundation
            </Link>
            <p className={c.brandText}>
              Advancing the life sciences across Italy and Europe. Free for students and schools.
            </p>
            <div className={c.social}>
              {[
                { href: SOCIAL.linkedin, icon: "fab fa-linkedin-in", label: "bioERGOtech on LinkedIn" },
                { href: SOCIAL.instagram, icon: "fab fa-instagram", label: "bioERGOtech on Instagram" },
              ].map((s) => (
                <a key={s.href} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label}>
                  <i className={s.icon} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {COLUMNS.map((col) => (
            <div key={col.title}>
              <h2>{col.title}</h2>
              <ul>
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2>Legal &amp; Privacy</h2>
            <ul>
              <li>
                <Link href="/legal/privacy">Privacy policy</Link>
              </li>
              <li>
                <Link href="/cookie-policy">Cookie policy</Link>
              </li>
              <li>
                <CookieSettingsButton label="Cookie settings" />
              </li>
            </ul>
          </div>
        </div>

        <div className={c.registration}>
          <p>
            Fondazione bioERGOtech ETS, C.F. 90287640735. Via Ciro Giovinazzi 70, 74123 Taranto, Italy.{" "}
            <a href="mailto:info@bioergotech.org">info@bioergotech.org</a>
          </p>
          <p>&copy; {new Date().getFullYear()} bioERGOtech Foundation. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
