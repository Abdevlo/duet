"use client";
import { Glyph } from "@/components/ui/glyph";
import { AnimatePresence, motion } from "motion/react";
import { IconPlus } from "@tabler/icons-react";
import { useState } from "react";
import { Button, Segmented } from "@/components/ui/controls";
import { EmptyState, PageHeader } from "@/components/ui/display";
import { Sheet } from "@/components/ui/sheet";
import type { Role } from "@/lib/constants";
import { AlertsButton } from "./alerts-button";
import { ReminderForm } from "./reminder-form";
import { ReminderList, type ListItem } from "./reminder-list";
import { TEMPLATES, type Draft, type ReminderView } from "./shared";
import { TodayPanel, type DueItem } from "./today-panel";
import { Timeline } from "./timeline";

type Editing = Draft & { id?: number; key: number };

export function RemindersView({ role, partnerName, today, now, dueToday, days, all, hasCycle }: {
  role: Role; partnerName: string; today: string; now: string;
  dueToday: DueItem[]; days: { date: string; items: ReminderView[] }[]; all: ListItem[]; hasCycle: boolean;
}) {
  const [tab, setTab] = useState<"upcoming" | "all">("upcoming");
  const [editing, setEditing] = useState<Editing | null>(null);
  const [open, setOpen] = useState(false);

  const start = (draft: Partial<Draft> & { id?: number }) => {
    setEditing({ title: "", note: "", audience: "me", repeat: "once", date: today, time: "09:00", offsetDays: 2, ...draft, key: Date.now() });
    setOpen(true);
  };
  const edit = (r: ReminderView) => start({
    id: r.id, title: r.title, note: r.note, audience: r.audience, repeat: r.repeat, date: r.date ?? today, time: r.time, offsetDays: r.offsetDays,
  });

  return (
    <>
      <PageHeader eyebrow="Little nudges for two" title="Reminders"
        action={<Button onClick={() => start({})}><IconPlus size={18} />New</Button>} />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="min-w-0 space-y-5">
          <TodayPanel items={dueToday} now={now} />
          <AlertsButton />
          <section aria-labelledby="ideas-title">
            <h2 id="ideas-title" className="mb-2 text-sm">Quick ideas</h2>
            <div className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto p-5 lg:mx-0 lg:grid lg:grid-cols-2 lg:overflow-visible lg:p-0">
              {TEMPLATES[role].map(({ emoji, ...template }) => (
                <motion.button key={template.title} type="button" whileHover={{ y: -3 }} whileTap={{ scale: 0.95 }} onClick={() => start(template)}
                  className="neu flex w-36 shrink-0 flex-col items-start gap-3 rounded-3xl bg-cream p-4 text-left lg:w-auto">
                  <span aria-hidden className="grid size-11 place-items-center rounded-2xl bg-cream text-2xl"><Glyph name={emoji} /></span>
                  <span className="text-sm leading-snug font-medium">{template.title}</span>
                </motion.button>
              ))}
            </div>
          </section>
        </div>

        <section className="panel min-w-0" aria-label="Schedule">
          <Segmented label="View" value={tab} onChange={setTab} options={[{ value: "upcoming", label: "Next 2 weeks" }, { value: "all", label: `All (${all.length})` }]} />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }} className="mt-5">
              {!all.length ? (
                <EmptyState emoji="🔔" title="Nothing planned yet" action={<Button variant="soft" onClick={() => start({})}>Add a reminder</Button>}>
                  Start from a quick idea or write your own.
                </EmptyState>
              ) : tab === "upcoming" ? (
                <Timeline days={days} today={today} partnerName={partnerName} onEdit={edit} />
              ) : (
                <ReminderList items={all} today={today} partnerName={partnerName} hasCycle={hasCycle} onEdit={edit} />
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </div>

      <Sheet open={open} onClose={() => setOpen(false)} title={editing?.id ? "Edit reminder" : "New reminder"}>
        {editing && <ReminderForm key={editing.key} initial={editing} today={today} partnerName={partnerName} hasCycle={hasCycle} onDone={() => setOpen(false)} />}
      </Sheet>
    </>
  );
}
