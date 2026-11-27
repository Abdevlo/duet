"use server";
import { z } from "zod";
import { action, UserError } from "@/lib/action";
import { CRAVINGS, MOOD_TIMES, moodTimeAt, SUPPORT_NEEDS, SUPPORT_OFFERS, SYMPTOMS } from "@/lib/constants";
import { addDays, isISODate, timeIn, todayIn } from "@/lib/dates";
import { run } from "@/lib/db";

const rating = z.number().int().min(1).max(5);
const ids = (options: readonly { id: string }[]) =>
  z.array(z.enum(options.map((o) => o.id))).max(options.length);
const note = z.string().trim().max(1000, "Notes can be up to 1000 characters.");

const Save = z.object({
  date: z.string().refine(isISODate, "That date isn't valid."),
  energy: rating.optional(),
  note: note.optional(),
  privateNote: note.optional(),
  data: z.object({
    moods: z.object({ morning: rating.optional(), afternoon: rating.optional(), night: rating.optional() }).optional(),
    symptoms: ids(SYMPTOMS).optional(),
    flow: z.number().int().min(0).max(4).optional(),
    pain: z.number().int().min(0).max(10).optional(),
    sleepHours: z.number().min(0).max(14).optional(),
    sleepQuality: rating.optional(),
    cravings: ids(CRAVINGS).optional(),
    wellbeing: rating.optional(),
    needs: ids(SUPPORT_NEEDS).optional(),
    stress: rating.optional(),
    relationship: rating.optional(),
    offers: ids(SUPPORT_OFFERS).optional(),
    supportText: z.string().trim().max(300, "Keep your message under 300 characters.").optional(),
  }),
});

const ROLE_KEYS = {
  her: ["symptoms", "flow", "pain", "sleepHours", "sleepQuality", "cravings", "wellbeing", "needs"],
  him: ["stress", "relationship", "offers", "supportText"],
} as const;

/** Merges the submitted fields into the day's check-in; anything not submitted is left as it was. */
export async function saveCheckin(input: unknown) {
  return action(Save, input, async (input, me) => {
    const today = todayIn(me.prefs.timezone);
    if (input.date > today || input.date < addDays(today, -14)) throw new UserError("You can only check in for the past 14 days.");

    const data = Object.fromEntries(
      (["moods", ...ROLE_KEYS[me.role]] as const).flatMap((key) => (input.data[key] === undefined ? [] : [[key, input.data[key]]])),
    );
    const { moods } = input.data;
    if (input.date === today) {
      const now = moodTimeAt(Number(timeIn(me.prefs.timezone).slice(0, 2)));
      if (MOOD_TIMES.some((t, i) => i > now && moods?.[t.id] !== undefined)) throw new UserError("That part of the day hasn't happened yet.");
    }
    const { energy, note, privateNote } = input;
    if (energy === undefined && note === undefined && privateNote === undefined && !Object.keys(data).length) {
      throw new UserError("Add at least one thing before saving.");
    }

    await run(
      `INSERT INTO checkins (user_id, date, energy, data, note, private_note, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id, date) DO UPDATE SET
         energy = COALESCE(excluded.energy, checkins.energy),
         data = json_patch(checkins.data, excluded.data),
         note = CASE WHEN ? THEN excluded.note ELSE checkins.note END,
         private_note = CASE WHEN ? THEN excluded.private_note ELSE checkins.private_note END,
         updated_at = excluded.updated_at`,
      [me.id, input.date, energy ?? null, JSON.stringify(data), note ?? "", privateNote ?? "", Date.now(),
        note === undefined ? 0 : 1, privateNote === undefined ? 0 : 1],
    );
    // The day's mood (used by trends, calendar and games) is the average of the times logged.
    if (moods) {
      await run(
        "UPDATE checkins SET mood = (SELECT CAST(ROUND(AVG(value)) AS INTEGER) FROM json_each(checkins.data, '$.moods')) WHERE user_id = ? AND date = ?",
        [me.id, input.date],
      );
    }
  });
}
