import { describe, expect, test } from "bun:test";
import { careMessage } from "../lib/care-message";
import type { Checkin, CheckinData } from "../lib/types";

const log = (data: CheckinData, extra: Partial<Checkin> = {}): Checkin => ({
  userId: 1, date: "2026-11-28", mood: null, energy: null, data, note: "", privateNote: "", updatedAt: 0, ...extra,
});
const say = (c: Checkin | null, date = "2026-11-28") => careMessage(c, date, "baby");

describe("careMessage", () => {
  test("says nothing without a usable check-in", () => {
    expect(say(null)).toBeNull();
    expect(say(log({}))).toBeNull();
    expect(say(log({}, { note: "only a note" }))).toBeNull();
  });
  test("severe pain outranks a good mood", () => {
    expect(say(log({ pain: 8, moods: { morning: 5 } }))!.him).toMatch(/pain/i);
  });
  test("the night mood wins over the morning mood", () => {
    expect(say(log({ moods: { morning: 5, night: 1 } }))!.him).toMatch(/low|hard/i);
    expect(say(log({ moods: { morning: 1, night: 5 } }))!.him).toMatch(/great|good|bright/i);
  });
  test("mentions what she asked for and craves", () => {
    const m = say(log({ pain: 5, needs: ["hugs"], cravings: ["chocolate"] }))!;
    expect(m.her).toContain("hug");
    expect(m.him).toContain("hugs");
    expect(m.him).toContain("chocolate");
  });
  test("names the symptom", () => {
    expect(say(log({ symptoms: ["headache"] }))!.him.toLowerCase()).toContain("a headache");
  });
  test("works with only the shared fields", () => {
    expect(say(log({ moods: { morning: 3 }, needs: ["space"] }))!.him).toContain("space");
  });
  test("uses the pet name, starting sentences with a capital", () => {
    for (let day = 1; day <= 6; day++) {
      const her = say(log({ moods: { night: 5 } }), `2026-12-0${day}`)!.her;
      expect(her).toContain("baby");
      expect(her[0]).toBe(her[0].toUpperCase());
      expect(her).not.toContain("{");
    }
  });
  test("is stable within a day and varies across days", () => {
    const c = log({ moods: { night: 5 } });
    expect(say(c, "2026-12-01")).toEqual(say(c, "2026-12-01"));
    expect(say(c, "2026-12-01")).not.toEqual(say(c, "2026-12-02"));
  });
});
