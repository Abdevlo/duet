import "server-only";
import { occursOn } from "@/components/reminders/shared";
import { buildCycle, type Period } from "./cycle";
import { addDays, timeIn, todayIn } from "./dates";
import { all, run } from "./db";
import { pushConfigured, sendPush } from "./push";
import { isFor } from "./reminders";
import type { Reminder } from "./types";
import { parseUser, type UserRow } from "./users";

/** reminders.last_pushed holds one "userId:date" entry per recipient, comma separated. */
const readSent = (value: string | null) =>
  new Map((value ?? "").split(",").filter(Boolean).map((entry) => entry.split(":") as [string, string]));
const writeSent = (sent: Map<string, string>) => [...sent].map(([id, date]) => `${id}:${date}`).join(",");

/**
 * Pushes due reminders, in each recipient's own timezone, at most once per recipient per occurrence.
 * - default (frequent pinger): sends once the reminder's time has passed.
 * - daily (once-a-day cron): sends everything scheduled for today, even if its time is still to come.
 */
export async function pushDueReminders(daily: boolean, now = new Date()) {
  if (!pushConfigured()) return { sent: 0, configured: false };
  const [userRows, reminders, periods, subscribers, done] = await Promise.all([
    all<UserRow>("SELECT id, role, username, name, prefs FROM users"),
    all<Reminder>("SELECT * FROM reminders WHERE enabled = 1"),
    all<Period>("SELECT id, start_date, end_date, note FROM periods ORDER BY start_date"),
    all<{ user_id: number }>("SELECT DISTINCT user_id FROM push_subscriptions"),
    all<{ reminder_id: number; user_id: number; date: string }>("SELECT * FROM reminder_done WHERE date >= ?", [addDays(todayIn("UTC", now), -3)]),
  ]);
  const users = userRows.map(parseUser);
  const her = users.find((u) => u.role === "her");
  if (!her) return { sent: 0, configured: true };
  const subscribed = new Set(subscribers.map((s) => s.user_id));
  const completed = new Set(done.map((d) => `${d.reminder_id}:${d.user_id}:${d.date}`));

  const recipients = users.filter((u) => subscribed.has(u.id)).map((user) => {
    const today = todayIn(user.prefs.timezone, now);
    const time = timeIn(user.prefs.timezone, now);
    const model = (date: string) => buildCycle(periods, date, her.prefs);
    return { user, today, time, yesterday: addDays(today, -1), todayModel: model(today), yesterdayModel: model(addDays(today, -1)) };
  });

  let count = 0;
  for (const reminder of reminders) {
    let stored = reminder.last_pushed;
    for (const { user, today, time, yesterday, todayModel, yesterdayModel } of recipients) {
      if (!isFor(reminder, user.id)) continue;
      let date: string | null = null;
      if (occursOn(reminder, today, todayModel) && (daily || reminder.time <= time)) date = today;
      // Late-evening reminders that the pinger only reaches just after midnight.
      else if (!daily && time < "01:00" && reminder.time >= "23:00" && occursOn(reminder, yesterday, yesterdayModel)) date = yesterday;
      if (!date || completed.has(`${reminder.id}:${user.id}:${date}`)) continue;

      const sent = readSent(stored);
      if ((sent.get(String(user.id)) ?? "") >= date) continue;
      sent.set(String(user.id), date);
      const next = writeSent(sent);
      // Compare-and-swap so overlapping runs can't send twice.
      const claim = await run("UPDATE reminders SET last_pushed = ? WHERE id = ? AND last_pushed IS ?", [next, reminder.id, stored]);
      if (!claim.rowsAffected) break;
      stored = next;
      const when = reminder.time > time && date === today ? `Today at ${reminder.time}` : `Due at ${reminder.time}`;
      await sendPush(user.id, { title: reminder.title, body: reminder.note ? `${when} · ${reminder.note}` : when, url: `/reminders?r=${reminder.id}` });
      count++;
    }
  }
  return { sent: count, configured: true };
}
