"use client";
import { motion } from "motion/react";

const colorFor = (level: number) => (level < 35 ? "var(--color-coral)" : level < 65 ? "#f2b84b" : "#3fae92");

/** A little battery. `level` is 0-100, or null before she has checked in. */
export function Battery({ level, name }: { level: number | null; name: string }) {
  return (
    <div role="img" aria-label={level === null ? `${name} hasn't checked in yet` : `${name}'s battery: ${level}%`} className="mb-1 flex flex-col items-center gap-1">
      <div className="flex items-center gap-0.5">
        <div className={`relative h-8 w-16 overflow-hidden rounded-xl border-[2.5px] p-0.5 sm:h-9 sm:w-20 ${level === null ? "border-dashed border-muted/60" : "border-ink/70"}`}>
          {level === null ? (
            <span className="font-display grid h-full place-items-center text-muted">?</span>
          ) : (
            <motion.span className="block h-full rounded-lg" style={{ background: colorFor(level) }}
              initial={{ width: 0 }} animate={{ width: `${level}%` }} transition={{ type: "spring", damping: 18, stiffness: 90 }} />
          )}
        </div>
        <span className={`h-3 w-1.5 rounded-r-sm ${level === null ? "bg-muted/60" : "bg-ink/70"}`} />
      </div>
      {level !== null && <span className="text-xs font-semibold tabular-nums">{level}%</span>}
    </div>
  );
}
