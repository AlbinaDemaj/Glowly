import { useId } from "react";

// Brand mark, also used as the favicon (public/favicon.svg).
const DARK = {"B": "#2B59C3", "S": "#C4EEF4", "D": "#F7D3D7"};
const LIGHT = {"B": "#C4EEF4", "S": "#2B59C3", "D": "#F7D3D7"};

export default function BrandMark({ light, className = "h-9 w-9" }) {
  const c = light ? LIGHT : DARK;
  const id = `m${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true">
<path d="M34 4c15 0 27 10 27 27.5S48.5 61 31.5 61 3 50 3 33.5 17.5 4 34 4z" fill={c.B} />
<path d="M32 13l4.2 12.8L49 30l-12.8 4.2L32 47l-4.2-12.8L15 30l12.8-4.2z" fill={c.S} />
<circle cx="48" cy="16" r="4.5" fill={c.D} />
    </svg>
  );
}
