"use client";
import { Glyph } from "@/components/ui/glyph";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { PHASES } from "@/lib/constants";
import type { Phase } from "@/lib/cycle";

export type SymptomStat = { id: string; label: string; emoji: string; total: number; phases: Partial<Record<Phase, number>> };

const ORDER: Phase[] = ["menstrual", "follicular", "ovulatory", "luteal", "pms"];

/** Frequency bars split by the cycle phase each symptom was logged in. */
export function SymptomList({ stats }: { stats: SymptomStat[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const max = Math.max(...stats.map((s) => s.total));
  return (
    <>
      <ul aria-label="Phase colours" className="mb-4 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
        {ORDER.map((p) => <li key={p} className="flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: PHASES[p].color }} />{PHASES[p].label}</li>)}
      </ul>
      <ul className="space-y-1">
        {stats.map((s, i) => {
          const parts = ORDER.filter((p) => s.phases[p]);
          const top = parts.length ? parts.reduce((a, b) => (s.phases[b]! > s.phases[a]! ? b : a)) : null;
          const unknown = s.total - parts.reduce((sum, p) => sum + s.phases[p]!, 0);
          const expanded = open === s.id;
          return (
            <li key={s.id} className={`rounded-2xl transition ${expanded ? "bg-white" : ""}`}>
              <button type="button" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : s.id)} className="w-full rounded-2xl p-2 text-left">
                <span className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                  <span className="font-medium"><span aria-hidden className="mr-2"><Glyph name={s.emoji} /></span>{s.label}</span>
                  <span className="text-muted tabular-nums">{s.total} {s.total === 1 ? "day" : "days"}</span>
                </span>
                <motion.span className="flex h-3 gap-0.5 overflow-hidden rounded-full" initial={{ width: 0 }} animate={{ width: `${(s.total / max) * 100}%` }} transition={{ delay: i * 0.04, duration: 0.5 }}>
                  {parts.map((p) => <span key={p} style={{ flexGrow: s.phases[p], flexBasis: 0, background: PHASES[p].color }} />)}
                  {unknown > 0 && <span className="bg-ink/15" style={{ flexGrow: unknown, flexBasis: 0 }} />}
                </motion.span>
              </button>
              <AnimatePresence initial={false}>
                {expanded && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="px-2 pb-3 text-sm">
                      <p>{top ? <>Clusters most in the <strong>{PHASES[top].label.toLowerCase()}</strong> days.</> : "Not enough cycle data to place these days."}</p>
                      <p className="text-muted">
                        {[...parts.map((p) => `${PHASES[p].label} ${s.phases[p]}`), ...(unknown > 0 ? [`Unknown ${unknown}`] : [])].join(" · ")}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ul>
    </>
  );
}
