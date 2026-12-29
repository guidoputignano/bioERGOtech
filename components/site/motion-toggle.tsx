"use client";

import { togglePaused, usePaused } from "@/lib/motion-pref";
import s from "./editorial.module.css";

/** Stops or restarts everything that moves by itself on the page. */
export function MotionToggle({ compact = false, className = "" }: { compact?: boolean; className?: string }) {
  const paused = usePaused();
  const label = paused ? "Play motion" : "Pause motion";
  return (
    <button
      type="button"
      className={`${s.motionToggle} ${compact ? s.motionToggleCompact : ""} ${className}`}
      onClick={togglePaused}
      aria-label={compact ? `${label} on this page` : undefined}
      title={compact ? label : undefined}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
        {paused ? <path d="M2.5 1v10l8-5z" /> : <path d="M2 1h3v10H2zM7 1h3v10H7z" />}
      </svg>
      {!compact && label}
    </button>
  );
}
