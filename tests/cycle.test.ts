import { describe, expect, test } from "bun:test";
import { buildCycle, dayInfo, validatePeriod, type Period } from "../lib/cycle";
import { addDays, todayIn } from "../lib/dates";

const make = (starts: string[], len = 5): Period[] =>
  starts.map((s, i) => ({ id: i + 1, start_date: s, end_date: addDays(s, len - 1), note: "" }));
const regular = make(["2026-01-01", "2026-01-29", "2026-02-26", "2026-03-26", "2026-04-23"]);

describe("buildCycle", () => {
  test("predicts a regular cycle", () => {
    const m = buildCycle(regular, "2026-05-01");
    expect(m.avgCycle).toBe(28);
    expect(m.nextStart).toBe("2026-05-21");
    expect(m.daysUntilNext).toBe(20);
    expect(m.ovulation).toBe("2026-05-07");
    expect(m.fertileStart).toBe("2026-05-02");
    expect(m.cycleDay).toBe(9);
    expect(m.irregular).toBe(false);
    expect(m.confidence).toBe("high");
  });
  test("handles no data", () => {
    const m = buildCycle([], "2026-05-01");
    expect(m.hasData).toBe(false);
    expect(m.nextStart).toBeNull();
    expect(dayInfo(m, [], "2026-05-01").phase).toBeNull();
  });
  test("flags irregular cycles", () => {
    const m = buildCycle(make(["2026-01-01", "2026-01-23", "2026-03-01", "2026-03-27"]), "2026-04-01");
    expect(m.irregular).toBe(true);
    expect(m.windowDays).toBeGreaterThan(4);
  });
  test("ignores outlier gaps (missed logging)", () => {
    const m = buildCycle(make(["2025-09-01", "2026-01-01", "2026-01-29", "2026-02-26"]), "2026-03-01");
    expect(m.avgCycle).toBe(28);
    expect(m.history[0].outlier).toBe(true);
  });
  test("reports late periods and projects from today", () => {
    const m = buildCycle(regular, "2026-05-25");
    expect(m.daysLate).toBe(4);
    expect(m.phase).toBe("pms");
    expect(dayInfo(m, regular, "2026-05-26").period).toBe("predicted");
  });
  test("projects future periods", () => {
    const m = buildCycle(regular, "2026-05-01");
    expect(dayInfo(m, regular, "2026-05-21").period).toBe("predicted");
    expect(dayInfo(m, regular, "2026-06-18").period).toBe("predicted");
    expect(dayInfo(m, regular, "2026-06-04").ovulation).toBe(true);
  });
});

describe("validatePeriod", () => {
  const today = "2026-05-01";
  test("rejects future, inverted and overlapping ranges", () => {
    expect(validatePeriod({ start_date: "2026-05-02", end_date: null }, [], today)).toBeTruthy();
    expect(validatePeriod({ start_date: "2026-04-10", end_date: "2026-04-09" }, [], today)).toBeTruthy();
    expect(validatePeriod({ start_date: "2026-04-24", end_date: null }, regular, today)).toBeTruthy();
  });
  test("allows editing the same entry", () => {
    expect(validatePeriod({ id: 5, start_date: "2026-04-22", end_date: "2026-04-26" }, regular, today)).toBeNull();
  });
});

test("todayIn respects timezone", () => {
  expect(todayIn("Pacific/Auckland", new Date("2026-01-01T20:00:00Z"))).toBe("2026-01-02");
});
