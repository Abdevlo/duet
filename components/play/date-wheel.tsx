"use client";
import { Glyph } from "@/components/ui/glyph";
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion } from "motion/react";
import { IconCheck, IconTrash } from "@tabler/icons-react";
import { useState } from "react";
import { removeSpin, setDateDone, spinWheel } from "@/app/(app)/play/actions";
import { Button, Segmented } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/display";
import { useAction } from "@/components/ui/providers";
import { formatDate, todayIn } from "@/lib/dates";
import { DATE_CATEGORIES, DATE_IDEAS, ideaEmoji, type DateCategory } from "@/lib/play/content";
import type { Spin } from "@/lib/play/data";
import { wheelRotation } from "@/lib/play/logic";

const COLORS = ["#ffd9c7", "#ece5fa", "#dcf3ec", "#fdf0d5"];

/** Point on the wheel, angle measured clockwise from the top. */
const at = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(100 + r * Math.cos(a)).toFixed(2)} ${(100 + r * Math.sin(a)).toFixed(2)}`;
};

export function DateWheel({ spins, timezone }: { spins: Spin[]; timezone: string }) {
  const [category, setCategory] = useState<DateCategory>("home");
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<number | null>(null);
  /** While set, hides entries newer than this so history doesn't spoil the spin. */
  const [holdAbove, setHoldAbove] = useState<number | null>(null);
  const rotation = useMotionValue(0);
  const reduced = useReducedMotion();
  const { run } = useAction();
  const ideas = DATE_IDEAS[category];
  const size = 360 / ideas.length;
  const history = holdAbove === null ? spins : spins.filter((s) => s.id <= holdAbove);

  const settle = () => { setSpinning(false); setHoldAbove(null); };
  const spin = () => {
    setSpinning(true);
    setWinner(null);
    setHoldAbove(spins[0]?.id ?? 0);
    run(() => spinWheel({ category }), {
      onError: settle,
      onSuccess: ({ index }) => {
        animate(rotation, wheelRotation(rotation.get(), index, ideas.length), { duration: reduced ? 0 : 4.2, ease: [0.12, 0.7, 0.1, 1] })
          .then(() => { setWinner(index); settle(); });
      },
    });
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr] lg:items-start">
      <section className="panel flex flex-col items-center">
        <div className="w-full max-w-sm">
          <Segmented label="Kind of date" value={category} options={[...DATE_CATEGORIES]}
            onChange={(v) => { if (!spinning) { setCategory(v); setWinner(null); } }} />
        </div>
        <div className="relative mt-7 aspect-square w-full max-w-sm">
          <span aria-hidden className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 border-x-[14px] border-t-[26px] border-x-transparent border-t-plum" />
          <motion.svg viewBox="0 0 200 200" style={{ rotate: rotation }} className="size-full rounded-full" aria-hidden>
            {ideas.map((idea, i) => (
              <g key={idea.title}>
                <path d={`M100 100 L${at(i * size, 100)} A100 100 0 0 1 ${at((i + 1) * size, 100)} Z`} fill={COLORS[i % COLORS.length]} stroke="#fff" strokeWidth="1.5" />
                <g transform={`rotate(${i * size + size / 2} 100 100)`}><Glyph name={idea.emoji} x={88} y={20} width={24} height={24} className="text-plum" /></g>
              </g>
            ))}
            <circle cx="100" cy="100" r="34" fill="#fffdfc" />
          </motion.svg>
          <button type="button" onClick={spin} disabled={spinning}
            className="neu font-display absolute top-1/2 left-1/2 grid size-24 -translate-1/2 place-items-center rounded-full bg-accent text-sm text-white  transition active:scale-90 disabled:opacity-80">
            {spinning ? "…" : "Spin"}
          </button>
        </div>
        <div aria-live="polite" className="mt-5 min-h-24 text-center">
          <AnimatePresence mode="wait">
            {winner !== null ? (
              <motion.div key={ideas[winner].title} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <p className="text-4xl" aria-hidden><Glyph name={ideas[winner].emoji} /></p>
                <p className="mt-1 text-xl font-semibold">{ideas[winner].title}</p>
                <p className="text-sm text-muted">Saved to your date nights</p>
              </motion.div>
            ) : (
              <p className="pt-3 text-sm text-muted">{spinning ? "Fate is deciding…" : "On the wheel:"}<br />{!spinning && ideas.map((i) => i.title).join(" · ")}</p>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="panel">
        <h2 className="mb-3 text-sm">Your date nights</h2>
        {history.length ? (
          <ul className="space-y-2">
            <AnimatePresence initial={false}>
              {history.map((s) => <SpinRow key={s.id} spin={s} date={formatDate(todayIn(timezone, new Date(s.createdAt)))} />)}
            </AnimatePresence>
          </ul>
        ) : (
          <EmptyState emoji="🎡" title="No spins yet">Give the wheel a whirl and your ideas will collect here.</EmptyState>
        )}
      </section>
    </div>
  );
}

function SpinRow({ spin, date }: { spin: Spin; date: string }) {
  const { run, pending } = useAction();
  return (
    <motion.li layout initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }}
      className={`flex items-center gap-3 rounded-3xl p-3 ${spin.done ? "bg-mint/60" : "bg-white"}`}>
      <span aria-hidden className="text-2xl">{ideaEmoji(spin.idea)}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{spin.idea}</span>
        <span className="block text-sm text-muted">{date}{spin.done ? " · done" : ""}</span>
      </span>
      {spin.mine && !spin.done && (
        <button type="button" disabled={pending} aria-label={`Remove ${spin.idea}`} onClick={() => run(() => removeSpin({ id: spin.id }), { success: "Removed" })}
          className="neu grid size-9 shrink-0 place-items-center rounded-full text-muted transition hover:bg-coral/10 hover:text-coral">
          <IconTrash size={16} />
        </button>
      )}
      <Button size="sm" variant={spin.done ? "ghost" : "soft"} loading={pending}
        onClick={() => run(() => setDateDone({ id: spin.id, done: !spin.done }), { success: spin.done ? "Marked as to do" : "What a date!" })}>
        {spin.done ? "Undo" : <><IconCheck size={15} />Done</>}
      </Button>
    </motion.li>
  );
}
