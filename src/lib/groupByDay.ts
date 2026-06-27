import type { ScheduleEntry } from "../types/anime";
import { getDayName } from "./formatTime";

export interface DayGroup {
  label: string;
  date: Date;
  entries: ScheduleEntry[];
}

export function groupByDay(
  entries: ScheduleEntry[],
  weekStartUnix: number,
): DayGroup[] {
  const monday = new Date(weekStartUnix * 1000);

  const days: DayGroup[] = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(monday);
    date.setDate(date.getDate() + i);
    return { label: getDayName(date), date, entries: [] };
  });

  for (const entry of entries) {
    const d = new Date(entry.airingAt * 1000);
    const dayIndex = Math.floor(
      (d.getTime() - monday.getTime()) / (24 * 60 * 60 * 1000),
    );
    if (dayIndex >= 0 && dayIndex < 7) {
      days[dayIndex]!.entries.push(entry);
    }
  }

  return days;
}
