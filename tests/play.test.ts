import { describe, expect, test } from "bun:test";
import { addDays } from "../lib/dates";
import { CHALLENGES, DATE_IDEAS, QUESTIONS, QUIZZES } from "../lib/play/content";
import { achievements, bestStreak, currentStreak, guessAccuracy, guessResult, intersect, pickForDate, quizScore, wheelRotation, type Stats } from "../lib/play/logic";

const unique = (ids: string[]) => new Set(ids).size === ids.length;

describe("content", () => {
  test("pools are large enough with unique ids", () => {
    expect(CHALLENGES.length).toBeGreaterThanOrEqual(40);
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(60);
    expect(unique(CHALLENGES.map((c) => c.id))).toBe(true);
    expect(unique(QUESTIONS.map((q) => q.id))).toBe(true);
    expect(unique(Object.values(DATE_IDEAS).flat().map((i) => i.title))).toBe(true);
  });
  test("has at least four quizzes of six or more questions", () => {
    expect(QUIZZES.length).toBeGreaterThanOrEqual(4);
    for (const q of QUIZZES) expect(q.questions.length).toBeGreaterThanOrEqual(6);
  });
});

describe("pickForDate", () => {
  test("is deterministic", () => {
    expect(pickForDate(QUESTIONS, "2026-11-26")).toBe(pickForDate(QUESTIONS, "2026-11-26"));
  });
  test("uses the whole pool before repeating, including before the epoch", () => {
    for (const start of ["2025-03-01", "2026-11-26"]) {
      for (const pool of [CHALLENGES, QUESTIONS]) {
        expect(new Set(pool.map((_, i) => pickForDate(pool, addDays(start, i)))).size).toBe(pool.length);
      }
    }
  });
});

describe("streaks", () => {
  const days = new Set(["2026-05-01", "2026-05-02", "2026-05-03", "2026-05-06", "2026-05-07"]);
  test("counts back from today", () => expect(currentStreak(days, "2026-05-07")).toBe(2));
  test("a not-yet-done today doesn't break it", () => expect(currentStreak(days, "2026-05-08")).toBe(2));
  test("a missed day breaks it", () => expect(currentStreak(days, "2026-05-09")).toBe(0));
  test("finds the best run across months", () => {
    expect(bestStreak(days)).toBe(3);
    expect(bestStreak(new Set(["2026-02-28", "2026-03-01"]))).toBe(2);
    expect(bestStreak(new Set())).toBe(0);
  });
  test("couple streak needs both", () => {
    const both = intersect(days, new Set(["2026-05-03", "2026-05-07"]));
    expect([...both]).toEqual(["2026-05-03", "2026-05-07"]);
    expect(currentStreak(both, "2026-05-07")).toBe(1);
  });
});

describe("scoring", () => {
  test("quiz and mood guesses", () => {
    expect(quizScore([0, 1, 2], [0, 3, 2])).toBe(2);
    expect([guessResult(3, 3), guessResult(3, 4), guessResult(1, 5)]).toEqual(["exact", "close", "miss"]);
    expect(guessAccuracy(["exact", "close", "miss", "exact"])).toBe(63);
    expect(guessAccuracy([])).toBe(0);
  });
});

describe("wheelRotation", () => {
  test("lands the chosen segment under the pointer from any position", () => {
    let current = 0;
    for (const index of [3, 0, 7, 7, 2]) {
      const next = wheelRotation(current, index, 8);
      expect(next - current).toBeGreaterThanOrEqual(5 * 360);
      const underPointer = Math.floor(((360 - (next % 360)) % 360) / 45);
      expect(underPointer).toBe(index);
      current = next;
    }
  });
});

describe("achievements", () => {
  const zero: Stats = {
    checkins: 0, bestMine: 0, bestCouple: 0, challengesMine: 0, challengesCouple: 0, questionsMine: 0, questionsBoth: 0, exactGuesses: 0,
    quizzesBoth: 0, quizCount: 5, bestQuizPercent: 0, datesDone: 0, notesSent: 0, appreciationsSent: 0, supportActions: 0,
  };
  test("starts fully locked with 12 or more entries", () => {
    const list = achievements(zero);
    expect(list.length).toBeGreaterThanOrEqual(12);
    expect(list.some((a) => a.unlocked)).toBe(false);
    expect(unique(list.map((a) => a.id))).toBe(true);
  });
  test("unlocks and caps progress", () => {
    const list = achievements({ ...zero, bestCouple: 5, quizzesBoth: 5 });
    const by = (id: string) => list.find((a) => a.id === id)!;
    expect(by("in-sync")).toMatchObject({ unlocked: true, value: 3 });
    expect(by("unbreakable")).toMatchObject({ unlocked: false, value: 5, target: 14 });
    expect(by("quiz-master").unlocked).toBe(true);
  });
});
