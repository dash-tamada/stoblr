import type { CSSProperties } from "react";
import { LOCKUP_WIDTH, WORD } from "./geometry";

/** STOBLR in the logo's own letters. `rise` brings them up one after another. */
export function Wordmark({ rise = false, className = "", label }: { rise?: boolean; className?: string; label?: string }) {
  return (
    <svg
      viewBox={`0 -1.7 ${LOCKUP_WIDTH} 82.2`}
      className={`wordmark ${rise ? "wordmark-rise" : ""} ${className}`}
      fill="currentColor"
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {WORD.letters.map((l, i) => (
        <path key={l.ch} d={l.d} fillRule="evenodd" style={{ "--i": i } as CSSProperties} />
      ))}
    </svg>
  );
}
