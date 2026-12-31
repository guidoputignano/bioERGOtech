import p from "./partner-projects.module.css";

/* What the students would build, drawn: a dense record that becomes one page, and groves in order of priority. */

const RECORD = [100, 86, 96, 70, 100, 92, 78, 98, 64, 88, 100, 74];

function Trial() {
  return (
    <svg viewBox="0 0 560 240" className={p.drawing} aria-hidden="true">
      {/* The public record: many lines, all alike. */}
      {RECORD.map((w, k) => (
        <rect key={k} x="34" y={34 + k * 15} width={w * 1.7} height="5" rx="2.5" className={p.faint} />
      ))}
      {/* Three of them lead somewhere. */}
      {[
        [66.5, 74],
        [126.5, 122],
        [186.5, 170],
      ].map(([from, to]) => (
        <g key={from}>
          <path d={`M218 ${from} C 268 ${from}, 268 ${to}, 322 ${to}`} className={p.thread} />
          <circle cx="218" cy={from} r="4.5" className={p.solid} />
        </g>
      ))}
      {/* One clear page. */}
      <rect x="322" y="22" width="204" height="196" rx="12" className={p.sheet} />
      {[74, 122, 170].map((y, k) => (
        <g key={y}>
          <circle cx="350" cy={y} r="9" className={p.solid} />
          <rect x="372" y={y - 8} width={[118, 96, 108][k]} height="7" rx="3.5" className={p.ink} />
          <rect x="372" y={y + 6} width={[82, 112, 70][k]} height="5" rx="2.5" className={p.faint} />
        </g>
      ))}
    </svg>
  );
}

/** Priority of each area, from 0 to 3, row by row. */
const AREAS = ["0001100000", "0012210000", "0123321100", "0012321000", "0001110000"];

function Groves() {
  return (
    <svg viewBox="0 0 560 240" className={p.drawing} aria-hidden="true">
      {AREAS.flatMap((row, y) =>
        Array.from(row).map((level, x) => {
          const n = Number(level);
          return <circle key={`${x}-${y}`} cx={56 + x * 50} cy={32 + y * 44} r={[5, 9, 14, 19][n]} className={[p.faint, p.low, p.mid, p.solid][n]} />;
        }),
      )}
      {/* The first three to check, in order. */}
      {[
        [206, 120],
        [256, 120],
        [256, 164],
      ].map(([x, y], k) => (
        <text key={`${x}-${y}`} x={x} y={y + 6} textAnchor="middle" className={p.rank}>
          {k + 1}
        </text>
      ))}
    </svg>
  );
}

export const DRAWINGS = { trial: Trial, groves: Groves };
