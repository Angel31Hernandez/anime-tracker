import { BADGE_THRESHOLD } from "../../lib/constants";

interface AiringBadgeProps {
  timeUntilAiring: number;
}

function getBadge(timeUntilAiring: number) {
  if (timeUntilAiring <= BADGE_THRESHOLD.aired) {
    return { label: "Nuevo episodio", className: "bg-green-500/20 text-green-400" };
  }
  if (timeUntilAiring <= BADGE_THRESHOLD.urgent) {
    const min = Math.ceil(timeUntilAiring / 60);
    return { label: `Sale en ${min} min`, className: "bg-red-500/20 text-red-400" };
  }
  if (timeUntilAiring <= BADGE_THRESHOLD.today) {
    return { label: "Sale hoy", className: "bg-yellow-500/20 text-yellow-400" };
  }
  if (timeUntilAiring <= BADGE_THRESHOLD.tomorrow) {
    return { label: "Sale mañana", className: "bg-sky-500/20 text-sky-400" };
  }
  return null;
}

export function AiringBadge({ timeUntilAiring }: AiringBadgeProps) {
  const badge = getBadge(timeUntilAiring);
  if (!badge) return null;

  return (
    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${badge.className}`}>
      {badge.label}
    </span>
  );
}
