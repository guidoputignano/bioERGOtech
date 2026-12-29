"use client";

import { useRef, type ReactNode } from "react";
import { useHidden } from "@/components/home/reveal";
import i from "./inner.module.css";

/**
 * A list whose items come up one after the other when it scrolls into view.
 * Like every reveal of the site it starts visible: see useHidden.
 */
export function Rise({ as: Tag = "ul", className = "", children }: { as?: "ul" | "ol" | "div"; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLElement | null>(null);
  const hidden = useHidden(ref);
  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        ref.current = el;
      }}
      className={`${i.rise} ${className}`}
      data-hidden={hidden || undefined}
    >
      {children}
    </Tag>
  );
}

/**
 * A figure whose digits roll into place: "2,800+", "82", "100%". On screen
 * from the start it rolls as the page opens, in CSS; further down, when it
 * scrolls into view. The markup always holds the final value, which is what
 * assistive technology, print and "reduce motion" get.
 */
export function Rolling({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const hidden = useHidden(ref);
  return (
    <span ref={ref} className={i.rolling} data-hidden={hidden || undefined}>
      <span className={i.srOnly}>{value}</span>
      <span aria-hidden="true">
        {Array.from(value).map((ch, k) =>
          /\d/.test(ch) ? (
            <span key={k} className={i.digit}>
              <span style={{ "--d": Number(ch), "--k": k } as React.CSSProperties} />
            </span>
          ) : (
            <span key={k}>{ch}</span>
          ),
        )}
      </span>
    </span>
  );
}
