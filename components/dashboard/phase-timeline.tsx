"use client";
import { motion } from "motion/react";
import { useState } from "react";
import { PHASES } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import type { Segment } from "./cycle-days";

export function PhaseTimeline({ segments, length, todayDay }: { segments: Segment[]; length: number; todayDay: number }) {
  const [picked, setPicked] = useState<number | null>(null);
  const current = segments.find((s) => todayDay >= s.from && todayDay <= s.to);
  const shown = segments.find((s) => s.from === picked) ?? current ?? segments[0];
  const left = ((todayDay - 0.5) / length) * 100;
  return (
    <section aria-labelledby="timeline-title" className="py-2">
      <div className="mb-4 flex items-baseline justify-between gap-3">
        <h2 id="timeline-title" className="text-sm">This cycle</h2>
        <p className="text-sm text-muted">Day {todayDay} of {length}</p>
      </div>
      <div className="relative pt-3">
        <motion.span aria-hidden className="absolute top-0 z-10 -ml-1.5 h-10 w-3 rounded-full border-2 border-white bg-ink"
          initial={{ left: "0%" }} animate={{ left: `${left}%` }} transition={{ duration: 1, ease: [0.2, 0.8, 0.2, 1] }} />
        <div className="flex h-4 gap-0.5">
          {segments.map((s, i) => (
            <motion.button key={s.from} type="button" onClick={() => setPicked(s.from)} aria-pressed={shown.from === s.from}
              aria-label={`${PHASES[s.phase].label}, ${formatDate(s.start)} to ${formatDate(s.end)}`}
              className="h-full origin-left rounded-full transition-opacity" style={{ flexGrow: s.to - s.from + 1, flexBasis: 0, background: PHASES[s.phase].color }}
              initial={{ scaleX: 0 }} animate={{ scaleX: 1, opacity: shown.from === s.from ? 1 : 0.45 }} transition={{ delay: i * 0.1 }} />
          ))}
        </div>
      </div>
      <div className="no-scrollbar -mx-4 -mb-3 flex gap-4 overflow-x-auto px-4 py-5 sm:-mx-6 sm:px-6">
        {segments.map((s) => (
          <button key={s.from} type="button" onClick={() => setPicked(s.from)} aria-pressed={shown.from === s.from}
            className={`neu min-w-28 flex-1 rounded-2xl border-2 px-3 py-2 text-left transition ${shown.from === s.from ? "" : "border-transparent bg-cream"}`}
            style={shown.from === s.from ? { borderColor: PHASES[s.phase].color, background: PHASES[s.phase].soft } : undefined}>
            <span className="flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
              <span className="size-2 rounded-full" style={{ background: PHASES[s.phase].color }} />{PHASES[s.phase].label}
            </span>
            <span className="block text-xs whitespace-nowrap text-muted">{s.start === s.end ? formatDate(s.start) : `${formatDate(s.start)} – ${formatDate(s.end)}`}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm text-muted">{PHASES[shown.phase].blurb}</p>
    </section>
  );
}
