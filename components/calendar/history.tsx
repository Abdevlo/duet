"use client";
import { motion } from "motion/react";
import { IconPencil, IconPlus, IconTrash } from "@tabler/icons-react";
import { useState } from "react";
import { Button } from "@/components/ui/controls";
import type { CycleModel, Period } from "@/lib/cycle";
import { formatDate } from "@/lib/dates";
import { DeleteConfirm } from "./delete-confirm";
import type { PeriodEditor } from "./types";

const PAGE = 6;

type Props = { periods: Period[]; model: CycleModel; canEdit: boolean; onEdit: (editor: PeriodEditor) => void; onAdd: () => void };

export function History({ periods, model, canEdit, onEdit, onAdd }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [confirming, setConfirming] = useState<number | null>(null);
  const records = new Map(model.history.map((r) => [r.start, r]));
  const rows = [...periods].reverse();
  const scale = Math.max(35, ...model.history.map((r) => (r.outlier ? 0 : (r.length ?? 0))), model.cycleDay ?? 0);
  const width = (days: number) => `${Math.min(100, (days / scale) * 100)}%`;

  return (
    <section aria-labelledby="history-title" className="panel">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 id="history-title" className="text-base">History</h2>
          {model.shortest !== null && <p className="text-sm text-muted">Recent cycles: {model.shortest === model.longest ? model.shortest : `${model.shortest}–${model.longest}`} days</p>}
        </div>
        {canEdit && <Button size="sm" variant="soft" onClick={onAdd}><IconPlus size={16} aria-hidden /> Add past</Button>}
      </div>

      <ul className="space-y-3">
        {(expanded ? rows : rows.slice(0, PAGE)).map((p, i) => {
          const record = records.get(p.start_date);
          const current = p.start_date === model.lastStart;
          const cycle = record?.length ?? (current ? model.cycleDay : null);
          const bleed = record?.periodLength ?? null;
          const date = formatDate(p.start_date, { day: "numeric", month: "short", year: "numeric" });
          return (
            <li key={p.id} className="rounded-3xl bg-white p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{date}</p>
                  <p className="text-sm text-muted">
                    {current ? `Day ${model.cycleDay} of current cycle` : cycle ? `${cycle}-day cycle` : "Cycle length unknown"}
                    {" · "}
                    {bleed ? `${bleed}-day period` : "no end logged"}
                  </p>
                </div>
                {canEdit && (
                  <div className="flex shrink-0">
                    <button type="button" aria-label={`Edit period of ${date}`} onClick={() => onEdit({ id: p.id, start: p.start_date })} className="neu grid size-9 place-items-center rounded-full text-muted transition hover:bg-cream hover:text-ink">
                      <IconPencil size={15} />
                    </button>
                    <button type="button" aria-label={`Delete period of ${date}`} aria-expanded={confirming === p.id} onClick={() => setConfirming(confirming === p.id ? null : p.id)} className="neu grid size-9 place-items-center rounded-full text-muted transition hover:bg-coral/10 hover:text-coral">
                      <IconTrash size={15} />
                    </button>
                  </div>
                )}
              </div>
              <div aria-hidden className="relative mt-3 h-3 rounded-full bg-ink/5">
                {cycle && (
                  <motion.span className={`absolute inset-y-0 left-0 rounded-full ${current ? "border-2 border-dashed border-berry/50" : "bg-lilac"}`}
                    initial={{ width: 0 }} animate={{ width: width(cycle) }} transition={{ delay: Math.min(i, PAGE) * 0.05, type: "spring", damping: 26 }} />
                )}
                <motion.span className={`absolute inset-y-0 left-0 rounded-full bg-coral ${bleed ? "" : "opacity-40"}`}
                  initial={{ width: 0 }} animate={{ width: width(bleed ?? Math.min(model.avgPeriod, cycle ?? model.avgPeriod)) }} transition={{ delay: Math.min(i, PAGE) * 0.05 }} />
              </div>
              {record?.outlier && <p className="mt-2 text-xs text-muted">Unusual length, left out of predictions.</p>}
              {p.note && <p className="mt-2 text-sm break-words">{p.note}</p>}
              {confirming === p.id && <DeleteConfirm id={p.id} onDone={() => setConfirming(null)} />}
            </li>
          );
        })}
      </ul>
      {rows.length > PAGE && (
        <Button variant="ghost" size="sm" className="mt-3 w-full" aria-expanded={expanded} onClick={() => setExpanded((e) => !e)}>
          {expanded ? "Show less" : `Show all ${rows.length}`}
        </Button>
      )}
    </section>
  );
}
