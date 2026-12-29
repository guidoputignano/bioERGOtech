import c from "./chrome.module.css";

/** The arrow of buttons and links. It moves when they are hovered. */
export function Arrow() {
  return (
    <svg className={c.arrow} width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 6h15M11.5 1.5 16 6l-4.5 4.5" />
    </svg>
  );
}
