import { ITALIAN_REGIONS, ITALY_PLACES, ITALY_VIEWBOX, type MacroRegion } from "@/lib/italy-regions";
import s from "./editorial.module.css";

export const MACRO_CLASS: Record<MacroRegion, string> = {
  "North-West": s.macroNW,
  "North-East": s.macroNE,
  Centre: s.macroC,
  South: s.macroS,
  Islands: s.macroI,
};

/**
 * Italy's 20 regions, tinted by macro-region. It is one image for screen
 * readers: the regions themselves are listed as text next to it.
 */
export function ItalyMap({
  label,
  places = false,
  active = null,
  onHover,
}: {
  label: string;
  /** Marks Taranto and Rome, where the Foundation was established and launched. */
  places?: boolean;
  /** The region to highlight. */
  active?: string | null;
  onHover?: (region: string | null) => void;
}) {
  return (
    <svg className={s.map} viewBox={ITALY_VIEWBOX} role="img" aria-label={label}>
      {ITALIAN_REGIONS.map((r) => (
        <path
          key={r.name}
          d={r.d}
          className={`${s.region} ${MACRO_CLASS[r.macro]} ${active === r.name ? s.regionActive : ""}`}
          onMouseEnter={onHover && (() => onHover(r.name))}
          onMouseLeave={onHover && (() => onHover(null))}
        />
      ))}
      {places &&
        ITALY_PLACES.map((p) => (
          <g key={p.name}>
            <circle className={s.mapDot} cx={p.x} cy={p.y} r={7} />
            <text className={s.mapPlace} x={p.x - 14} y={p.y + 6} textAnchor="end">
              {p.name}
            </text>
          </g>
        ))}
    </svg>
  );
}
