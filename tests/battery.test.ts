import { describe, expect, test } from "bun:test";
import { batteryLevel } from "../lib/battery";
import type { Checkin, CheckinData } from "../lib/types";

const log = (data: CheckinData, extra: Partial<Checkin> = {}): Checkin => ({
  userId: 1, date: "2026-11-28", mood: null, energy: null, data, note: "", privateNote: "", updatedAt: 0, ...extra,
});

describe("batteryLevel", () => {
  test("is empty without anything relevant", () => {
    expect(batteryLevel(null)).toBeNull();
    expect(batteryLevel(log({ needs: ["hugs"] }, { note: "hi" }))).toBeNull();
  });
  test("a good day is full", () => {
    expect(batteryLevel(log({ moods: { morning: 5 }, sleepHours: 8, sleepQuality: 5 }, { energy: 5 }))).toBe(100);
  });
  test("pain, flow and symptoms drain it", () => {
    expect(batteryLevel(log({ moods: { morning: 3 }, pain: 6, flow: 4, symptoms: ["cramps", "headache"] }, { energy: 3 }))).toBe(24);
  });
  test("stays between 5 and 100", () => {
    expect(batteryLevel(log({ pain: 10, sleepHours: 3, sleepQuality: 1, flow: 4 }, { energy: 1 }))).toBe(5);
  });
  test("uses mood alone, preferring the night one", () => {
    expect(batteryLevel(log({ moods: { morning: 5, night: 2 } }))).toBe(40);
  });
});
