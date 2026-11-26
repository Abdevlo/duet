"use client";
import { Glyph } from "@/components/ui/glyph";
import { motion } from "motion/react";
import { IconCheck } from "@tabler/icons-react";
import { useOptimistic } from "react";
import { setReminderDone } from "@/app/(app)/reminders/actions";
import { Ring } from "@/components/ui/display";
import { useAction } from "@/components/ui/providers";
import { repeatColor, type ReminderView } from "./shared";

export type DueItem = ReminderView & { done: boolean };

function Row({ item, now }: { item: DueItem; now: string }) {
  const { run, pending } = useAction();
  const [done, setDone] = useOptimistic(item.done);
  const due = !done && item.time <= now;
  return (
    <motion.li layout className={`flex items-center gap-3 rounded-3xl p-3 transition-colors ${due ? "bg-accent/10" : "bg-cream"}`}>
      <motion.button type="button" whileTap={{ scale: 0.8 }} disabled={pending} aria-pressed={done}
        aria-label={done ? `Mark "${item.title}" not done` : `Mark "${item.title}" done`}
        onClick={() => run(() => { setDone(!done); return setReminderDone({ id: item.id, done: !done }); }, { success: done ? undefined : "Nicely done" })}
        className="neu grid size-11 shrink-0 place-items-center rounded-full border-[3px] bg-cream transition-colors"
        style={{ borderColor: repeatColor(item.repeat), background: done ? repeatColor(item.repeat) : undefined }}>
        {done && <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }}><IconCheck size={20} className="text-white" stroke={3} /></motion.span>}
      </motion.button>
      <div className="min-w-0 flex-1">
        <p className={`font-medium break-words ${done ? "text-muted line-through" : ""}`}>{item.title}</p>
        {item.note && <p className="text-sm break-words text-muted">{item.note}</p>}
      </div>
      <div className="text-right">
        <p className="font-semibold tabular-nums">{item.time}</p>
        {due && <p className="text-xs font-medium text-coral">Due now</p>}
      </div>
    </motion.li>
  );
}

export function TodayPanel({ items, now }: { items: DueItem[]; now: string }) {
  const done = items.filter((i) => i.done).length;
  const sorted = [...items].sort((a, b) => Number(a.done) - Number(b.done) || a.time.localeCompare(b.time));
  return (
    <section className="panel animate-rise" aria-labelledby="today-title">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 id="today-title" className="text-base">Today</h2>
          <p className="text-sm text-muted">
            {!items.length ? "Nothing due. Enjoy the quiet." : done === items.length ? "All done. Lovely work." : `${items.length - done} still to go`}
          </p>
        </div>
        <Ring value={items.length ? done / items.length : 0} size={72} stroke={8} label={`${done} of ${items.length} done`}>
          <span className="text-sm font-semibold tabular-nums">{items.length ? `${done}/${items.length}` : <Glyph name="🌿" />}</span>
        </Ring>
      </div>
      {!!items.length && <ul className="mt-4 space-y-2">{sorted.map((i) => <Row key={i.id} item={i} now={now} />)}</ul>}
    </section>
  );
}
