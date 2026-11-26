import { getContext, getCycle, getDoneReminderIds, getReminders } from "@/lib/data";
import { isFor } from "@/lib/reminders";
import { ReminderAlarm } from "./reminder-alarm";
import { occursOn } from "./shared";

/** Mounted once in the app layout: feeds today's open reminders to the in-browser alarm. */
export async function ReminderWatcher() {
  const { me, today } = await getContext();
  const [reminders, { model }, done] = await Promise.all([getReminders(), getCycle(), getDoneReminderIds(today)]);
  const items = reminders
    .filter((r) => isFor(r, me.id) && !done.has(r.id) && occursOn(r, today, model))
    .map((r) => ({ id: r.id, title: r.title, note: r.note, time: r.time }));
  return <ReminderAlarm items={items} today={today} timezone={me.prefs.timezone} userId={me.id} />;
}
