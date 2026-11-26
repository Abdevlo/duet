import Link from "next/link";
import { IconFlame } from "@tabler/icons-react";
import { Avatar } from "@/components/ui/display";
import { formatDate } from "@/lib/dates";
import type { PublicUser } from "@/lib/types";
import type { getStreaks } from "@/lib/play/data";

export function StreakHero({ streaks, me, partner }: { streaks: Awaited<ReturnType<typeof getStreaks>>; me: PublicUser; partner: PublicUser }) {
  const today = streaks.week[streaks.week.length - 1];
  return (
    <section aria-label="Streaks" className="animate-rise relative overflow-hidden rounded-4xl bg-plum p-5 text-white sm:p-7">
      <div aria-hidden className="absolute -top-16 -right-10 size-56 rounded-full bg-accent/50 blur-3xl" />
      <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div>
          <p className="text-sm font-medium text-white/70">Couple streak</p>
          <p className="mt-1 flex items-center gap-3">
            <IconFlame aria-hidden size={44} className={`animate-float ${streaks.couple ? "fill-amber-300 text-amber-300" : "text-white/40"}`} />
            <span className="font-display text-5xl">{streaks.couple}</span>
            <span className="text-white/70">{streaks.couple === 1 ? "day" : "days"} together</span>
          </p>
          <p className="mt-1 text-sm text-white/60">Best so far: {streaks.bestCouple}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[{ user: me, n: streaks.mine, label: "You" }, { user: partner, n: streaks.theirs, label: partner.name }].map((s) => (
              <div key={s.user.id} className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pr-4 pl-1.5">
                <Avatar user={s.user} size={32} />
                <span className="text-sm"><span className="font-semibold tabular-nums">{s.n}</span> <span className="text-white/70">· {s.label}</span></span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <ul aria-label="Check-ins in the last 7 days" className="flex justify-between gap-2">
            {streaks.week.map((d) => (
              <li key={d.date} className="flex flex-col items-center gap-1.5"
                aria-label={`${formatDate(d.date, { weekday: "long" })}: you ${d.mine ? "checked in" : "did not"}, ${partner.name} ${d.theirs ? "checked in" : "did not"}`}>
                <span aria-hidden className="flex size-9 overflow-hidden rounded-full bg-white/10">
                  <span className={`flex-1 ${d.mine ? "bg-accent" : ""}`} />
                  <span className={`flex-1 ${d.theirs ? "bg-amber-300" : ""}`} />
                </span>
                <span aria-hidden className="text-xs text-white/60">{formatDate(d.date, { weekday: "narrow" })}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex items-center justify-end gap-3 text-xs text-white/60">
            <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-accent" />You</span>
            <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-amber-300" />{partner.name}</span>
          </p>
          {!today.mine && (
            <Link href="/checkin" className="neu mt-3 flex h-11 items-center justify-center rounded-full bg-cream px-5 font-medium text-plum transition active:scale-95">
              Check in to keep it glowing
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
