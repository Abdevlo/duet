import Link from "next/link";
import { addDays, formatDate } from "@/lib/dates";

/** Today and the previous 14 days, newest first. */
export function DateStrip({ today, selected, done }: { today: string; selected: string; done: string[] }) {
  return (
    <nav aria-label="Choose a day" className="no-scrollbar -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-0">
      {Array.from({ length: 15 }, (_, i) => addDays(today, -i)).map((date, i) => {
        const on = date === selected;
        const logged = done.includes(date);
        return (
          <Link key={date} href={i === 0 ? "/checkin" : `/checkin?date=${date}`} scroll={false} aria-current={on ? "date" : undefined}
            aria-label={`${formatDate(date, { weekday: "long", day: "numeric", month: "long" })}${logged ? ", checked in" : ""}`}
            className={`flex w-14 shrink-0 flex-col items-center gap-0.5 rounded-2xl py-2 transition active:scale-95 ${on ? "bg-plum text-white" : "bg-paper"}`}>
            <span className={`text-[11px] font-medium ${on ? "text-white/70" : "text-muted"}`}>{i === 0 ? "Today" : formatDate(date, { weekday: "short" })}</span>
            <span className="text-lg font-semibold tabular-nums">{formatDate(date, { day: "numeric" })}</span>
            <span className={`size-1.5 rounded-full ${logged ? "bg-accent" : "bg-transparent"}`} />
          </Link>
        );
      })}
    </nav>
  );
}
