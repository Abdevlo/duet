import { DailyActivity } from "@/components/dashboard/activity";
import { Clock } from "@/components/dashboard/clock";
import { currentCycle } from "@/components/dashboard/cycle-days";
import { CycleRing } from "@/components/dashboard/cycle-ring";
import { Encourage } from "@/components/dashboard/encourage";
import { Fertility } from "@/components/dashboard/fertility";
import { MoodDuo } from "@/components/dashboard/mood-duo";
import { NotePreview } from "@/components/dashboard/note-preview";
import { PhaseTimeline } from "@/components/dashboard/phase-timeline";
import { Recap } from "@/components/dashboard/recap";
import { UpcomingReminders } from "@/components/dashboard/reminders";
import { Support } from "@/components/dashboard/support";
import { Avatar, PageHeader } from "@/components/ui/display";
import { batteryLevel } from "@/lib/battery";
import { careMessage } from "@/lib/care-message";
import { getCheckins, getContext, getCycle, getDoneReminderIds, getReminders, getUnreadCount } from "@/lib/data";
import { addDays, formatDate, relativeDay } from "@/lib/dates";
import { all, one } from "@/lib/db";
import { upcoming } from "@/lib/reminders";
import type { Message } from "@/lib/types";
import { publicUser } from "@/lib/users";

export default async function Dashboard() {
  const { me, partner, her, him, today } = await getContext();
  const [{ periods, model }, checkins, reminders, doneIds, unread, note, answered, challenged, support] = await Promise.all([
    getCycle(),
    getCheckins(addDays(today, -6), today),
    getReminders(),
    getDoneReminderIds(today),
    getUnreadCount(),
    one<Message>("SELECT * FROM messages WHERE to_user = ? AND read_at IS NULL ORDER BY created_at DESC, id DESC LIMIT 1", [me.id]),
    // Status only: never select answers or challenge notes here.
    all<{ user_id: number }>("SELECT user_id FROM question_answers WHERE date = ?", [today]),
    all<{ user_id: number }>("SELECT user_id FROM challenge_completions WHERE date = ?", [today]),
    all<{ user_id: number; action_id: string }>("SELECT user_id, action_id FROM support_actions WHERE date = ?", [today]),
  ]);

  const people = [publicUser(her), publicUser(him)];
  const todays = checkins.filter((c) => c.date === today);
  // Her check-in as this viewer may see it. Energy is dropped for him too when she keeps details private.
  const hers = todays.find((c) => c.userId === her.id);
  const visible = hers && me.id !== her.id && !her.prefs.shareDetails ? { ...hers, energy: null } : hers;
  const pet = him.prefs.petName || her.name;
  const care = careMessage(visible, today, pet);
  const plainPeriods = periods.map((p) => ({ ...p, note: "" }));
  const cycle = currentCycle(model, periods);
  const picks = (userId: number) => support.filter((s) => s.user_id === userId).map((s) => s.action_id);
  const reminderItems = upcoming(reminders, me.id, today, model, 14).slice(0, 4).map(({ reminder, date }) => ({
    id: reminder.id, title: reminder.title, time: reminder.time, when: relativeDay(date, today),
    due: date === today, done: date === today && doneIds.has(reminder.id),
  }));

  return (
    <div className="animate-rise space-y-4 lg:space-y-5">
      <PageHeader
        eyebrow={formatDate(today, { weekday: "long", day: "numeric", month: "long" })}
        title={`Hi, ${me.name}`}
        action={
          <div className="flex shrink-0 flex-col items-end gap-2">
            <Clock />
            <div className="flex -space-x-3"><Avatar user={publicUser(me)} /><Avatar user={publicUser(partner)} /></div>
          </div>
        }
      />
      {note && <NotePreview note={note} unread={unread} partnerName={partner.name} />}
      <CycleRing model={model} periods={plainPeriods} role={me.role} herName={her.name}
        personal={me.role === "her" ? care?.her ?? null : care?.him ?? null} askPet={me.role === "her" && !care ? pet : null} battery={batteryLevel(visible)} />
      {cycle && <PhaseTimeline segments={cycle.segments} length={cycle.days.length} todayDay={Math.min(model.cycleDay!, cycle.days.length)} />}
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
        <div className="min-w-0 space-y-4 lg:space-y-5">
          {me.role === "him" && cycle && model.phase && <Support phase={model.phase} partnerName={partner.name} mine={picks(me.id)} theirs={picks(partner.id)} />}
          <Recap people={people} checkins={todays} meId={me.id} partnerHides={!partner.prefs.shareDetails} />
          {!note && <NotePreview note={null} unread={0} partnerName={partner.name} />}
        </div>
        <div className="min-w-0 space-y-4 lg:space-y-5">
          <DailyActivity
            meId={me.id}
            people={people.map((user) => ({
              user,
              checkin: todays.some((c) => c.userId === user.id),
              question: answered.some((r) => r.user_id === user.id),
              challenge: challenged.some((r) => r.user_id === user.id),
            }))}
          />
          <Encourage partnerName={partner.name} />
          <MoodDuo people={people} checkins={checkins} today={today} meId={me.id} />
          <UpcomingReminders items={reminderItems} />
          {cycle && <Fertility model={model} />}
        </div>
      </div>
    </div>
  );
}
