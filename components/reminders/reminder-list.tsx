"use client";
import { IconCalendar, IconCalendarWeek, IconDroplet, IconPencil, IconRepeat, IconSparkles, IconSun } from "@tabler/icons-react";
import { useOptimistic } from "react";
import { toggleReminder } from "@/app/(app)/reminders/actions";
import { Switch } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { relativeDay } from "@/lib/dates";
import { audienceLabel, describeSchedule, isCycleRepeat, repeatColor, type ReminderView } from "./shared";

export type ListItem = ReminderView & { next: string | null };

const ICONS = { once: IconCalendar, daily: IconSun, weekly: IconRepeat, monthly: IconCalendarWeek, before_period: IconDroplet, ovulation: IconSparkles };

function Row({ item, today, partnerName, hasCycle, onEdit }: {
  item: ListItem; today: string; partnerName: string; hasCycle: boolean; onEdit: (r: ReminderView) => void;
}) {
  const { run, pending } = useAction();
  const [enabled, setEnabled] = useOptimistic(item.enabled);
  const Icon = ICONS[item.repeat];
  const color = repeatColor(item.repeat);
  const status = !enabled ? "Paused"
    : item.next ? `Next: ${relativeDay(item.next, today)}`
    : isCycleRepeat(item.repeat) && !hasCycle ? "Waiting for cycle data"
    : item.repeat === "once" && item.date && item.date < today ? "Finished" : "Scheduled";
  return (
    <li className="rounded-3xl bg-white p-4">
      <div className={`flex items-start gap-3 transition-opacity ${enabled ? "" : "opacity-50"}`}>
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: `${color}1f`, color }}><Icon size={20} /></span>
        <div className="min-w-0 flex-1">
          <p className="font-medium break-words">{item.title}</p>
          <p className="text-sm text-muted">{describeSchedule(item)}</p>
          <p className="text-sm text-muted">{audienceLabel(item, partnerName)}</p>
          {item.note && <p className="mt-1 text-sm break-words">{item.note}</p>}
        </div>
        {item.mine && (
          <button type="button" onClick={() => onEdit(item)} aria-label={`Edit ${item.title}`} className="neu grid size-9 shrink-0 place-items-center rounded-full bg-cream text-muted transition hover:text-ink active:scale-90">
            <IconPencil size={16} />
          </button>
        )}
      </div>
      {item.mine ? (
        <div className="mt-2 border-t border-line pt-1 text-sm">
          <Switch checked={enabled} disabled={pending} label={status}
            onChange={(v) => run(() => { setEnabled(v); return toggleReminder({ id: item.id, enabled: v }); }, { success: v ? "Reminder on" : "Reminder paused" })} />
        </div>
      ) : (
        <p className="mt-2 border-t border-line pt-3 text-sm font-medium text-muted">{status}</p>
      )}
    </li>
  );
}

export function ReminderList({ items, ...rest }: { items: ListItem[]; today: string; partnerName: string; hasCycle: boolean; onEdit: (r: ReminderView) => void }) {
  return <ul className="space-y-3">{items.map((i) => <Row key={i.id} item={i} {...rest} />)}</ul>;
}
