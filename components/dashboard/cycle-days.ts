import { dayInfo, MAX_CYCLE, type CycleModel, type DayInfo, type Period, type Phase } from "@/lib/cycle";
import { addDays } from "@/lib/dates";

export type Segment = { phase: Phase; from: number; to: number; start: string; end: string };

/** Per-day info and phase runs for the current cycle, or null when there is nothing current to draw. */
export function currentCycle(model: CycleModel, periods: Period[]): { days: DayInfo[]; segments: Segment[] } | null {
  if (!model.lastStart || !model.cycleDay || model.cycleDay > MAX_CYCLE) return null;
  const length = Math.max(model.avgCycle, model.cycleDay);
  const days = Array.from({ length }, (_, i) => dayInfo(model, periods, addDays(model.lastStart!, i)));
  const segments: Segment[] = [];
  days.forEach((d, i) => {
    if (!d.phase) return;
    const last = segments.at(-1);
    if (last && last.phase === d.phase && last.to === i) { last.to = i + 1; last.end = d.date; }
    else segments.push({ phase: d.phase, from: i + 1, to: i + 1, start: d.date, end: d.date });
  });
  return { days, segments };
}
