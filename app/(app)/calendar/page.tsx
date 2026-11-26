import type { Metadata } from "next";
import { CalendarView } from "@/components/calendar/calendar-view";
import type { DayLog } from "@/components/calendar/types";
import { getCheckins, getContext, getCycle } from "@/lib/data";
import { publicUser } from "@/lib/users";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage() {
  const { me, her, him, today } = await getContext();
  const [{ periods, model }, checkins] = await Promise.all([getCycle(), getCheckins("2000-01-01", today)]);
  const logs: DayLog[] = checkins.map((c) => ({
    userId: c.userId,
    date: c.date,
    flow: c.data.flow ?? null,
    pain: c.data.pain ?? null,
    symptoms: c.data.symptoms ?? [],
    needs: c.data.needs ?? [],
  }));

  return (
    <CalendarView
      today={today}
      periods={periods}
      model={model}
      logs={logs}
      her={publicUser(her)}
      him={publicUser(him)}
      isHer={me.id === her.id}
      detailsShared={her.prefs.shareDetails}
      weekStartsMonday={me.prefs.weekStartsMonday}
    />
  );
}
