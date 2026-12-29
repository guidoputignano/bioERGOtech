"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { SURVEY, SURVEY_SOURCE } from "@/lib/home/copia";
import { useHidden } from "./reveal";
import h from "./home.module.css";

/*
 * The survey of December 2026 in four drawings. Every number is also text: the
 * figure and the caption beside each drawing, and its label for screen readers.
 */

const W = 320;

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

function Chart({
  figure,
  of,
  title,
  caption,
  label,
  height,
  children,
}: {
  figure: string;
  of: string;
  title: string;
  caption: string;
  /** The drawing in words. */
  label: string;
  height: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const hidden = useHidden(ref);
  return (
    <li ref={ref} className={h.chart} data-hidden={hidden || undefined}>
      <div>
        <h4>{title}</h4>
        <p className={h.chartFigure}>
          <b>{figure}</b> {of}
        </p>
        <p className={h.chartCaption}>{caption}</p>
      </div>
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-label={label}>
        {children}
      </svg>
    </li>
  );
}

/** The percentage of students who gave each mark. */
function Rating() {
  const { shares, ...text } = SURVEY.rating;
  const base = 142;
  const tallest = 112;
  const pitch = W / shares.length;
  const width = 44;
  const max = Math.max(...shares);
  return (
    <Chart
      {...text}
      height={186}
      label={`Bar chart of the marks students gave, from 1 to 5. ${shares.map((c, i) => `Mark ${i + 1}: ${c}%`).join(". ")}.`}
    >
      {shares.map((c, i) => {
        const x = i * pitch + (pitch - width) / 2;
        const bar = (c / max) * tallest;
        return (
          <g key={i}>
            {c > 0 && (
              <path
                className={`${i >= 3 ? h.inkTeal : h.inkMint} ${h.bar}`}
                style={delay(i * 70)}
                d={`M${x} ${base}V${base - bar + Math.min(4, bar)}q0 ${-Math.min(4, bar)} 4 ${-Math.min(4, bar)}H${x + width - 4}q4 0 4 ${Math.min(4, bar)}V${base}z`}
              />
            )}
            <text className={h.tickStrong} x={x + width / 2} y={base - bar - 8}>
              {c}%
            </text>
            <text className={h.tick} x={x + width / 2} y={base + 20}>
              {i + 1}
            </text>
          </g>
        );
      })}
      <path className={h.axis} d={`M0 ${base}H${W}`} />
      <text className={h.tick} x={W / 2} y={base + 41}>
        Share of students giving each mark, 1 to 5
      </text>
    </Chart>
  );
}

/** Where the average falls on the scale from 0 to 10. */
function Recommend() {
  const { value, lowest, ...text } = SURVEY.recommend;
  const pad = 12;
  const x = (n: number) => pad + (n / 10) * (W - pad * 2);
  const y = 70;
  return (
    <Chart
      {...text}
      height={132}
      label={`Scale from 0 to 10. The average is ${value}. All student answers fall between ${lowest} and 10.`}
    >
      <rect className={h.inkMint} x={x(lowest)} y={y - 12} width={x(10) - x(lowest)} height={24} rx={4} />
      <path className={h.axis} d={`M${x(0)} ${y}H${x(10)}`} />
      {Array.from({ length: 11 }, (_, n) => (
        <g key={n}>
          <path className={h.axis} d={`M${x(n)} ${y - (n % 5 ? 5 : 12)}V${y + (n % 5 ? 5 : 12)}`} />
          <text className={h.tick} x={x(n)} y={y + 34}>
            {n}
          </text>
        </g>
      ))}
      <g className={h.marker} style={{ "--from": `${x(lowest) - x(value)}px` } as CSSProperties}>
        <path className={h.needle} d={`M${x(value)} ${y - 32}V${y}`} />
        <circle className={h.markerDot} cx={x(value)} cy={y} r={10} />
        <text className={h.tickStrong} x={x(value)} y={y - 40}>
          Average {value}
        </text>
      </g>
      <text className={h.tick} x={x(7.5)} y={y + 57}>
        Range of all answers
      </text>
    </Chart>
  );
}

const point = (cx: number, cy: number, r: number, share: number) => {
  const a = Math.PI * (1 - share);
  return `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy - r * Math.sin(a)).toFixed(2)}`;
};

/** A half dial from 0 to 5, filled to the average. */
function Usefulness() {
  const { value, ...text } = SURVEY.usefulness;
  const cx = W / 2;
  const cy = 142;
  const r = 104;
  const arc = `M${point(cx, cy, r, 0)}A${r} ${r} 0 0 1 ${point(cx, cy, r, 1)}`;
  return (
    <Chart {...text} height={166} label={`Half dial from 0 to 5, filled to ${value}: 92 per cent of the scale.`}>
      <path className={h.dialRim} d={arc} />
      <path className={h.dialTrack} d={arc} />
      <path className={h.dialValue} d={arc} pathLength={100} strokeDasharray={`${(value / 5) * 100} 100`} />
      {Array.from({ length: 6 }, (_, n) => {
        const [tx, ty] = point(cx, cy, r + 27, n / 5).split(" ");
        return (
          <g key={n}>
            <path className={h.axis} d={`M${point(cx, cy, r - 23, n / 5)}L${point(cx, cy, r - 16, n / 5)}`} />
            <text className={h.tick} x={tx} y={Number(ty) + 5}>
              {n}
            </text>
          </g>
        );
      })}
      <path className={h.needle} d={`M${point(cx, cy, r - 38, value / 5)}L${point(cx, cy, r + 15, value / 5)}`} />
    </Chart>
  );
}

/** The teachers' answers as shares of one bar. */
function Repeat() {
  const { yes, maybe, no, ...text } = SURVEY.repeat;
  const keys = [
    { name: "Yes", share: yes, start: 0, tone: h.dotYes },
    { name: "Maybe", share: maybe, start: yes, tone: h.dotMaybe },
    { name: "No", share: no, start: yes + maybe, tone: h.dotNo },
  ];
  return (
    <Chart {...text} height={146} label={`Bar of the teachers' answers. Yes: ${yes}%. Maybe: ${maybe}%. No: ${no}%.`}>
      {keys.map((k, i) =>
        k.share > 0 ? (
          <rect
            key={k.name}
            className={`${k.tone} ${h.span}`}
            style={delay(i * 200)}
            x={(k.start / 100) * W}
            y={40}
            width={(k.share / 100) * W}
            height={44}
          />
        ) : null,
      )}
      {keys.map((k, i) => (
        <g key={k.name}>
          <circle className={k.tone} cx={12 + i * 112} cy={125} r={6} />
          <text className={`${h.tick} ${h.tickStart}`} x={25 + i * 112} y={130}>
            {k.name} {k.share}%
          </text>
        </g>
      ))}
    </Chart>
  );
}

export function SurveyCharts() {
  return (
    <div className={h.survey}>
      <h3 className={h.dataTitle}>What participants told us</h3>
      <ul className={h.charts}>
        <Rating />
        <Recommend />
        <Usefulness />
        <Repeat />
      </ul>
      <p className={h.note}>{SURVEY_SOURCE}</p>
    </div>
  );
}
