import { addDays, isoDate, startOfDay } from "@/lib/dates";

export function consecutiveStreak(dayIsos: string[], today = startOfDay(new Date())) {
  const set = new Set(dayIsos);
  const todayIso = isoDate(today);
  const yesterdayIso = isoDate(addDays(today, -1));
  let cursor: Date | null = null;
  if (set.has(todayIso)) cursor = startOfDay(today);
  else if (set.has(yesterdayIso)) cursor = addDays(today, -1);
  else return { count: 0, through: "" };

  const through = isoDate(cursor);
  let count = 0;
  while (cursor && set.has(isoDate(cursor))) {
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return { count, through };
}

export function lastDays(length: number, today = startOfDay(new Date())) {
  const days: Date[] = [];
  for (let offset = length - 1; offset >= 0; offset -= 1) {
    days.push(addDays(today, -offset));
  }
  return days;
}
