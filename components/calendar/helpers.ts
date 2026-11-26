import type { Period } from "@/lib/cycle";
import { addDays, diffDays, weekday, type ISODate } from "@/lib/dates";

/** "YYYY-MM" */
export type Month = string;

export const monthOf = (d: ISODate): Month => d.slice(0, 7);

export function addMonths(month: Month, n: number): Month {
  const [y, m] = month.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + n, 1)).toISOString().slice(0, 7);
}

/** Six full weeks covering the month, so the grid never changes height. */
export function monthWeeks(month: Month, weekStartsMonday: boolean): ISODate[][] {
  const first = `${month}-01`;
  const lead = (weekday(first) - (weekStartsMonday ? 1 : 0) + 7) % 7;
  const start = addDays(first, -lead);
  return Array.from({ length: 6 }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)));
}

/**
 * Which logged period a day relates to.
 * `covering`: the day is part of it. `endable`: the day could be set as its last day.
 */
export function periodsAround(periods: Period[], date: ISODate, avgPeriod: number) {
  const latest = [...periods].sort((a, b) => a.start_date.localeCompare(b.start_date)).findLast((p) => p.start_date <= date) ?? null;
  const offset = latest ? diffDays(latest.start_date, date) : 0;
  const covering = latest && (latest.end_date ? date <= latest.end_date : offset < Math.max(avgPeriod, 10)) ? latest : null;
  const endable = latest && offset < 14 && latest.end_date !== date ? latest : null;
  return { covering, endable };
}
