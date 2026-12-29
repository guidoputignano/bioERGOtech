"use client";

import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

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

/**
 * Uncovers a photograph from its bottom edge when it scrolls into view, like a
 * print. Only photographs do this: text is simply there. The wrapper is what
 * gets observed: an element clipped to nothing never counts as in view.
 */
export function Print({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const hidden = useHidden(ref);
  return (
    <div ref={ref}>
      <motion.div
        initial={false}
        animate={{ clipPath: hidden ? "inset(100% 0% 0% 0% round 12px)" : "inset(0% 0% 0% 0% round 12px)" }}
        transition={hidden ? { duration: 0 } : { duration: 1, ease: EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
}
