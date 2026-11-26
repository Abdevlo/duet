import type { Metadata } from "next";
import { RemindersView } from "@/components/reminders/reminders-view";
import { occursOn, toView } from "@/components/reminders/shared";
import { getContext, getCycle, getDoneReminderIds, getReminders } from "@/lib/data";
import { addDays, timeIn } from "@/lib/dates";
import { nextOccurrence } from "@/lib/reminders";

export const metadata: Metadata = { title: "Reminders" };

export default async function RemindersPage() {
  const { me, partner, today } = await getContext();
  const [reminders, { model }, done] = await Promise.all([getReminders(), getCycle(), getDoneReminderIds(today)]);

  const days = Array.from({ length: 14 }, (_, i) => {
    const date = addDays(today, i);
    return { date, items: reminders.filter((r) => occursOn(r, date, model)).map((r) => toView(r, me.id)) };
  });
  const dueToday = days[0].items.filter((r) => r.forMe).map((r) => ({ ...r, done: done.has(r.id) }));
  const all = reminders.map((r) => ({ ...toView(r, me.id), next: nextOccurrence(r, today, model) }));

  return (
    <RemindersView role={me.role} partnerName={partner.name} today={today} now={timeIn(me.prefs.timezone)}
      dueToday={dueToday} days={days} all={all} hasCycle={model.hasData} />
  );
}
