"use client";

import { useEffect, useRef } from "react";

/** Apre il regolamento quando un vecchio link punta a una sua ancora interna. */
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
    const apriPerAncora = () => {
      const target = window.location.hash.slice(1);
      const section = target ? document.getElementById(decodeURIComponent(target)) : null;
      if (section && ref.current?.contains(section)) {
        ref.current.open = true;
        requestAnimationFrame(() => section.scrollIntoView({ block: "start" }));
      }
    };
    apriPerAncora();
    window.addEventListener("hashchange", apriPerAncora);
    return () => window.removeEventListener("hashchange", apriPerAncora);
  }, []);

  return (
    <details ref={ref} id={id} className={className}>
      {children}
    </details>
  );
}
