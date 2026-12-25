interface BrandLogoProps {
  className?: string;
}

const SPOKE_ANGLES = [0, 51.43, 102.86, 154.29, 205.71, 257.14, 308.57] as const;

export function BrandLogo({ className = 'h-8 w-8' }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="k8s-brand-grad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#326CE5" />
          <stop offset="100%" stopColor="#5A93FF" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#k8s-brand-grad)" />
      <circle cx="32" cy="32" r="14.5" stroke="#ffffff" strokeWidth="3.2" />
      <circle cx="32" cy="32" r="4.2" fill="#ffffff" />
      <g stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round">
        {SPOKE_ANGLES.map((angle) => (
          <line
            key={angle}
            x1="32"
            y1="10"
            x2="32"
            y2="27.5"
            transform={`rotate(${angle} 32 32)`}
          />
        ))}
      </g>
    </svg>
  );
}
