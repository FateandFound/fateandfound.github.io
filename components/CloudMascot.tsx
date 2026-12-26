"use client";

import { useId } from "react";

type CloudMascotProps = {
  className?: string;
  decorative?: boolean;
};

export default function CloudMascot({ className = "", decorative = false }: CloudMascotProps) {
  const gradientId = `ff-cloud-gradient-${useId().replace(/:/g, "")}`;

  return (
    <svg
      className={className}
      viewBox="0 0 520 360"
      xmlns="http://www.w3.org/2000/svg"
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Fate & Found's magical smiling cloud mascot"}
      aria-hidden={decorative ? true : undefined}
      focusable="false"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2=".76" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".56" stopColor="#fffefe" />
          <stop offset="1" stopColor="#f4e6ee" />
        </linearGradient>
      </defs>
      <path
        d="M112 276C54 276 28 241 38 194c8-38 39-61 80-60 13-65 63-105 123-98 44 5 75 35 84 78 51-22 107 5 122 50 17 52-18 112-81 112Z"
        fill={`url(#${gradientId})`}
        stroke="#fff"
        strokeWidth="4"
      />
      <path d="M81 204c-7-29 7-54 28-64M174 90c18-23 48-34 77-28M346 139c28-8 58 1 76 22" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" opacity=".74"/>
      <ellipse cx="176" cy="211" rx="20" ry="10" fill="#edb8c9" opacity=".78"/>
      <ellipse cx="330" cy="211" rx="20" ry="10" fill="#edb8c9" opacity=".78"/>
      <ellipse className="ff-cloud-eye" cx="205" cy="190" rx="6.5" ry="9" fill="#715966"/>
      <ellipse className="ff-cloud-eye" cx="301" cy="190" rx="6.5" ry="9" fill="#715966"/>
      <path d="M239 216q15 15 30 0" fill="none" stroke="#806574" strokeWidth="4" strokeLinecap="round"/>
      <path d="M73 105l6 15 15 6-15 6-6 15-6-15-15-6 15-6Z" fill="#fff" className="ff-cloud-sparkle"/>
      <path d="M422 82l5 12 12 5-12 5-5 12-5-12-12-5 12-5Z" fill="#fff" className="ff-cloud-sparkle ff-cloud-sparkle-delay"/>
      <circle cx="432" cy="260" r="5" fill="#fff" className="ff-cloud-sparkle"/>
    </svg>
  );
}
