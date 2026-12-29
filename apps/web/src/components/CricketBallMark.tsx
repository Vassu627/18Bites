"use client";

import { useId } from "react";

/** Cricket ball — red sphere with white seam stitching through the center */
export function CricketBallMark({ size = 28 }: { size?: number }) {
  const gradId = useId().replace(/:/g, "");
  const cx = 22;
  const cy = 18;
  const r = 11;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="shrink-0"
      aria-hidden
    >
      <defs>
        <radialGradient id={gradId} cx="32%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#FF7B72" />
          <stop offset="50%" stopColor="#E53935" />
          <stop offset="100%" stopColor="#9B1C1C" />
        </radialGradient>
      </defs>

      <circle cx={cx} cy={cy} r={r} fill={`url(#${gradId})`} />

      {/* Seam meets at top & bottom center — twin rows */}
      <path
        d={`M ${cx} ${cy - r + 0.5} Q ${cx - 9} ${cy} ${cx} ${cy + r - 0.5}`}
        stroke="#F8FAFC"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M ${cx} ${cy - r + 0.5} Q ${cx + 9} ${cy} ${cx} ${cy + r - 0.5}`}
        stroke="#F8FAFC"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />

      {/* Stitch dashes along the seam */}
      <g stroke="#F8FAFC" strokeWidth="0.95" strokeLinecap="round">
        <line x1={cx - 2.2} y1={cy - 5.5} x2={cx - 0.4} y2={cy - 4.6} />
        <line x1={cx - 3.8} y1={cy - 2.2} x2={cx - 2} y2={cy - 1.2} />
        <line x1={cx - 3.8} y1={cy + 2.2} x2={cx - 2} y2={cy + 1.2} />
        <line x1={cx - 2.2} y1={cy + 5.5} x2={cx - 0.4} y2={cy + 4.6} />
        <line x1={cx + 2.2} y1={cy - 5.5} x2={cx + 0.4} y2={cy - 4.6} />
        <line x1={cx + 3.8} y1={cy - 2.2} x2={cx + 2} y2={cy - 1.2} />
        <line x1={cx + 3.8} y1={cy + 2.2} x2={cx + 2} y2={cy + 1.2} />
        <line x1={cx + 2.2} y1={cy + 5.5} x2={cx + 0.4} y2={cy + 4.6} />
      </g>
    </svg>
  );
}
