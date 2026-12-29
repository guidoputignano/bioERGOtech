"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent } from "react";
import { nextTab } from "@/lib/roving";
import type { Member } from "@/lib/team";
import s from "./editorial.module.css";
import i from "./inner.module.css";

type Group = { id: string; label: string; people: Member[] };

/** The people, as a wall of portraits. The chips choose the group; every name stays in the page. */
export function TeamWall({ title, groups }: { title: string; groups: Group[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent) => {
    const to = nextTab(e.key, active, groups.length);
    if (to === undefined) return;
    e.preventDefault();
    setActive(to);
    tabs.current[to]?.focus();
  };

  return (
    <>
      <div className={`${s.wrap} ${i.head}`}>
        <h2 className={s.h2}>{title}</h2>
        <div className={i.chips} role="tablist" aria-label="Choose a group" onKeyDown={onKeyDown}>
          {groups.map((g, k) => (
            <button
              key={g.id}
              ref={(el) => {
                tabs.current[k] = el;
              }}
              type="button"
              role="tab"
              id={`team-tab-${g.id}`}
              aria-selected={k === active}
              aria-controls={`team-${g.id}`}
              tabIndex={k === active ? 0 : -1}
              onClick={() => setActive(k)}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>
      {groups.map((g, k) => (
        <div key={g.id} role="tabpanel" id={`team-${g.id}`} aria-labelledby={`team-tab-${g.id}`} hidden={k !== active}>
          <ul className={`${i.wall} ${g.people.length < 7 ? i.wallWide : ""}`}>
            {g.people.map((p) => (
              <li key={p.name} className={i.face}>
                <Image src={p.img} alt={`Portrait of ${p.name}`} fill sizes="(max-width: 620px) 50vw, 25vw" />
                <div className={i.faceName}>
                  <h3>{p.name}</h3>
                  {p.role}
                  {p.href && (
                    <>
                      <br />
                      <Link href={p.href}>Research and publications</Link>
                    </>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
