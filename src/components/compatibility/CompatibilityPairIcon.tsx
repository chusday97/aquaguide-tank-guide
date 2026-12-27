interface CompatibilityPairIconProps {
  size?: number;
  variant?: 'circle' | 'bare';
  className?: string;
}

/**
 * Option A brand-matched icon for「混养测算」:
 * Twin fish (mint + coral) swimming together in deep lake teal,
 * matching AquaMascotAvatar's visual language.
 */
export function CompatibilityPairIcon({
  size = 34,
  variant = 'circle',
  className = '',
}: CompatibilityPairIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {variant === 'circle' && (
        <circle cx="32" cy="32" r="32" fill="#1E3F4B" />
      )}
      {/* Top fish: mint, swimming right */}
      <g transform="translate(0, -2)">
        <path
          d="M17.5 24 L11.5 19.5 C12.7 22.4 12.7 25.6 11.5 28.5 Z"
          fill="#2EB8AC"
        />
        <ellipse cx="32" cy="24" rx="14.5" ry="8.5" fill="#4FD1C5" />
        <path
          d="M36 16.2 C43 17.6 46.5 20.5 46.5 24 C46.5 27.5 43 30.4 36 31.8 C34.8 27 34.8 21 36 16.2 Z"
          fill="#FFFFFF"
        />
        <circle cx="40.5" cy="22.8" r="2.2" fill="#1E3F4B" />
        <circle cx="41.2" cy="22.1" r="0.7" fill="#FFFFFF" />
      </g>
      {/* Bottom fish: coral, swimming left */}
      <g transform="translate(0, 2)">
        <path
          d="M46.5 40 L52.5 35.5 C51.3 38.4 51.3 41.6 52.5 44.5 Z"
          fill="#FBBF24"
        />
        <ellipse cx="32" cy="40" rx="14.5" ry="8.5" fill="#F4845F" />
        <path
          d="M28 32.2 C21 33.6 17.5 36.5 17.5 40 C17.5 43.5 21 46.4 28 47.8 C29.2 43 29.2 37 28 32.2 Z"
          fill="#FFFFFF"
        />
        <circle cx="23.5" cy="38.8" r="2.2" fill="#1E3F4B" />
        <circle cx="22.8" cy="38.1" r="0.7" fill="#FFFFFF" />
      </g>
    </svg>
  );
}
