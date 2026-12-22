import React from 'react';

interface BrandLogoProps {
  className?: string;
}

/**
 * Physics Lab BD emblem: pendulum bob hanging from the top and a sine wave
 * inside a clean circle outline — sky-blue wave (#38bdf8), amber bob (#f59e0b).
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Subtle dark badge backdrop inside the circle outline */}
    <circle cx="32" cy="32" r="29" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
    {/* Pivot point at top of circle */}
    <circle cx="32" cy="6" r="2.2" fill="#94a3b8" />
    {/* Pendulum string hanging from top pivot to slightly displaced bob */}
    <line
      x1="32"
      y1="6"
      x2="38"
      y2="29"
      stroke="#cbd5e1"
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Subtle oscillation arc behind bob */}
    <path
      d="M 22 27.5 Q 32 33 42 27.5"
      stroke="#475569"
      strokeWidth="1.25"
      strokeDasharray="2.5 2.5"
      strokeLinecap="round"
    />
    {/* Amber pendulum bob */}
    <circle cx="38" cy="30" r="6" fill="#f59e0b" stroke="#fef3c7" strokeWidth="1.25" />
    <circle cx="36.2" cy="28.2" r="1.6" fill="#fde68a" />
    {/* Sky-blue sine wave across lower half inside circle */}
    <path
      d="M 10 44 C 15.5 34, 21 34, 26.5 44 C 32 54, 37.5 54, 43 44 C 46.5 37.8, 50.5 37.8, 54 44"
      stroke="#38bdf8"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
