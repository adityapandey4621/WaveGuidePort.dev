import React from "react";

/**
 * WaveGuide Analyzer leaf & rectangular waveguide cross-section mark.
 */
export default function BrandMark({ className = "h-7 w-7", ...props }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect
        x="3"
        y="6.5"
        width="26"
        height="19"
        rx="5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M9.5 20.5C10.5 14 15.5 10.5 22.5 11.5C21.5 18 16.5 21.5 9.5 20.5Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M11 19.5C14.2 16.4 17.5 14.3 21.2 12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
