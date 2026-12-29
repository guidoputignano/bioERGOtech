"use client";

import { useState } from "react";
import { MACRO_REGIONS, regionsOf } from "@/lib/italy-regions";
import { ItalyMap, MACRO_CLASS } from "./italy-map";
import s from "./editorial.module.css";

/** Fired when a region is chosen in the list; the application form listens to it. */
export const REGION_EVENT = "bioergotech:ambassador-region";

/**
 * The map of Italy next to the list of its 20 regions. Pointing at a region,
 * or reaching it with the keyboard, lights it up on the map. Choosing one
 * goes to the application form with that region already selected.
 */
export function RegionalNetwork() {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className={s.mapSplit}>
      <ItalyMap
        active={active}
        onHover={setActive}
        label="Map of Italy's 20 regions in five areas: North-West, North-East, Centre, South and Islands. Every region is open to Ambassadors."
      />
      <div className={s.regionGroups}>
        {MACRO_REGIONS.map((macro) => (
          <div key={macro} className={s.regionGroup}>
            <h3>
              <span className={`${s.swatch} ${MACRO_CLASS[macro]}`} aria-hidden="true" />
              {macro}
            </h3>
            <ul>
              {regionsOf(macro).map((r) => (
                <li key={r.name}>
                  <a
                    href="#apply"
                    className={s.regionLink}
                    onMouseEnter={() => setActive(r.name)}
                    onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(r.name)}
                    onBlur={() => setActive(null)}
                    onClick={() => window.dispatchEvent(new CustomEvent(REGION_EVENT, { detail: r.name }))}
                  >
                    {r.name}
                    <span>Open</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
