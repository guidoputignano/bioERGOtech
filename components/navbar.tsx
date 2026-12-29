"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import s from "@/app/ribbon-chrome.module.css";

const LEFT_LINKS = [
  { href: "/courses/agentic-ai", label: "AI course", match: "/courses" },
  { href: "/eventi/vivere-piu-a-lungo/licei", label: "Schools", match: "/eventi/vivere-piu-a-lungo/licei" },
  { href: "/programmes", label: "Research", match: "/programmes" },
];

const RIGHT_LINKS = [
  { href: "/eventi/vivere-piu-a-lungo", label: "Events", match: "/eventi/vivere-piu-a-lungo" },
  { href: "/about-us", label: "About", match: "/about-us" },
];

const MOBILE_EXTRA_LINKS = [
  { href: "/navigator", label: "Grant Navigator" },
  { href: "/partner-with-us", label: "Partner with us" },
  { href: "/taranto", label: "Taranto" },
  { href: "/articles", label: "Articles" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname() ?? "";
  const isHome = pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [accountLink, setAccountLink] = useState({
    href: "/auth/login",
    label: "Log in",
  });
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  // Preserve dynamic signed-in area lookup only when a Supabase auth cookie exists.
  useEffect(() => {
    if (!document.cookie.includes("-auth-token")) return;
    setAccountLink({ href: "/member-portal", label: "My account" });
    let active = true;
    fetch("/api/account/area", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { area?: { href: string; etichetta: string } | null } | null) => {
        if (active && d?.area?.href?.startsWith("/")) {
          setAccountLink({ href: d.area.href, label: d.area.etichetta });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
    menuButtonRef.current?.focus();
  };

  const isLinkActive = (href: string, match: string) => {
    if (href === "/eventi/vivere-piu-a-lungo") {
      return pathname === href || (pathname.startsWith(`${href}/`) && !pathname.startsWith(`${href}/licei`));
    }
    return pathname === match || pathname.startsWith(`${match}/`);
  };

  const navClasses = isHome
    ? `${s.nav} ${scrolled ? s.navHeroScrolled : s.navHeroTop}`
    : s.nav;

  return (
    <>
      <header className={`${navClasses} no-print`}>
        <div className={s.navInner}>
          <nav className={s.navLeft} aria-label="Primary">
            {LEFT_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${s.navLink} ${isLinkActive(item.href, item.match) ? s.navLinkActive : ""}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <Link href="/" className={s.navLogoLink} aria-label="bioERGOtech Foundation home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/images/Logo/full_bioergotech_nobg.webp"
              alt="bioERGOtech"
              className={s.navLogo}
              width={160}
              height={32}
            />
          </Link>

          <nav className={s.navRight} aria-label="Secondary">
            {RIGHT_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`${s.navLink} ${isLinkActive(item.href, item.match) ? s.navLinkActive : ""}`}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={accountLink.href}
              className={`${s.navLink} ${pathname === accountLink.href ? s.navLinkActive : ""}`}
            >
              {accountLink.label}
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              className={s.menuBtn}
              aria-expanded={menuOpen}
              aria-controls="site-mobile-menu"
              onClick={() => setMenuOpen(true)}
            >
              Menu
            </button>
          </nav>
        </div>
      </header>

      {menuOpen && (
        <div
          ref={drawerRef}
          id="site-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          tabIndex={-1}
          style={{ outline: "none" }}
          className={`${s.mobileDrawer} no-print`}
        >
          <div className={s.mobileDrawerTop}>
            <Link
              href="/"
              className={s.drawerBrandLink}
              onClick={() => setMenuOpen(false)}
              aria-label="bioERGOtech Foundation home"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/images/Logo/short_logo.webp"
                alt=""
                className={s.brandMark}
                width={28}
                height={28}
              />
              <span className={s.brandWordmark}>bioERGOtech</span>
            </Link>
            <button
              type="button"
              className={s.drawerCloseBtn}
              onClick={closeMenu}
              aria-label="Close navigation menu"
            >
              Close
            </button>
          </div>

          <nav className={s.drawerNav} aria-label="Mobile navigation">
            {[...LEFT_LINKS, ...RIGHT_LINKS].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={s.drawerMainLink}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className={s.drawerSubLinks}>
            {MOBILE_EXTRA_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={s.drawerQuietLink}
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={accountLink.href}
              className={s.drawerQuietLink}
              onClick={() => setMenuOpen(false)}
            >
              {accountLink.label}
            </Link>
          </div>

          <div className={s.drawerBottom}>
            <Link
              href="/courses/agentic-ai"
              className={s.drawerCta}
              onClick={() => setMenuOpen(false)}
            >
              <span>Start the free AI course</span>
              <span className={s.drawerCtaArrow} aria-hidden="true">
                <svg viewBox="0 0 20 20" fill="none">
                  <path d="M3 10h13M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" />
                </svg>
              </span>
            </Link>
            <p className={s.drawerMeta}>Fondazione bioERGOtech ETS · Taranto, Italy</p>
          </div>
        </div>
      )}
    </>
  );
}
