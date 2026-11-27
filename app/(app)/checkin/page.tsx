import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { CheckinFlow, type HerContext } from "@/components/checkin/checkin-flow";
import { DailyRecap } from "@/components/checkin/daily-recap";
import { DateStrip } from "@/components/checkin/date-strip";
import { PageHeader } from "@/components/ui/display";
import { moodTimeAt, PHASES } from "@/lib/constants";
import { dayInfo } from "@/lib/cycle";
import { getCheckins, getContext, getCycle } from "@/lib/data";
import { addDays, isISODate, relativeDay, timeIn } from "@/lib/dates";
import { publicUser } from "@/lib/users";

export const metadata: Metadata = { title: "Check-in" };

export default async function CheckinPage({ searchParams }: { searchParams: Promise<{ date?: string | string[] }> }) {
  const { me, partner, today } = await getContext();
  const { date: requested } = await searchParams;
  const from = addDays(today, -14);
  if (requested !== undefined && (typeof requested !== "string" || !isISODate(requested) || requested < from || requested > today)) {
    redirect("/checkin");
  }
  const date = requested ?? today;

  const checkins = await getCheckins(from, today);
  const mine = checkins.find((c) => c.userId === me.id && c.date === date) ?? null;
  const theirs = checkins.find((c) => c.userId === partner.id && c.date === date) ?? null;

  let herContext: HerContext | null = null;
  if (me.role === "him") {
    const { periods, model } = await getCycle();
    const info = dayInfo(model, periods, date);
    const phase = info.phase ? PHASES[info.phase] : null;
    herContext = {
      phase: phase && { label: phase.label, color: phase.color, soft: phase.soft, tip: phase.forHim },
      cycleDay: info.cycleDay,
      needs: theirs?.data.needs ?? [],
    };
  }

  const dayLabel = relativeDay(date, today);
  return (
    <>
      <PageHeader eyebrow={dayLabel} title="Check in" />
      <DateStrip today={today} selected={date} done={checkins.filter((c) => c.userId === me.id).map((c) => c.date)} />
      <CheckinFlow key={date} date={date} dayLabel={dayLabel} now={date === today ? moodTimeAt(Number(timeIn(me.prefs.timezone).slice(0, 2))) : null} role={me.role} partner={partner.name}
        shareDetails={me.prefs.shareDetails} shareNotes={me.prefs.shareNotes} existing={mine} herContext={herContext}
        recap={<DailyRecap mine={{ user: publicUser(me), checkin: mine }} theirs={{ user: publicUser(partner), checkin: theirs }} />} />
    </>
  );
}
