"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { IconBell, IconCheck } from "@tabler/icons-react";
import { toggleReminderDone } from "@/app/(app)/actions";
import { useAction } from "@/components/ui/providers";

export type ReminderItem = { id: number; title: string; when: string; time: string; due: boolean; done: boolean };

export function UpcomingReminders({ items }: { items: ReminderItem[] }) {
  const { run, pending } = useAction();
  return (
    <section aria-labelledby="reminders-title" className="panel">
      <div className="mb-3 flex items-baseline justify-between">
        <h2 id="reminders-title" className="text-sm">Coming up</h2>
        <Link href="/reminders" className="text-sm font-semibold text-accent">Manage</Link>
      </div>
      {!items.length ? (
        <p className="rounded-3xl bg-cream px-4 py-6 text-center text-sm text-muted">Nothing due in the next two weeks. <Link href="/reminders" className="font-semibold text-accent">Add a reminder</Link></p>
      ) : (
        <ul className="space-y-2">
          {items.map((r) => (
            <li key={r.id} className="flex items-center gap-3 rounded-3xl bg-white p-3">
              {r.due ? (
                <motion.button type="button" whileTap={{ scale: 0.8 }} disabled={pending} aria-pressed={r.done} aria-label={`Mark "${r.title}" ${r.done ? "not done" : "done"}`}
                  onClick={() => run(() => toggleReminderDone({ id: r.id, done: !r.done }), { success: r.done ? "Marked not done" : "Done. Nice." })}
                  className={`neu grid size-10 shrink-0 place-items-center rounded-full border-2 transition ${r.done ? "border-emerald-500 bg-emerald-500 text-white" : "border-line text-muted hover:border-accent hover:text-accent"}`}>
                  <IconCheck size={18} />
                </motion.button>
              ) : (
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-cream text-muted"><IconBell size={17} /></span>
              )}
              <span className="min-w-0 flex-1">
                <span className={`block truncate font-medium ${r.done ? "text-muted line-through" : ""}`}>{r.title}</span>
                <span className="block text-sm text-muted">{r.when} · {r.time}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
