const timeFormatter = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit",
  minute: "2-digit",
});

const dayFormatter = new Intl.DateTimeFormat("es", { weekday: "long" });

export function formatLocalTime(unixSeconds: number): string {
  return timeFormatter.format(new Date(unixSeconds * 1000));
}

export function getDayName(date: Date): string {
  const name = dayFormatter.format(date);
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function formatDuration(seconds: number): string {
  if (seconds <= 0) return "ahora";
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const parts: string[] = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  if (m > 0 || parts.length === 0) parts.push(`${m}m`);
  return `en ${parts.join(" ")}`;
}
