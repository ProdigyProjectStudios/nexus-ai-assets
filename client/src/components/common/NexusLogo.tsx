import React, { useId } from 'react';

interface NexusLogoProps {
  size?: number;
  className?: string;
  glow?: boolean;
}

const NexusLogo: React.FC<NexusLogoProps> = ({ size = 40, className = '', glow = true }) => {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');
  const gradId = `nx-g-${uid}`;
  const sheenId = `nx-s-${uid}`;
  const innerGlowId = `nx-ig-${uid}`;

  return (
    <div
      className={`relative inline-flex items-center justify-center flex-shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        ...(glow
          ? {
              filter:
                'drop-shadow(0 4px 16px rgba(244,91,41,0.55)) drop-shadow(0 1px 3px rgba(0,0,0,0.4))',
            }
          : {}),
      }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="NEXUS logo"
      >
        <defs>
          {/* Main tile gradient — warm orange, slightly deeper at bottom */}
          <linearGradient id={gradId} x1="6" y1="2" x2="42" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFAA52" />
            <stop offset="45%" stopColor="#F45B29" />
            <stop offset="100%" stopColor="#CC3D12" />
          </linearGradient>

          {/* Top-left sheen highlight */}
          <linearGradient id={sheenId} x1="4" y1="3" x2="26" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </linearGradient>

          {/* Inner glow at center for depth */}
          <radialGradient id={innerGlowId} cx="50%" cy="38%" r="55%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Tile background */}
        <rect x="2.5" y="2.5" width="43" height="43" rx="13" fill={`url(#${gradId})`} />

        {/* Inner glow for depth */}
        <rect x="2.5" y="2.5" width="43" height="43" rx="13" fill={`url(#${innerGlowId})`} />

        {/* Top-left sheen */}
        <rect x="2.5" y="2.5" width="43" height="43" rx="13" fill={`url(#${sheenId})`} />

        {/* Precise top highlight edge */}
        <rect
          x="3.25"
          y="3.25"
          width="41.5"
          height="41.5"
          rx="12.25"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="1.5"
          fill="none"
        />

        {/*
          N lettermark — bold geometric construction
          Left bar: (13, 11) → (13, 37)
          Diagonal: (13, 11) → (35, 37)
          Right bar: (35, 11) → (35, 37)
          strokeWidth 6, round caps & joins
        */}
        <g
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.25))' }}
        >
          {/* Left vertical bar */}
          <line x1="13.5" y1="11" x2="13.5" y2="37" />
          {/* Diagonal stroke */}
          <line x1="13.5" y1="11" x2="34.5" y2="37" />
          {/* Right vertical bar */}
          <line x1="34.5" y1="11" x2="34.5" y2="37" />
        </g>
      </svg>
    </div>
  );
};

export default NexusLogo;
