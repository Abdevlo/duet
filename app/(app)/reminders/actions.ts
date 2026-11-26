"use server";
import { z } from "zod";
import { isCycleRepeat } from "@/components/reminders/shared";
import { action, UserError } from "@/lib/action";
import { one, run } from "@/lib/db";
import { isISODate, todayIn } from "@/lib/dates";
import { isFor } from "@/lib/reminders";
import type { Reminder } from "@/lib/types";

const Id = z.number().int().positive();
const Fields = z.object({
  title: z.string().trim().min(1, "Give your reminder a title.").max(80, "Keep the title under 80 characters."),
  note: z.string().trim().max(300, "Keep the note under 300 characters."),
  audience: z.enum(["me", "partner", "both"]),
  repeat: z.enum(["once", "daily", "weekly", "monthly", "before_period", "ovulation"]),
  date: z.string().refine(isISODate, "Pick a valid date.").nullable(),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Pick a valid time."),
  offsetDays: z.number().int().min(0).max(14, "Choose 14 days or fewer."),
});
const Save = Fields.extend({ id: Id.optional() });

export async function saveReminder(input: unknown) {
  return action(Save, input, async (d, me) => {
    const cyclic = isCycleRepeat(d.repeat);
    const date = cyclic ? null : d.date;
    if (!cyclic && !date) throw new UserError("Pick a date.");
    if (d.repeat === "once" && date! < todayIn(me.prefs.timezone)) throw new UserError("That date has already passed.");
    const values = [d.title, d.note, d.audience, d.repeat, date, d.time, cyclic ? d.offsetDays : 0];
    if (d.id) {
      const r = await run(
        `UPDATE reminders SET title = ?, note = ?, audience = ?, repeat = ?, date = ?, time = ?, offset_days = ?, last_pushed = NULL
         WHERE id = ? AND owner_id = ?`, [...values, d.id, me.id]);
      if (!r.rowsAffected) throw new UserError("You can only edit your own reminders.");
    } else {
      const count = await one<{ n: number }>("SELECT COUNT(*) AS n FROM reminders WHERE owner_id = ?", [me.id]);
      if ((count?.n ?? 0) >= 100) throw new UserError("That's a lot of reminders. Delete a few first.");
      await run(
        `INSERT INTO reminders (title, note, audience, repeat, date, time, offset_days, owner_id, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [...values, me.id, Date.now()]);
    }
    return undefined;
  });
}

export async function deleteReminder(input: unknown) {
  return action(z.object({ id: Id }), input, async ({ id }, me) => {
    const own = await one("SELECT id FROM reminders WHERE id = ? AND owner_id = ?", [id, me.id]);
    if (!own) throw new UserError("You can only delete your own reminders.");
    await run("DELETE FROM reminder_done WHERE reminder_id = ?", [id]);
    await run("DELETE FROM reminders WHERE id = ?", [id]);
    return undefined;
  });
}

export async function toggleReminder(input: unknown) {
  return action(z.object({ id: Id, enabled: z.boolean() }), input, async ({ id, enabled }, me) => {
    const r = await run("UPDATE reminders SET enabled = ? WHERE id = ? AND owner_id = ?", [enabled ? 1 : 0, id, me.id]);
    if (!r.rowsAffected) throw new UserError("You can only change your own reminders.");
    return undefined;
  });
}

export async function setReminderDone(input: unknown) {
  return action(z.object({ id: Id, done: z.boolean() }), input, async ({ id, done }, me) => {
    const reminder = await one<Reminder>("SELECT * FROM reminders WHERE id = ?", [id]);
    if (!reminder || !isFor(reminder, me.id)) throw new UserError("That reminder isn't available.");
    const key = [id, me.id, todayIn(me.prefs.timezone)];
    await run(done
      ? "INSERT OR IGNORE INTO reminder_done (reminder_id, user_id, date) VALUES (?, ?, ?)"
      : "DELETE FROM reminder_done WHERE reminder_id = ? AND user_id = ? AND date = ?", key);
    return undefined;
  });
}
