"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** With "reduce motion" on, framer-motion drops every movement and keeps only fades. */
export function MotionRoot({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
