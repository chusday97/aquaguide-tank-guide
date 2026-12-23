import type { CSSProperties } from 'react';

export function AquaMascotAvatar({
  size = 32,
  variant = 'circle',
  thinking = false,
  className = '',
}: {
  size?: number;
  variant?: 'circle' | 'rounded';
  thinking?: boolean;
  className?: string;
}) {
  const radiusClass = variant === 'circle' ? 'rounded-full' : 'rounded-2xl';
  const style: CSSProperties = { width: size, height: size };

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${radiusClass} ${className}`}
      style={style}
      aria-hidden="true"
    >
      {thinking && (
        <span
          className={`pointer-events-none absolute -inset-[3px] ${radiusClass} border-2 border-transparent border-t-[#38B2A2] border-r-[#7DD3FC] animate-spin`}
        />
      )}
      <svg
        viewBox="0 0 64 64"
        width={size}
        height={size}
        className={`block ${radiusClass} shadow-[0_2px_8px_rgba(30,63,75,0.16)]`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Deep Lake Teal Backdrop */}
        <rect
          width="64"
          height="64"
          rx={variant === 'circle' ? 32 : 16}
          fill="#1E3F4B"
        />

        {/* Dorsal Fin (Striped Mint) */}
        <path
          d="M25 22C26.5 16 34 14.5 39 18.5C37 21.5 31 23 25 22Z"
          fill="#7DD3FC"
        />
        <path
          d="M28.5 17.5C29.5 19.2 29.8 20.8 29.5 22M33 16.5C33.8 18.5 33.8 20.5 33.4 21.8"
          stroke="#1E3F4B"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.35"
        />

        {/* Coral-Orange Tail Fin */}
        <path
          d="M20 32.5L12.5 26.5C11.2 25.5 10.5 27 11.2 28.8L13.5 32.5L11.2 36.2C10.5 38 11.2 39.5 12.5 38.5L20 32.5Z"
          fill="#F4845F"
        />

        {/* Ventral Fin */}
        <path
          d="M32 42.5C30.5 46.5 33 48.5 36.5 46.5C36.8 44.5 34.5 42.5 32 42.5Z"
          fill="#7DD3FC"
        />

        {/* Main Mint Fish Body */}
        <path
          d="M19 32.5C19 24.5 27.5 19.5 37.5 21C44.5 22 49.5 27 51.5 32.5C49.5 38 44.5 43 37.5 44C27.5 45.5 19 40.5 19 32.5Z"
          fill="#4FD1C5"
        />

        {/* Lower Belly Shading */}
        <path
          d="M20 34.5C22.5 41 29.5 44.5 37.5 43.8C43.5 43.2 48.2 39.5 50.8 34.5C45.5 39 32 41 20 34.5Z"
          fill="#2A9D8F"
          opacity="0.55"
        />

        {/* Crisp White Face */}
        <path
          d="M38.5 21.2C44.8 22.3 49.6 27.2 51.5 32.5C49.6 37.8 44.8 42.7 38.5 43.8C35.8 40 35 36 35 32.5C35 29 35.8 25 38.5 21.2Z"
          fill="#FFFFFF"
        />

        {/* Glossy Water Highlight */}
        <ellipse
          cx="30.5"
          cy="26.5"
          rx="4.2"
          ry="1.8"
          transform="rotate(-12 30.5 26.5)"
          fill="#FFFFFF"
          opacity="0.7"
        />

        {/* Coral Pectoral Fin */}
        <path
          d="M31.5 32.5C28.5 31.5 26.5 33.8 27.5 36.5C29.5 37.5 32.5 36.2 33.2 34C33.4 33.2 32.5 32.8 31.5 32.5Z"
          fill="#F4845F"
        />

        {/* Eye */}
        <circle cx="43.2" cy="30.2" r="2.2" fill="#1E3F4B" />
        <circle cx="43.8" cy="29.5" r="0.7" fill="#FFFFFF" />

        {/* Warm Coral Cheek */}
        <ellipse cx="42.5" cy="35" rx="2.3" ry="1.3" fill="#F4845F" opacity="0.85" />
      </svg>
    </span>
  );
}
