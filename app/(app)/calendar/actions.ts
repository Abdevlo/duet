"use server";
import { z } from "zod";
import { action, UserError } from "@/lib/action";
import { validatePeriod, type Period } from "@/lib/cycle";
import { SYMPTOMS } from "@/lib/constants";
import { getContext } from "@/lib/data";
import { isISODate } from "@/lib/dates";
import { all, run } from "@/lib/db";
import type { User } from "@/lib/types";

const date = z.string().refine((d) => isISODate(d) && d >= "2000-01-01", "Please pick a valid date.");
const id = z.number().int().positive();

function onlyHer(user: User) {
  if (user.role !== "her") throw new UserError("Only she can change cycle logs.");
}

const PeriodInput = z.object({
  id: id.optional(),
  start_date: date,
  end_date: date.nullable(),
  note: z.string().trim().max(280, "Keep the note under 280 characters."),
});

export async function savePeriod(input: unknown) {
  return action(PeriodInput, input, async (data, user) => {
    onlyHer(user);
    const { today } = await getContext();
    const periods = await all<Period>("SELECT id, start_date, end_date, note FROM periods");
    if (data.id && !periods.some((p) => p.id === data.id)) throw new UserError("That period no longer exists.");
    const problem = validatePeriod(data, periods, today);
    if (problem) throw new UserError(problem);
    if (data.id) {
      await run("UPDATE periods SET start_date = ?, end_date = ?, note = ? WHERE id = ?", [data.start_date, data.end_date, data.note, data.id]);
    } else {
      await run("INSERT INTO periods (start_date, end_date, note, created_at) VALUES (?, ?, ?, ?)", [data.start_date, data.end_date, data.note, Date.now()]);
    }
    return undefined;
  });
}

export async function deletePeriod(input: unknown) {
  return action(z.object({ id }), input, async (data, user) => {
    onlyHer(user);
    const result = await run("DELETE FROM periods WHERE id = ?", [data.id]);
    if (!result.rowsAffected) throw new UserError("That period no longer exists.");
    return undefined;
  });
}

/** Omitted fields are left alone; null clears a field. */
const DayInput = z.object({
  date,
  flow: z.number().int().min(0).max(4).nullable().optional(),
  pain: z.number().int().min(0).max(10).nullable().optional(),
  symptoms: z.array(z.enum(SYMPTOMS.map((s) => s.id))).max(SYMPTOMS.length).optional(),
});

export async function logDay(input: unknown) {
  return action(DayInput, input, async ({ date: day, ...fields }, user) => {
    onlyHer(user);
    const { today } = await getContext();
    if (day > today) throw new UserError("You can't log a day that hasn't happened yet.");
    // JSON merge patch: only the keys sent here change, everything else in `data` survives.
    const patch = JSON.stringify(fields);
    await run(
      `INSERT INTO checkins (user_id, date, data, updated_at) VALUES (?, ?, json_patch('{}', ?), ?)
       ON CONFLICT (user_id, date) DO UPDATE SET
         data = json_patch(CASE WHEN json_valid(checkins.data) THEN checkins.data ELSE '{}' END, ?),
         updated_at = excluded.updated_at`,
      [user.id, day, patch, Date.now(), patch],
    );
    return undefined;
  });
}
