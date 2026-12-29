"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";

export const EASE = [0.2, 0.7, 0.2, 1] as const;

/**
 * True while an element is waiting below the fold. The server renders every
 * element visible: without JavaScript, for search engines and in print,
 * nothing is hidden. Only what is still below the fold when the page loads
 * gets hidden and then revealed. With "reduce motion" on, nothing is hidden.
 */
export function useHidden(ref: RefObject<HTMLElement | SVGElement | null>) {
  const [armed, setArmed] = useState(false);
  const seen = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    setArmed(true);
    const print = () => setArmed(false);
    window.addEventListener("beforeprint", print);
    return () => window.removeEventListener("beforeprint", print);
  }, [ref]);

  return armed && !seen;
}

const TAGS = { div: motion.div, li: motion.li, figure: motion.figure };

/**
 * Brings its content in when it scrolls into view.
 *   rise  text and rows: a short rise and a fade
 *   wipe  photographs: uncovered from the bottom edge, like a print
 */
export function Reveal({
  children,
  delay = 0,
  kind = "rise",
  className,
  style,
  as = "div",
}: {
  children: ReactNode;
  /** Delay in seconds, to stagger a group. */
  delay?: number;
  kind?: "rise" | "wipe";
  className?: string;
  style?: CSSProperties;
  as?: keyof typeof TAGS;
}) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);
  const hidden = useHidden(ref);
  const Tag = TAGS[as] as typeof motion.div;
  const off = kind === "rise" ? { opacity: 0, y: 22 } : { opacity: 1, clipPath: "inset(100% 0% 0% 0% round 24px)" };
  const on = kind === "rise" ? { opacity: 1, y: 0 } : { opacity: 1, clipPath: "inset(0% 0% 0% 0% round 0px)" };

  return (
    <Tag
      ref={ref}
      className={className}
      style={style}
      initial={false}
      animate={hidden ? off : on}
      transition={hidden ? { duration: 0 } : { duration: kind === "rise" ? 0.7 : 1, delay, ease: EASE }}
    >
      {children}
    </Tag>
  );
}
