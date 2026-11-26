"use server";
import { z } from "zod";
import { action, UserError } from "@/lib/action";
import { PHASES } from "@/lib/constants";
import { getContext, getCycle, getReminders } from "@/lib/data";
import { run } from "@/lib/db";
import { sendPush } from "@/lib/push";
import { isFor, nextOccurrence } from "@/lib/reminders";

const SUPPORT_IDS = new Set(Object.values(PHASES).flatMap((p) => p.support.map((s) => s.id)));

const Support = z.object({ actionId: z.string().refine((id) => SUPPORT_IDS.has(id), "Unknown suggestion."), on: z.boolean() });

export async function toggleSupport(input: unknown) {
  return action(Support, input, async ({ actionId, on }, me) => {
    const { today } = await getContext();
    await run(
      on ? "INSERT OR IGNORE INTO support_actions (user_id, date, action_id) VALUES (?, ?, ?)"
         : "DELETE FROM support_actions WHERE user_id = ? AND date = ? AND action_id = ?",
      [me.id, today, actionId],
    );
  });
}

const Done = z.object({ id: z.number().int().positive(), done: z.boolean() });

export async function toggleReminderDone(input: unknown) {
  return action(Done, input, async ({ id, done }, me) => {
    const [{ today }, { model }, reminders] = await Promise.all([getContext(), getCycle(), getReminders()]);
    const reminder = reminders.find((r) => r.id === id);
    if (!reminder || !isFor(reminder, me.id)) throw new UserError("That reminder isn't available.");
    if (nextOccurrence(reminder, today, model) !== today) throw new UserError("That reminder isn't due today.");
    await run(
      done ? "INSERT OR IGNORE INTO reminder_done (reminder_id, user_id, date) VALUES (?, ?, ?)"
           : "DELETE FROM reminder_done WHERE reminder_id = ? AND user_id = ? AND date = ?",
      [id, me.id, today],
    );
  });
}

const Encouragement = z.object({
  body: z.string().trim().min(1, "Write a few words first.").max(200, "Keep it under 200 characters."),
  emoji: z.enum(["💗", "🌟", "🤗", "☕", "💪", "💌"]),
});

export async function sendEncouragement(input: unknown) {
  return action(Encouragement, input, async ({ body, emoji }, me) => {
    const { partner } = await getContext();
    await run("INSERT INTO messages (from_user, to_user, kind, body, emoji, created_at) VALUES (?, ?, 'encouragement', ?, ?, ?)",
      [me.id, partner.id, body, emoji, Date.now()]);
    await sendPush(partner.id, { title: me.name, body, url: "/notes" });
  });
}
