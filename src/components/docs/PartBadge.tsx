import type { PartMeta } from '../../types/curriculum';

interface PartBadgeProps {
  part: PartMeta;
}

export function PartBadge({ part }: PartBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${part.badgeClass}`}
    >
      <span>{part.label}:</span>
      <span>{part.title}</span>
    </span>
  );
}
