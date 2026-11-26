/** All calendar dates are "YYYY-MM-DD" strings; arithmetic is done in UTC to avoid DST drift. */
export type ISODate = string;

const DAY = 86_400_000;
const toMs = (d: ISODate) => Date.parse(`${d}T00:00:00Z`);

export const isISODate = (d: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(toMs(d)) && new Date(toMs(d)).toISOString().slice(0, 10) === d;
export const addDays = (d: ISODate, n: number): ISODate => new Date(toMs(d) + n * DAY).toISOString().slice(0, 10);
/** b - a in days */
export const diffDays = (a: ISODate, b: ISODate) => Math.round((toMs(b) - toMs(a)) / DAY);
/** 0 = Sunday */
export const weekday = (d: ISODate) => new Date(toMs(d)).getUTCDay();

export function todayIn(timezone: string, now = new Date()): ISODate {
  return new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
export function timeIn(timezone: string, now = new Date()): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: timezone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now);
}
export function isTimezone(tz: string) {
  try { new Intl.DateTimeFormat("en", { timeZone: tz }); return true; } catch { return false; }
}

export function formatDate(d: ISODate, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) {
  return new Intl.DateTimeFormat("en-GB", { ...opts, timeZone: "UTC" }).format(new Date(toMs(d)));
}
export function relativeDay(d: ISODate, today: ISODate) {
  const n = diffDays(today, d);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  return formatDate(d, { weekday: "short", day: "numeric", month: "short" });
}
