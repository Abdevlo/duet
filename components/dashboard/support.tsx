"use client";
import { Glyph } from "@/components/ui/glyph";
import { motion } from "motion/react";
import { IconCheck, IconPlus } from "@tabler/icons-react";
import { toggleSupport } from "@/app/(app)/actions";
import { Ring } from "@/components/ui/display";
import { useAction } from "@/components/ui/providers";
import { PHASES, type Role } from "@/lib/constants";
import type { Phase } from "@/lib/cycle";

export function Support({ phase, role, partnerName, mine, theirs }: { phase: Phase; role: Role; partnerName: string; mine: string[]; theirs: string[] }) {
  const { run, pending } = useAction();
  const p = PHASES[phase];
  const covered = p.support.filter((s) => mine.includes(s.id) || theirs.includes(s.id)).length;
  return (
    <section aria-labelledby="support-title" className="panel">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 id="support-title" className="text-sm">{role === "him" ? "Show up for her" : "Care for today"}</h2>
          <p className="text-sm text-muted">{role === "him" ? `Ideas for her ${p.label.toLowerCase()} days` : `Pick what you'll do, and see what ${partnerName} has planned`}</p>
        </div>
        <Ring value={covered / p.support.length} size={56} stroke={6} color={p.color} label={`${covered} of ${p.support.length} ideas picked`}>
          <span className="text-sm font-semibold">{covered}/{p.support.length}</span>
        </Ring>
      </div>
      <ul className="space-y-2">
        {p.support.map((s) => {
          const on = mine.includes(s.id);
          const partnerOn = theirs.includes(s.id);
          return (
            <li key={s.id}>
              <motion.button type="button" aria-pressed={on} disabled={pending} whileTap={{ scale: 0.97 }}
                onClick={() => run(() => toggleSupport({ actionId: s.id, on: !on }), { success: on ? "Removed from your list" : "Added to your day" })}
                className={`neu flex w-full items-center gap-3 rounded-3xl border-2 p-3 text-left transition disabled:cursor-wait! ${on ? "" : "border-transparent bg-cream"}`}
                style={on ? { borderColor: p.color, background: p.soft } : undefined}>
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl text-xl" style={{ background: p.soft }}><Glyph name={s.emoji} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{s.title}</span>
                  <span className="block text-sm text-muted">{s.detail}</span>
                  {partnerOn && <span className="mt-0.5 block text-xs font-semibold" style={{ color: p.color }}>{partnerName} is on it</span>}
                </span>
                <span className="flex shrink-0 flex-col items-center gap-0.5 text-[11px] font-medium text-muted">
                  <motion.span key={String(on)} initial={{ scale: 0.5, rotate: -45 }} animate={{ scale: 1, rotate: 0 }}
                    className={`grid size-8 place-items-center rounded-full ${on ? "text-white" : "bg-ink/5"}`} style={on ? { background: p.color } : undefined}>
                    {on ? <IconCheck size={16} /> : <IconPlus size={16} />}
                  </motion.span>
                  {on ? "I'm on it" : "I'll do this"}
                </span>
              </motion.button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
