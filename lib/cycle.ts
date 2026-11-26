import { addDays, diffDays, type ISODate } from "./dates";

export type Period = { id: number; start_date: ISODate; end_date: ISODate | null; note: string };
export type Phase = "menstrual" | "follicular" | "ovulatory" | "luteal" | "pms";
export type CycleSettings = { defaultCycle: number; defaultPeriod: number; lutealLength: number };

export const DEFAULT_SETTINGS: CycleSettings = { defaultCycle: 28, defaultPeriod: 5, lutealLength: 14 };
export const MIN_CYCLE = 18;
export const MAX_CYCLE = 60;

export type CycleRecord = { start: ISODate; end: ISODate | null; length: number | null; periodLength: number | null; outlier: boolean };

export type CycleModel = {
  today: ISODate;
  hasData: boolean;
  history: CycleRecord[]; // oldest first
  avgCycle: number;
  avgPeriod: number;
  shortest: number | null;
  longest: number | null;
  variability: number; // longest - shortest over recent cycles
  irregular: boolean;
  confidence: "low" | "medium" | "high";
  lastStart: ISODate | null;
  cycleDay: number | null;
  phase: Phase | null;
  /** expected next period start; may be in the past when late */
  nextStart: ISODate | null;
  daysUntilNext: number | null;
  daysLate: number;
  windowDays: number; // +/- uncertainty around nextStart
  ovulation: ISODate | null; // for the current cycle
  fertileStart: ISODate | null;
  fertileEnd: ISODate | null;
  onPeriod: boolean;
  openPeriodId: number | null; // period with no end date
  lutealLength: number;
};

const weightedMean = (xs: number[]) => {
  let sum = 0, weights = 0;
  xs.forEach((x, i) => { sum += x * (i + 1); weights += i + 1; });
  return Math.round(sum / weights);
};

export function buildCycle(periods: Period[], today: ISODate, settings: CycleSettings = DEFAULT_SETTINGS): CycleModel {
  const sorted = [...periods].filter((p) => p.start_date <= today).sort((a, b) => a.start_date.localeCompare(b.start_date));
  const history: CycleRecord[] = sorted.map((p, i) => {
    const next = sorted[i + 1];
    const length = next ? diffDays(p.start_date, next.start_date) : null;
    return {
      start: p.start_date,
      end: p.end_date,
      length,
      periodLength: p.end_date ? diffDays(p.start_date, p.end_date) + 1 : null,
      outlier: length !== null && (length < MIN_CYCLE || length > MAX_CYCLE),
    };
  });
  const lengths = history.filter((c) => c.length !== null && !c.outlier).map((c) => c.length!).slice(-6);
  const periodLengths = history.filter((c) => c.periodLength !== null).map((c) => c.periodLength!).slice(-6);
  const avgCycle = lengths.length ? weightedMean(lengths) : settings.defaultCycle;
  const avgPeriod = periodLengths.length ? weightedMean(periodLengths) : settings.defaultPeriod;
  const shortest = lengths.length ? Math.min(...lengths) : null;
  const longest = lengths.length ? Math.max(...lengths) : null;
  const variability = lengths.length > 1 ? longest! - shortest! : 0;
  const irregular = lengths.length >= 3 && variability > 8;
  const confidence = lengths.length < 2 || irregular ? "low" : lengths.length >= 4 && variability <= 4 ? "high" : "medium";

  const last = sorted.at(-1) ?? null;
  const base: CycleModel = {
    today, hasData: !!last, history, avgCycle, avgPeriod, shortest, longest, variability, irregular, confidence,
    lastStart: last?.start_date ?? null, cycleDay: null, phase: null, nextStart: null, daysUntilNext: null, daysLate: 0,
    windowDays: lengths.length > 1 ? Math.max(1, Math.ceil(variability / 2)) : 3,
    ovulation: null, fertileStart: null, fertileEnd: null, onPeriod: false, openPeriodId: null,
    lutealLength: settings.lutealLength,
  };
  if (!last) return base;

  const nextStart = addDays(last.start_date, avgCycle);
  const ovulation = addDays(nextStart, -settings.lutealLength);
  const cycleDay = diffDays(last.start_date, today) + 1;
  // An open period stops counting as "on period" after 10 days (probably forgot to log the end).
  const onPeriod = last.end_date ? today <= last.end_date : cycleDay <= 10;
  const model: CycleModel = {
    ...base,
    cycleDay,
    nextStart,
    daysUntilNext: diffDays(today, nextStart),
    daysLate: Math.max(0, diffDays(nextStart, today)),
    ovulation,
    fertileStart: addDays(ovulation, -5),
    fertileEnd: addDays(ovulation, 1),
    onPeriod,
    openPeriodId: last.end_date ? null : last.id,
  };
  model.phase = dayInfo(model, sorted, today).phase;
  return model;
}

