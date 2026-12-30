"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import c from "@/components/site/chrome.module.css";

// The menu follows the Foundation's positioning: the mission first, then what
// it offers and how to take part. The event, the course, the talks and the
// pages from the years with startups are out of the menu but still online,
// linked from the footer and from /programmes: their URLs are indexed and
// printed material points to them.
const navLinks = [
  { href: "/about-us", label: "Mission" },
  { href: "/programmes", label: "Programmes" },
  { href: "/ambassadors", label: "Ambassadors" },
  { href: "/partner-with-us", label: "Partner with us" },
  { href: "/articles", label: "Stories" },
];

// One way in for visitors: the page where they sign in or register. Whoever is
// signed in sees their space instead.
const access = { href: "/auth/login", label: "Access" };
const space = { href: "/member-portal", label: "My space" };
const involved = { href: "/join-us", label: "Get involved" };
// The event pages are in Italian, and so is their button: it leads to the
// event page, which says on its own whether registrations are open.
const ctaEventi = { href: "/eventi/vivere-piu-a-lungo", label: "L'evento" };

// A session cookie of Supabase, whole or in chunks. The code verifier that a
// sign-up leaves behind has a similar name and is not a session.
const SESSION_COOKIE = /-auth-token(\.\d+)?=/;

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement | null>(null);
  const drawer = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname() ?? "";
  const [signedIn, setSignedIn] = useState(false);
  const eventi = pathname === "/eventi" || pathname.startsWith("/eventi/");
  const account = signedIn ? space : access;
  const azione = eventi ? ctaEventi : account;

  // Follows the session, also when it changes in this tab or another one.
  // Supabase is loaded only for a session cookie or on the sign-in pages:
  // other visitors download nothing and make no request.
  useEffect(() => {
    const cookie = SESSION_COOKIE.test(document.cookie);
    setSignedIn(cookie);
    if (!cookie && !window.location.pathname.startsWith("/auth/")) return;
    let active = true;
    let stop: (() => void) | undefined;
    import("@/lib/supabase/client")
      .then(({ createClient }) => {
        if (!active) return;
        const { data } = createClient().auth.onAuthStateChange((_event, session) => setSignedIn(!!session));
        stop = () => data.subscription.unsubscribe();
      })
      .catch(() => {});
    return () => {
      active = false;
      stop?.();
    };
  }, [pathname]);

  // The open menu covers the page: the page behind it does not scroll, and
  // Escape closes it and gives the focus back to the button.
  useEffect(() => {
    if (!mobileOpen) return;
    const prima = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawer.current?.querySelector<HTMLElement>("a, button")?.focus();
    const chiudi = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        toggle.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !drawer.current) return;
      const items = Array.from(drawer.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    // Turning a tablet to landscape brings the desktop menu back.
    const largo = window.matchMedia("(min-width: 1024px)");
    const allargato = () => largo.matches && setMobileOpen(false);
    document.addEventListener("keydown", chiudi);
    largo.addEventListener("change", allargato);
    return () => {
      document.body.style.overflow = prima;
      document.removeEventListener("keydown", chiudi);
      largo.removeEventListener("change", allargato);
    };
  }, [mobileOpen]);

  const current = (href: string) => (pathname === href || pathname.startsWith(`${href}/`) ? ("page" as const) : undefined);

  return (
    <header className={c.header}>
      <nav className={c.bar} aria-label="Main">
        <Link href="/" className={c.logo}>
          <Image src="/assets/images/Logo/full_bioergotech_nobg.webp" alt="bioERGOtech, home" width={155} height={38} priority />
        </Link>

        <div className={c.desktop}>
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className={c.link} aria-current={current(link.href)}>
              {link.label}
            </Link>
          ))}
          <Link href={involved.href} className={`${c.link} ${c.quiet} ${eventi ? c.wide : ""}`} aria-current={current(involved.href)}>
            {involved.label}
          </Link>
          {azione !== account && (
            <Link href={account.href} className={`${c.link} ${c.quiet}`} aria-current={current(account.href)}>
              {account.label}
            </Link>
          )}
          <Link href={azione.href} className={c.cta} aria-current={current(azione.href)}>
            {azione.label}
          </Link>
        </div>

        <button
          ref={toggle}
          type="button"
          className={c.toggle}
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {mobileOpen ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 6h18M3 12h18M3 18h18" />}
          </svg>
        </button>

        {/* Inside the same nav and right after its button, so the keyboard
            goes straight from one to the other. */}
        {mobileOpen && (
          <div
            id="mobile-menu"
            ref={drawer}
            className={c.drawer}
            role="dialog"
            aria-modal="true"
            aria-label="Main menu"
            onClick={(e) => (e.target as HTMLElement).closest("a") && setMobileOpen(false)}
          >
            {navLinks.map((link) => (
              <Link key={link.href} href={link.href} aria-current={current(link.href)}>
                {link.label}
              </Link>
            ))}
            <Link href={involved.href} aria-current={current(involved.href)}>
              {involved.label}
            </Link>
            {azione !== account && (
              <Link href={account.href} aria-current={current(account.href)}>
                {account.label}
              </Link>
            )}
            <Link href={azione.href} className={c.cta}>
              {azione.label}
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
