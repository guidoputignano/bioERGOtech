"use client";

import { useEffect, useRef } from "react";

/**
 * Apre il regolamento quando un link punta a una sua ancora interna. Oltre a
 * hashchange si ascoltano i clic: hashchange non arriva se l'ancora è già
 * nell'indirizzo, né quando a navigare è il Link di Next.
 */
export function RegolamentoDetails({
  id,
  className,
  children,
}: {
  id: string;
  className: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const apri = (hash: string) => {
      const section = document.getElementById(hash.slice(1));
      if (section && ref.current?.contains(section)) {
        ref.current.open = true;
        requestAnimationFrame(() => section.scrollIntoView({ block: "start" }));
      }
    };
    const apriPerAncora = () => apri(window.location.hash);
    const apriPerClic = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (link?.hash && link.origin === window.location.origin && link.pathname === window.location.pathname) apri(link.hash);
    };
    apriPerAncora();
    window.addEventListener("hashchange", apriPerAncora);
    document.addEventListener("click", apriPerClic);
    return () => {
      window.removeEventListener("hashchange", apriPerAncora);
      document.removeEventListener("click", apriPerClic);
    };
  }, []);

  return (
    <details ref={ref} id={id} className={className}>
      {children}
    </details>
  );
}
