"use client";
import { motion } from "motion/react";
import { useState } from "react";
import { EmptyState } from "@/components/ui/display";
import { formatDate, relativeDay } from "@/lib/dates";
import { audienceLabel, repeatColor, type ReminderView } from "./shared";

export function Timeline({ days, today, partnerName, onEdit }: {
  days: { date: string; items: ReminderView[] }[]; today: string; partnerName: string; onEdit: (r: ReminderView) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const busy = days.filter((d) => d.items.length);
  const shown = selected ? days.filter((d) => d.date === selected) : busy;

  return (
    <div>
      <div role="group" aria-label="Filter by day" className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto p-5 sm:-mx-6 sm:px-6">
        {days.map((d) => {
          const on = selected === d.date;
          return (
            <button key={d.date} type="button" aria-pressed={on} onClick={() => setSelected(on ? null : d.date)}
              aria-label={`${formatDate(d.date, { weekday: "long", day: "numeric", month: "long" })}, ${d.items.length} reminders`}
              className={`neu flex w-12 shrink-0 flex-col items-center gap-1 rounded-full py-3 transition active:scale-90 ${on ? "bg-plum text-white" : d.date === today ? "bg-cream" : "bg-cream"}`}>
              <span className="text-xs opacity-70">{formatDate(d.date, { weekday: "narrow" })}</span>
              <span className="font-semibold tabular-nums">{Number(d.date.slice(8))}</span>
              <span className="flex h-1.5 gap-0.5">
                {d.items.slice(0, 3).map((r) => <span key={r.id} className="size-1.5 rounded-full" style={{ background: repeatColor(r.repeat) }} />)}
              </span>
            </button>
          );
        })}
      </div>

      {selected && (
        <button type="button" onClick={() => setSelected(null)} className="mt-3 text-sm font-medium text-accent">Show all days</button>
      )}

      {!shown.some((d) => d.items.length) ? (
        <div className="mt-4"><EmptyState emoji="🌤️" title={selected ? "A free day" : "All clear"}>No reminders land here.</EmptyState></div>
      ) : (
        <ol className="relative mt-5 space-y-5 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-0.5 before:bg-line">
          {shown.map((day, i) => (
            <motion.li key={day.date} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i * 0.04, 0.3) }} className="relative pl-8">
              <span aria-hidden className={`absolute top-1 left-0 size-4 rounded-full border-4 border-paper ${day.date === today ? "bg-accent ring-4 ring-accent/20" : "bg-berry/50"}`} />
              <p className="mb-2 text-sm font-semibold">{relativeDay(day.date, today)}</p>
              <ul className="space-y-2">
                {day.items.map((r) => {
                  const body = (
                    <>
                      <span aria-hidden className="w-1.5 self-stretch rounded-full" style={{ background: repeatColor(r.repeat) }} />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium break-words">{r.title}</span>
                        <span className="block text-sm text-muted">{audienceLabel(r, partnerName)}</span>
                      </span>
                      <span className="text-sm font-semibold tabular-nums">{r.time}</span>
                    </>
                  );
                  const style = "neu flex w-full items-center gap-3 rounded-3xl bg-cream p-3 text-left";
                  return (
                    <li key={r.id}>
                      {r.mine
                        ? <button type="button" onClick={() => onEdit(r)} aria-label={`Edit ${r.title}, ${r.time}`} className={`${style} transition hover:-translate-y-0.5 active:scale-[0.98]`}>{body}</button>
                        : <div className={style}>{body}</div>}
                    </li>
                  );
                })}
              </ul>
            </motion.li>
          ))}
        </ol>
      )}
    </div>
  );
}
