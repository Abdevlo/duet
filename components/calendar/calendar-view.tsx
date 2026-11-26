"use client";
import { IconPlus } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/controls";
import { EmptyState, PageHeader } from "@/components/ui/display";
import { Sheet } from "@/components/ui/sheet";
import { PHASES } from "@/lib/constants";
import type { CycleModel, Period } from "@/lib/cycle";
import { formatDate, type ISODate } from "@/lib/dates";
import type { PublicUser } from "@/lib/types";
import { DaySheet } from "./day-sheet";
import { History } from "./history";
import { MonthGrid } from "./month-grid";
import { PeriodForm } from "./period-form";
import { PredictionCard } from "./prediction-card";
import type { DayLog, PeriodEditor } from "./types";

type Props = {
  today: ISODate;
  periods: Period[];
  model: CycleModel;
  logs: DayLog[];
  her: PublicUser;
  him: PublicUser;
  isHer: boolean;
  detailsShared: boolean;
  weekStartsMonday: boolean;
};

export function CalendarView({ today, periods, model, logs, her, him, isHer, detailsShared, weekStartsMonday }: Props) {
  const [selected, setSelected] = useState<ISODate | null>(null);
  const [editor, setEditor] = useState<PeriodEditor | null>(null);

  const { herDays, himDays, herLogs } = useMemo(() => {
    const mine = logs.filter((l) => l.userId === her.id);
    return {
      herDays: new Set(mine.map((l) => l.date)),
      himDays: new Set(logs.filter((l) => l.userId === him.id).map((l) => l.date)),
      herLogs: new Map(mine.map((l) => [l.date, l])),
    };
  }, [logs, her.id, him.id]);

  const edit = (next: PeriodEditor) => { setSelected(null); setEditor(next); };
  const add = () => edit({ id: null, start: "" });

  return (
    <div className="animate-rise">
      <PageHeader
        eyebrow={model.phase ? `${PHASES[model.phase].label} · day ${model.cycleDay}` : isHer ? "Your cycle" : `${her.name}'s cycle`}
        title="Calendar"
        action={isHer && model.hasData ? <Button size="sm" onClick={add}><IconPlus size={16} aria-hidden /> Add period</Button> : undefined}
      />

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0 space-y-5">
          {!model.hasData && (
            <EmptyState emoji="🌷" title={isHer ? "Start your cycle story" : "Nothing logged yet"}
              action={isHer ? <Button onClick={add}><IconPlus size={17} aria-hidden /> Add your first period</Button> : undefined}>
              {isHer
                ? "Add your last period, and any earlier ones you remember, to unlock predictions."
                : `Once ${her.name} logs a period, you'll see her phases and gentle ways to support her here.`}
            </EmptyState>
          )}
          <MonthGrid today={today} periods={periods} model={model} weekStartsMonday={weekStartsMonday}
            herDays={herDays} himDays={himDays} herName={her.name} himName={him.name} onSelect={setSelected} />
          <p className="px-2 text-center text-sm text-muted">
            {isHer ? "Tap any day to log your period, flow and symptoms." : `Tap any day to see how ${her.name} might be doing and how to help.`}
          </p>
        </div>

        {model.hasData && (
          <div className="min-w-0 space-y-5">
            <PredictionCard model={model} />
            <History periods={periods} model={model} canEdit={isHer} onEdit={edit} onAdd={add} />
          </div>
        )}
      </div>

      <Sheet open={selected !== null} onClose={() => setSelected(null)}
        title={selected ? formatDate(selected, { weekday: "short", day: "numeric", month: "short" }) : ""}>
        {selected && (
          <DaySheet key={selected} date={selected} today={today} periods={periods} model={model} log={herLogs.get(selected) ?? null}
            isHer={isHer} herName={her.name} detailsShared={detailsShared} onEdit={edit} />
        )}
      </Sheet>

      {isHer && (
        <Sheet open={editor !== null} onClose={() => setEditor(null)} title={editor?.id ? "Edit period" : "Add period"}>
          {editor && <PeriodForm key={editor.id ?? "new"} editor={editor} periods={periods} today={today} onDone={() => setEditor(null)} />}
        </Sheet>
      )}
    </div>
  );
}