export type DayInfo = {
  date: ISODate;
  phase: Phase | null;
  period: "logged" | "predicted" | null;
  fertile: boolean;
  ovulation: boolean;
  pms: boolean;
  cycleDay: number | null;
  predicted: boolean; // derived from a projected (not yet logged) cycle, or in the future
};

/** What is known / estimated about one calendar day. `periods` must be the same list given to buildCycle. */
export function dayInfo(model: CycleModel, periods: Period[], date: ISODate): DayInfo {
  const info: DayInfo = { date, phase: null, period: null, fertile: false, ovulation: false, pms: false, cycleDay: null, predicted: date > model.today };
  const sorted = [...periods].sort((a, b) => a.start_date.localeCompare(b.start_date));
  const idx = sorted.findLastIndex((p) => p.start_date <= date);
  if (idx < 0 || !model.lastStart) return info;

  let start = sorted[idx].start_date;
  const next = sorted[idx + 1];
  let length: number;
  let projected = false;
  if (next) {
    length = diffDays(start, next.start_date);
  } else {
    length = model.avgCycle;
    const offset = diffDays(start, date);
    // Late: days past the expected start stay in the current (extended) cycle up to today.
    if (offset >= length && date <= model.today) {
      info.cycleDay = offset + 1;
      info.phase = "pms";
      info.pms = true;
      return info;
    }
    if (offset >= length) {
      // Future cycles. When already late, anchor projections to today.
      let anchor = addDays(start, length);
      if (anchor <= model.today) anchor = addDays(model.today, 1);
      if (date < anchor) { info.cycleDay = offset + 1; info.phase = "pms"; info.pms = true; return info; }
      start = addDays(anchor, Math.floor(diffDays(anchor, date) / length) * length);
      projected = true;
    }
  }

  const day = diffDays(start, date) + 1;
  info.cycleDay = day;
  info.predicted = projected || date > model.today;
  // Gaps too long to be a single cycle: don't invent phases.
  if (length > MAX_CYCLE && day > MAX_CYCLE) return info;

  const logged = !projected ? sorted[idx] : null;
  const bleedDays = logged?.end_date ? diffDays(logged.start_date, logged.end_date) + 1 : model.avgPeriod;
  const ovDay = Math.max(bleedDays + 2, length - model.lutealLength + 1);

  if (day <= bleedDays) {
    info.phase = "menstrual";
    info.period = projected || (!logged?.end_date && date > model.today) ? "predicted" : "logged";
  } else if (day >= ovDay - 5 && day <= ovDay + 1) {
    info.phase = "ovulatory";
  } else if (day < ovDay - 5) {
    info.phase = "follicular";
  } else if (day > length - 5) {
    info.phase = "pms";
  } else {
    info.phase = "luteal";
  }
  info.fertile = day >= ovDay - 5 && day <= ovDay + 1;
  info.ovulation = day === ovDay;
  info.pms = info.phase === "pms";
  return info;
}

/** Validation for creating/editing a period. Returns an error message or null. */
export function validatePeriod(input: { id?: number; start_date: ISODate; end_date: ISODate | null }, existing: Period[], today: ISODate): string | null {
  const { start_date: s, end_date: e } = input;
  if (s > today) return "A period can't start in the future.";
  if (e) {
    if (e < s) return "The end date is before the start date.";
    if (e > today) return "The end date can't be in the future.";
    if (diffDays(s, e) + 1 > 14) return "That's longer than 14 days. Please check the dates.";
  }
  const end = e ?? s;
  for (const p of existing) {
    if (p.id === input.id) continue;
    const pEnd = p.end_date ?? p.start_date;
    if (s <= pEnd && end >= p.start_date) return "These dates overlap another logged period.";
    if (Math.abs(diffDays(p.start_date, s)) < 10) return "Another period starts within 10 days of this one. Edit that entry instead.";
  }
  return null;
}
