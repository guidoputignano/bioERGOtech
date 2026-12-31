"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { Photo } from "@/components/site/parts";
import s from "./editorial.module.css";
import i from "./inner.module.css";

export type Role = { id: string; title: string; text: string; cta: { href: string; label: string }; /** A second, smaller way in. */ also?: { href: string; label: string }; photo: Photo; focus?: string };

/**
 * Who are you? Five photographs side by side: the chosen one opens and shows
 * its next step. Each title is a button that says whether its card is open.
 */
export function RolePicker({ roles }: { roles: readonly Role[] }) {
  const [active, setActive] = useState(0);
  return (
    <ul className={i.roles}>
      {roles.map((r, k) => {
        const on = k === active;
        return (
          <li key={r.id} className={i.role} data-on={on || undefined} data-also={r.also ? "" : undefined}>
            <div className={i.rolePhoto}>
              <Image src={r.photo.src} alt="" fill sizes="(max-width: 960px) 100vw, 660px" style={{ objectPosition: r.focus }} />
            </div>
            <h3>
              <button type="button" aria-expanded={on} aria-controls={`role-${r.id}`} onClick={() => setActive(k)}>
                <span>{r.title}</span>
              </button>
            </h3>
            <div className={i.roleMore} id={`role-${r.id}`} inert={!on}>
              <p>{r.text}</p>
              <div className={i.roleLinks}>
                <Link href={r.cta.href} className={s.btn}>
                  {r.cta.label}
                </Link>
                {r.also && (
                  <Link href={r.also.href} className={i.roleAlso}>
                    {r.also.label}
                  </Link>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
