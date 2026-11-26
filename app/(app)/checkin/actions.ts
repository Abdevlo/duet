"use server";
import { z } from "zod";
import { action, UserError } from "@/lib/action";
import { CRAVINGS, SUPPORT_NEEDS, SUPPORT_OFFERS, SYMPTOMS } from "@/lib/constants";
import { addDays, isISODate, todayIn } from "@/lib/dates";
import { run } from "@/lib/db";

const rating = z.number().int().min(1).max(5);
const ids = (options: readonly { id: string }[]) =>
  z.array(z.enum(options.map((o) => o.id))).max(options.length);
const note = z.string().trim().max(1000, "Notes can be up to 1000 characters.");

const Save = z.object({
  date: z.string().refine(isISODate, "That date isn't valid."),
  mood: rating.optional(),
  energy: rating.optional(),
  note: note.optional(),
  privateNote: note.optional(),
  data: z.object({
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
      ROLE_KEYS[me.role].flatMap((key) => (input.data[key] === undefined ? [] : [[key, input.data[key]]])),
    );
    const { mood, energy, note, privateNote } = input;
    if (mood === undefined && energy === undefined && note === undefined && privateNote === undefined && !Object.keys(data).length) {
      throw new UserError("Add at least one thing before saving.");
    }

    await run(
      `INSERT INTO checkins (user_id, date, mood, energy, data, note, private_note, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id, date) DO UPDATE SET
         mood = COALESCE(excluded.mood, checkins.mood),
         energy = COALESCE(excluded.energy, checkins.energy),
         data = json_patch(checkins.data, excluded.data),
         note = CASE WHEN ? THEN excluded.note ELSE checkins.note END,
         private_note = CASE WHEN ? THEN excluded.private_note ELSE checkins.private_note END,
         updated_at = excluded.updated_at`,
      [me.id, input.date, mood ?? null, energy ?? null, JSON.stringify(data), note ?? "", privateNote ?? "", Date.now(),
        note === undefined ? 0 : 1, privateNote === undefined ? 0 : 1],
    );
  });
}
