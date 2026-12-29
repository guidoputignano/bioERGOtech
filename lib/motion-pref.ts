"use client";

import { useSyncExternalStore } from "react";

/*
 * One switch for everything that moves by itself on a page: the photographs of
 * the hero, the marquees, the helix and the pulses on the map. Movement that
 * lasts longer than five seconds needs a way to stop it (WCAG 2.2.2), and one
 * button that stops all of it is easier to find than one per element.
 */

let paused = false;
const listeners = new Set<() => void>();

const subscribePaused = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export function togglePaused() {
  paused = !paused;
  listeners.forEach((fn) => fn());
}

export const usePaused = () => useSyncExternalStore(subscribePaused, () => paused, () => false);

const QUERY = "(prefers-reduced-motion: reduce)";

const subscribeReduced = (fn: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", fn);
  return () => m.removeEventListener("change", fn);
};

/** True when the system asks for less motion. False on the server. */
export const useReduced = () =>
  useSyncExternalStore(subscribeReduced, () => window.matchMedia(QUERY).matches, () => false);

/** True when nothing should move by itself: the visitor paused it, or the system asks for it. */
export function useStill() {
  const p = usePaused();
  const r = useReduced();
  return p || r;
}
