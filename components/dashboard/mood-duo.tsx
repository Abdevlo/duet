import Link from "next/link";
import { MoodFace, MoodTimes } from "@/components/ui/mood-face";
import { MOODS } from "@/lib/constants";
import { addDays, formatDate } from "@/lib/dates";
import type { Checkin, PublicUser } from "@/lib/types";

/** Today's mood for both, with the past week underneath. */
export function MoodDuo({ people, checkins, today, meId }: { people: PublicUser[]; checkins: Checkin[]; today: string; meId: number }) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const find = (userId: number, date: string) => checkins.find((c) => c.userId === userId && c.date === date);
  return (
    <section aria-labelledby="mood-title" className="panel">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 id="mood-title" className="text-sm">Moods</h2>
        <Link href="/insights" className="text-sm font-semibold text-accent">Trends</Link>
      </div>
      <div className="space-y-4">
        {people.map((user) => {
          const mood = find(user.id, today)?.mood ?? null;
          const label = MOODS.find((m) => m.value === mood)?.label;
          return (
            <div key={user.id}>
              <div className="flex items-center gap-3">
                <MoodFace who={user.role} value={mood} size={52} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{user.id === meId ? "You" : user.name}</p>
                  <p className="text-sm text-muted">{label ? `Feeling ${label.toLowerCase()} today` : "No mood yet today"}</p>
                </div>
                {user.id === meId && !mood && <Link href="/checkin" className="neu rounded-full bg-cream px-4 py-2 text-sm font-semibold transition active:scale-95">Add</Link>}
              </div>
              <div className="mt-2"><MoodTimes who={user.role} moods={find(user.id, today)?.data.moods} /></div>
              <ol className="mt-2 grid grid-cols-7 gap-1" aria-label={`${user.name}, past 7 days`}>
                {days.map((d) => (
                  <li key={d} className="flex flex-col items-center gap-1">
                    <MoodFace who={user.role} value={find(user.id, d)?.mood} size={28} />
                    <span className="text-[11px] text-muted">{formatDate(d, { weekday: "narrow" })}</span>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </section>
  );
}
