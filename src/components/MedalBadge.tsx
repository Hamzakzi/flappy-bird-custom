import { MedalTier } from '../game/levels';

interface MedalBadgeProps {
  medal: MedalTier;
  size?: number;
}

const MEDAL_COLORS: Record<Exclude<MedalTier, 'none'>, { outer: string; inner: string; rim: string; label: string }> = {
  bronze: { outer: '#CD7F32', inner: '#E59F52', rim: '#7C4716', label: 'Bronze' },
  silver: { outer: '#CBD5E1', inner: '#F1F5F9', rim: '#64748B', label: 'Silver' },
  gold: { outer: '#FACC15', inner: '#FEF08A', rim: '#A16207', label: 'Gold' },
  platinum: { outer: '#E0F2FE', inner: '#FFFFFF', rim: '#0284C7', label: 'Platinum' },
};

export function MedalBadge({ medal, size = 54 }: MedalBadgeProps) {
  if (medal === 'none') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        aria-label="No medal yet"
        className="shrink-0"
      >
        <circle
          cx="24"
          cy="24"
          r="19"
          fill="#C5BC7A"
          stroke="#A89F5D"
          strokeWidth="3"
          strokeDasharray="4 3"
        />
      </svg>
    );
  }

  const palette = MEDAL_COLORS[medal];

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-label={`${palette.label} Medal`}
      className="shrink-0"
    >
      <circle
        cx="24"
        cy="24"
        r="20"
        fill={palette.outer}
        stroke="#2C1E0F"
        strokeWidth="3"
      />
      <circle
        cx="24"
        cy="24"
        r="14"
        fill={palette.inner}
        stroke={palette.rim}
        strokeWidth="2"
      />
      <path
        d="M24 14 L26.9 20.1 L33.6 21 L28.7 25.7 L29.9 32.3 L24 29.1 L18.1 32.3 L19.3 25.7 L14.4 21 L21.1 20.1 Z"
        fill={palette.outer}
        stroke={palette.rim}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
