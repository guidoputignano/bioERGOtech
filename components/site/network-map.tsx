"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ITALIAN_REGIONS, ITALY_VIEWBOX, MACRO_REGIONS, REGION_CENTRES, REGION_LINKS, regionByName, regionsOf } from "@/lib/italy-regions";
import s from "./editorial.module.css";

/** Fired when a region is chosen on /ambassadors; the application form listens to it. */
export const REGION_EVENT = "bioergotech:ambassador-region";

const applyHref = (region: string) => `/ambassadors?region=${encodeURIComponent(region)}#apply`;
const announce = (region: string) => window.dispatchEvent(new CustomEvent(REGION_EVENT, { detail: region }));

/**
 * The 20 regions. Pointing at a region shows it in the inspector;
 * a click, a tap, the arrow keys or the list keep it there. For assistive
 * technology the map is a group of radio buttons, one per region.
 */
export function NetworkMap({ children, list = false }: { children?: ReactNode; /** Also lists every region below the map. */ list?: boolean }) {
  const [chosen, setChosen] = useState("Lazio");
  const [hovered, setHovered] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const paths = useRef<Record<string, SVGPathElement | null>>({});
  const active = hovered ?? chosen;
  const region = regionByName(active) ?? ITALIAN_REGIONS[0];
  const [cx, cy] = REGION_CENTRES[active];

  const choose = (name: string) => {
    setHovered(null);
    setLocked(true);
    setChosen(name);
  };
  // Until a region is clicked, the last one pointed at stays in the inspector,
  // so the cursor can travel from the map to its button.
  const leave = () => {
    if (hovered && !locked) setChosen(hovered);
    setHovered(null);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === " " || e.key === "Enter") {
      const focusedRegion = (e.target as SVGPathElement).dataset.region;
      if (focusedRegion) {
        e.preventDefault();
        choose(focusedRegion);
      }
      return;
    }
    const i = ITALIAN_REGIONS.findIndex((r) => r.name === chosen);
    const n = ITALIAN_REGIONS.length;
    const next = {
      ArrowRight: (i + 1) % n,
      ArrowDown: (i + 1) % n,
      ArrowLeft: (i + n - 1) % n,
      ArrowUp: (i + n - 1) % n,
      Home: 0,
      End: n - 1,
    }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const { name } = ITALIAN_REGIONS[next];
    choose(name);
    paths.current[name]?.focus();
  };

  return (
    <>
      <div className={s.network}>
        <div>
          {children}
          <div className={s.inspector}>
            <p className={s.inspectorTop}>
              <span>{region.macro}</span>
              <span className={s.inspectorStatus}>Applications open</span>
            </p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.h3
                key={active}
                className={s.inspectorName}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.16 }}
              >
                {active}
              </motion.h3>
            </AnimatePresence>
            <p className={s.inspectorText}>We are looking for Ambassadors to help build this regional chapter.</p>
            <div className={s.inspectorFoot}>
              <Link href={applyHref(active)} className={s.btn} onClick={() => announce(active)}>
                Apply for {active}
              </Link>
              <label className={s.inspectorPick}>
                Choose another region
                <select name="region-picker" value={active} onChange={(e) => choose(e.target.value)}>
                  {MACRO_REGIONS.map((m) => (
                    <optgroup key={m} label={m}>
                      {regionsOf(m).map((r) => (
                        <option key={r.name}>{r.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>

        <svg
          className={s.map}
          viewBox={ITALY_VIEWBOX}
          role="radiogroup"
          aria-label="Map of Italy. Choose one of the 20 regions."
          onKeyDown={onKeyDown}
          onMouseLeave={leave}
        >
          {ITALIAN_REGIONS.map((r) => (
            <path
              key={r.name}
              ref={(el) => {
                paths.current[r.name] = el;
              }}
              d={r.d}
              data-region={r.name}
              role="radio"
              aria-checked={r.name === chosen}
              aria-label={`${r.name}, ${r.macro}`}
              tabIndex={r.name === chosen ? 0 : -1}
              className={`${s.region} ${r.name === active ? s.regionActive : r.macro === region.macro ? s.regionNear : ""}`}
              onMouseEnter={() => setHovered(r.name)}
              onClick={() => choose(r.name)}
            />
          ))}
          <g aria-hidden="true">
            {REGION_LINKS.filter((pair) => pair.includes(active)).map(([a, b]) => {
              const [x1, y1] = REGION_CENTRES[a];
              const [x2, y2] = REGION_CENTRES[b];
              return <line key={a + b} x1={x1} y1={y1} x2={x2} y2={y2} className={s.mapLink} />;
            })}
            {Object.entries(REGION_CENTRES).map(([name, [x, y]]) => (
              <circle key={name} cx={x} cy={y} r={name === active ? 4.5 : 2.6} className={`${s.mapNode} ${name === active ? s.mapNodeActive : ""}`} />
            ))}
            <text className={s.mapName} x={cx} y={cy - 14} textAnchor="middle">
              {active}
            </text>
          </g>
        </svg>
      </div>

      {list && (
        <div className={s.regionGroups}>
          {MACRO_REGIONS.map((macro) => (
            <div key={macro} className={s.regionGroup}>
              <h3>{macro}</h3>
              <ul>
                {regionsOf(macro).map((r) => (
                  <li key={r.name}>
                    <Link
                      href={applyHref(r.name)}
                      className={s.regionLink}
                      onMouseEnter={() => setHovered(r.name)}
                      onMouseLeave={() => setHovered(null)}
                      onFocus={() => choose(r.name)}
                      onClick={() => announce(r.name)}
                    >
                      {r.name}
                      <span>Apply</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
