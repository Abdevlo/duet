"use client";
import { Glyph } from "@/components/ui/glyph";
import { AnimatePresence, motion, useAnimationControls } from "motion/react";
import { useState } from "react";
import { Button } from "@/components/ui/controls";

export type JarNote = { id: number; body: string; emoji: string; from: string; when: string };

const SLIPS = [
  [34, 104, -18, "var(--color-peach)"], [62, 108, 12, "var(--color-lilac)"], [88, 102, -6, "var(--color-sun)"],
  [46, 86, 24, "var(--color-mint)"], [76, 84, -28, "var(--color-peach)"], [32, 68, -8, "var(--color-sun)"],
  [62, 66, 16, "var(--color-lilac)"], [88, 70, 30, "var(--color-mint)"], [48, 50, -22, "var(--color-peach)"], [78, 48, 8, "var(--color-sun)"],
] as const;

export function AppreciationJar({ notes, onAdd }: { notes: JarNote[]; onAdd: () => void }) {
  const [drawnId, setDrawnId] = useState<number | null>(null);
  const shake = useAnimationControls();
  const drawn = notes.find((n) => n.id === drawnId);

  const draw = () => {
    const pool = notes.length > 1 ? notes.filter((n) => n.id !== drawnId) : notes;
    setDrawnId(pool[Math.floor(Math.random() * pool.length)].id);
    shake.start({ rotate: [0, -9, 8, -5, 3, 0], transition: { duration: 0.6 } });
  };

  return (
    <section aria-labelledby="jar-title" className="panel flex flex-col items-center text-center">
      <h2 id="jar-title" className="text-sm">Appreciation jar</h2>
      <p className="mt-1 text-sm text-muted">{notes.length ? `${notes.length} ${notes.length === 1 ? "thank you" : "thank yous"} saved up` : "Empty for now"}</p>

      <motion.button type="button" animate={shake} onClick={notes.length ? draw : onAdd} whileTap={{ scale: 0.95 }}
        aria-label={notes.length ? "Draw a note from the jar" : "Add the first thank you"} className="my-3 origin-bottom">
        <svg viewBox="0 0 120 136" width="140" height="158" aria-hidden>
          <rect x="30" y="4" width="60" height="16" rx="6" fill="var(--accent)" />
          <path d="M34 20h52v8q22 8 22 28v54q0 22-22 22H34q-22 0-22-22V56q0-20 22-28z" fill="var(--color-paper)" stroke="var(--color-line)" strokeWidth="3" />
          {SLIPS.slice(0, notes.length).map(([x, y, r, fill], i) => (
            <g key={i} transform={`translate(${x} ${y + 8}) rotate(${r})`}>
              <rect x="-13" y="-8" width="26" height="16" rx="3" fill={fill} />
              <circle r="3" fill="var(--accent)" opacity="0.6" />
            </g>
          ))}
          <path d="M22 60v44" stroke="var(--color-lilac)" strokeWidth="5" strokeLinecap="round" fill="none" />
        </svg>
      </motion.button>

      <div aria-live="polite" className="w-full">
        <AnimatePresence mode="wait">
          {drawn && (
            <motion.figure key={drawn.id} initial={{ opacity: 0, y: -30, scale: 0.7, rotate: -8 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: -1.5 }}
              exit={{ opacity: 0, scale: 0.9 }} transition={{ type: "spring", damping: 16 }} className="mb-3 rounded-3xl bg-sun p-4">
              <span aria-hidden className="text-3xl"><Glyph name={drawn.emoji} /></span>
              <blockquote className="mt-1 font-medium break-words whitespace-pre-wrap">{drawn.body}</blockquote>
              <figcaption className="mt-2 text-xs text-muted">{drawn.from}, {drawn.when}</figcaption>
            </motion.figure>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {notes.length > 0 && <Button size="sm" onClick={draw}>{drawn ? "Draw another" : "Draw one"}</Button>}
        <Button size="sm" variant="soft" onClick={onAdd}>Add a thank you</Button>
      </div>
    </section>
  );
}
