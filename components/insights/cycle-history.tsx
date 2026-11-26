"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { Segmented } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/display";
import { formatDate } from "@/lib/dates";

export type CycleBar = { start: string; length: number; periodLength: number | null; unusual: boolean };

const H = 160;

export function CycleHistory({ cycles, average }: { cycles: CycleBar[]; average: number | null }) {
  const [picked, setPicked] = useState<string | null>(null);
  const [span, setSpan] = useState<"6" | "12">("6");
  const shown = cycles.slice(-Number(span));
  const active = shown.find((c) => c.start === picked) ?? shown.at(-1);
  const max = Math.max(...shown.map((c) => c.length), average ?? 0, 1) * 1.12;

  return (
    <section aria-labelledby="cycles-title" className="panel min-w-0">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 id="cycles-title" className="text-sm">Cycle length</h2>
        {cycles.length > 6 && <div className="w-36"><Segmented label="Cycles shown" value={span} onChange={setSpan} options={[{ value: "6", label: "Last 6" }, { value: "12", label: "12" }]} /></div>}
      </div>
      {!active ? (
        <EmptyState emoji="🔁" title="No full cycle yet">Cycle lengths appear after two periods are logged.</EmptyState>
      ) : (
        <>
          <div className="relative" style={{ height: H }}>
            <div className="flex h-full items-end justify-around gap-1.5">
              {shown.map((c, i) => (
                <button key={c.start} type="button" onClick={() => setPicked(c.start)} onMouseEnter={() => setPicked(c.start)} aria-pressed={active.start === c.start}
                  aria-label={`Cycle from ${formatDate(c.start)}: ${c.length} days${c.unusual ? ", unusual" : ""}`}
                  className="flex h-full max-w-12 flex-1 items-end">
                  <motion.span className={`block w-full rounded-t-lg ${c.unusual ? "border-2 border-dashed border-berry bg-berry/20" : "bg-berry"}`}
                    initial={{ height: 0 }} animate={{ height: `${(c.length / max) * 100}%`, opacity: active.start === c.start ? 1 : 0.5 }}
                    transition={{ type: "spring", damping: 22, stiffness: 180, delay: i * 0.03 }} />
                </button>
              ))}
            </div>
            {average !== null && (
              <div aria-hidden className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-ink/50" style={{ bottom: `${(average / max) * 100}%` }}>
                <span className="absolute right-0 bottom-0.5 rounded-full bg-paper px-2 text-xs font-semibold">avg {average}d</span>
              </div>
            )}
          </div>
          <div className="mt-1 flex justify-around gap-1.5 text-[11px] text-muted">
            {shown.map((c) => <span key={c.start} className="max-w-12 flex-1 text-center">{formatDate(c.start, { month: "short" })}</span>)}
          </div>
          <AnimatePresence mode="wait">
            <motion.div key={active.start} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}
              aria-live="polite" className="mt-4 rounded-3xl bg-cream p-4">
              <p className="text-sm text-muted">Started {formatDate(active.start, { day: "numeric", month: "long", year: "numeric" })}</p>
              <p className="font-semibold">{active.length} day cycle{active.periodLength ? ` · ${active.periodLength} day period` : ""}</p>
              <p className="text-sm text-muted">
                {active.unusual
                  ? "Unusual compared with the rest. A missed log or a one-off shift can cause this."
                  : average === null || active.length === average ? "Right on the average." : `${Math.abs(active.length - average)} days ${active.length > average ? "longer" : "shorter"} than average.`}
              </p>
            </motion.div>
          </AnimatePresence>
          {shown.some((c) => c.unusual) && <p className="mt-2 text-xs text-muted">Dashed bars mark unusual cycles.</p>}
        </>
      )}
    </section>
  );
}
