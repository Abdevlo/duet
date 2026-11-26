import type { CycleModel } from "./cycle";
import { addDays, diffDays, weekday } from "./dates";
import type { Reminder } from "./types";

/** Does this reminder address the given user? */
export const isFor = (r: Reminder, userId: number) =>
  r.audience === "both" || (r.audience === "me" ? r.owner_id === userId : r.owner_id !== userId);

/** Next date (>= from) on which the reminder fires, or null. */
export function nextOccurrence(r: Reminder, from: string, cycle: CycleModel): string | null {
  if (!r.enabled) return null;
  switch (r.repeat) {
    case "once": return r.date && r.date >= from ? r.date : null;
    case "daily": return r.date && r.date > from ? r.date : from;
    case "weekly": {
      if (!r.date) return null;
      const start = r.date > from ? r.date : from;
      return addDays(start, (weekday(r.date) - weekday(start) + 7) % 7);
    }
    case "monthly": {
      if (!r.date) return null;
      const day = Number(r.date.slice(8));
      let d = r.date > from ? r.date : from;
      for (let i = 0; i < 63; i++, d = addDays(d, 1)) if (Number(d.slice(8)) === day) return d;
      return null;
    }
    case "before_period":
    case "ovulation": {
      const anchor = r.repeat === "ovulation" ? cycle.ovulation : cycle.nextStart;
      if (!anchor) return null;
      let d = addDays(anchor, -r.offset_days);
      if (diffDays(from, d) < 0) d = addDays(d, Math.ceil(diffDays(d, from) / cycle.avgCycle) * cycle.avgCycle);
      return d;
    }
  }
}

export function upcoming(reminders: Reminder[], userId: number, today: string, cycle: CycleModel, days = 30) {
  return reminders
    .filter((r) => isFor(r, userId))
    .map((r) => ({ reminder: r, date: nextOccurrence(r, today, cycle) }))
    .filter((x): x is { reminder: Reminder; date: string } => !!x.date && diffDays(today, x.date) <= days)
    .sort((a, b) => a.date.localeCompare(b.date) || a.reminder.time.localeCompare(b.reminder.time));
}
