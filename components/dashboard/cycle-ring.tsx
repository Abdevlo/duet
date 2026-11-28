"use client";
import { Glyph } from "@/components/ui/glyph";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { IconChevronLeft, IconChevronRight, IconRotate } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import { PHASES, type Role } from "@/lib/constants";
import type { CycleModel, Period } from "@/lib/cycle";
import { formatDate, relativeDay } from "@/lib/dates";
import { Battery } from "./battery";
import { currentCycle } from "./cycle-days";

const SIZE = 320;
const C = SIZE / 2;
const R = 132;
const WIDTH = 28;

const point = (turn: number, r = R) => {
  const a = turn * 2 * Math.PI - Math.PI / 2;
  return [C + r * Math.cos(a), C + r * Math.sin(a)] as const;
};
const arc = (from: number, to: number) => {
  const [x1, y1] = point(from);
  const [x2, y2] = point(to);
  return `M${x1} ${y1}A${R} ${R} 0 ${to - from > 0.5 ? 1 : 0} 1 ${x2} ${y2}`;
};
const plural = (n: number) => (n === 1 ? "day" : "days");

function headline(model: CycleModel) {
  if (model.onPeriod) return { big: `Day ${model.cycleDay}`, small: "of period" };
  if (model.daysLate > 0) return { big: String(model.daysLate), small: `${plural(model.daysLate)} late` };
  if (model.daysUntilNext === 0) return { big: "Today", small: "period expected" };
  return { big: String(model.daysUntilNext), small: `${plural(model.daysUntilNext!)} to period` };
}

type Props = {
  model: CycleModel;
  periods: Period[];
  role: Role;
  herName: string;
  /** today's message from her check-in, worded for this viewer */
  personal: string | null;
  /** set when she hasn't checked in yet: what to call her while asking */
  askPet: string | null;
  /** her battery today, 0-100, or null before a check-in */
  battery: number | null;
};

export function CycleRing({ model, periods, role, herName, personal, askPet, battery }: Props) {
  const [picked, setPicked] = useState<number | null>(null); // null follows today across refreshes
  const svg = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const cycle = currentCycle(model, periods);
  const length = cycle?.days.length ?? 0;

  // Only block page scrolling when a touch starts on the ring band itself.
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const onTouch = (e: TouchEvent) => { if (onBand(el, e.touches[0])) e.preventDefault(); };
    el.addEventListener("touchstart", onTouch, { passive: false });
    return () => el.removeEventListener("touchstart", onTouch);
  }, [length]);

  if (!cycle) {
    const stale = model.hasData;
    return (
      <section className="flex flex-col items-center py-5 text-center">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="w-48" aria-hidden>
          <circle cx={C} cy={C} r={R} fill="none" stroke="var(--color-line)" strokeWidth={WIDTH} strokeDasharray="4 16" />
          <Glyph name={stale ? "🗓️" : "🌱"} x={C - 40} y={C - 40} width={80} height={80} className="text-muted" />
        </svg>
        <h2 className="mt-3 text-base">{stale ? "It's been a while" : "No cycle yet"}</h2>
        <p className="mt-1 max-w-sm text-sm text-muted">
          {stale
            ? `The last logged period started ${formatDate(model.lastStart!, { day: "numeric", month: "long" })}. Add newer dates to restart the estimates.`
            : role === "her"
              ? "Log your most recent period to see phases, a countdown and gentle estimates."
              : `Once ${herName} logs a period, you'll see her phases and how to show up for her.`}
        </p>
        <Link href="/calendar" className="neu mt-5 inline-flex h-11 items-center rounded-full bg-accent px-6 font-medium text-white transition active:scale-95">
          {role === "her" ? "Open calendar" : "See calendar"}
        </Link>
      </section>
    );
  }

  const todayDay = Math.min(model.cycleDay!, length);
  const selected = Math.min(picked ?? todayDay, length);
  const info = cycle.days[selected - 1];
  const phase = info.phase ? PHASES[info.phase] : null;
  const isToday = selected === todayDay;
  const turnOf = (day: number) => (day - 0.5) / length;
  const select = (day: number) => {
    const next = ((day - 1 + length) % length) + 1;
    setPicked(next === todayDay ? null : next);
  };
  const fromPointer = (e: React.PointerEvent) => {
    const box = svg.current!.getBoundingClientRect();
    const turn = (Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) + Math.PI / 2) / (2 * Math.PI);
    select(Math.floor(((turn + 1) % 1) * length) + 1);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 7, PageDown: -7 };
    if (e.key in steps) select(selected + steps[e.key]);
    else if (e.key === "Home") select(1);
    else if (e.key === "End") select(length);
    else if (e.key === "Escape") setPicked(null);
    else return;
    e.preventDefault();
  };

  const head = headline(model);
  const [sx, sy] = point(turnOf(selected));
  const [tx, ty] = point(turnOf(todayDay), R + WIDTH / 2 + 8);
  const ovulationIndex = cycle.days.findIndex((d) => d.ovulation);
  const uncertain = model.irregular || model.confidence === "low";

  return (
    <section aria-label="Cycle overview" className="grid items-center gap-5 py-2 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-8">
      <div>
        <div className="relative mx-auto w-full max-w-[23rem]">
          <div aria-hidden className="absolute inset-[18%] rounded-full blur-2xl transition-colors duration-700" style={{ background: phase?.soft }} />
          <svg
            ref={svg} viewBox={`0 0 ${SIZE} ${SIZE}`} className="relative w-full cursor-pointer rounded-full select-none"
            role="slider" tabIndex={0} aria-label="Cycle day. Use arrow keys to explore." aria-valuemin={1} aria-valuemax={length} aria-valuenow={selected}
            aria-valuetext={`${formatDate(info.date, { weekday: "long", day: "numeric", month: "long" })}, cycle day ${selected}${phase ? `, ${phase.label}` : ""}`}
            onKeyDown={onKey}
            onPointerDown={(e) => {
              if (!onBand(svg.current!, e)) return;
              dragging.current = true;
              e.currentTarget.setPointerCapture(e.pointerId);
              fromPointer(e);
            }}
            onPointerMove={(e) => dragging.current && fromPointer(e)}
            onPointerUp={() => (dragging.current = false)}
            onPointerCancel={() => (dragging.current = false)}
          >
            <circle cx={C} cy={C} r={R} fill="none" stroke="var(--color-line)" strokeWidth={WIDTH} />
            {cycle.segments.map((s, i) => {
              const from = (s.from - 1) / length + 0.003;
              const to = Math.min(s.to / length, 0.9999) - 0.003;
              const active = selected >= s.from && selected <= s.to;
              return (
                <motion.path key={s.from} d={arc(from, to)} fill="none" stroke={PHASES[s.phase].color}
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1, strokeWidth: active ? WIDTH + 6 : WIDTH, opacity: active ? 1 : 0.5 }}
                  transition={{ pathLength: { duration: 0.7, delay: i * 0.12 }, default: { duration: 0.25 } }} />
              );
            })}
            {cycle.days.map((d, i) => {
              const [x, y] = point(turnOf(i + 1));
              return <circle key={d.date} cx={x} cy={y} r={1.6} fill="#fff" opacity={0.85} />;
            })}
            {ovulationIndex >= 0 && (() => {
              const [x, y] = point(turnOf(ovulationIndex + 1));
              return <g><circle cx={x} cy={y} r={8} fill="#fff" /><circle cx={x} cy={y} r={4} fill={PHASES.ovulatory.color} /></g>;
            })()}
            <g aria-hidden>
              <circle cx={tx} cy={ty} r={5} fill="var(--color-ink)" />
            </g>
            <motion.circle r={17} fill="var(--color-paper)" stroke={phase?.color ?? "var(--color-muted)"} strokeWidth={6}
              initial={false} animate={{ cx: sx, cy: sy }} transition={{ type: "spring", damping: 30, stiffness: 420 }} />
            <text x={sx} y={sy + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-ink)" pointerEvents="none">{selected}</text>
          </svg>

          <div className="pointer-events-none absolute inset-[20%] grid place-items-center text-center" aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={isToday ? "today" : selected} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.12 }}>
                {isToday ? (
                  <>
                    <div className="flex justify-center"><Battery level={battery} name={herName} /></div>
                    <p className="font-display text-4xl leading-tight sm:text-5xl">{head.big}</p>
                    <p className="text-base font-medium text-muted sm:text-lg">{head.small}</p>
                  </>
                ) : (
                  <>
                    <p className="font-display text-3xl sm:text-4xl">{formatDate(info.date)}</p>
                    <p className="text-base font-medium text-muted">Cycle day {selected}</p>
                  </>
                )}
                {phase && (
                  <p className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-sm font-semibold whitespace-nowrap" style={{ background: phase.soft }}>
                    <span className="size-2 rounded-full" style={{ background: phase.color }} />{phase.label}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-center gap-2">
          <button type="button" aria-label="Previous day" onClick={() => select(selected - 1)} className="neu grid size-10 place-items-center rounded-full bg-cream transition hover:bg-ink/10 active:scale-90"><IconChevronLeft size={18} /></button>
          <button type="button" onClick={() => setPicked(null)} disabled={isToday} className="neu inline-flex h-10 min-w-36 items-center justify-center gap-2 rounded-full bg-cream px-4 text-sm font-medium transition enabled:hover:bg-ink/10 disabled:cursor-default!">
            {isToday ? "Today" : <><IconRotate size={15} />Back to today</>}
          </button>
          <button type="button" aria-label="Next day" onClick={() => select(selected + 1)} className="neu grid size-10 place-items-center rounded-full bg-cream transition hover:bg-ink/10 active:scale-90"><IconChevronRight size={18} /></button>
        </div>
      </div>

      <div className="min-w-0 space-y-3">
        <div>
          <p className="text-sm font-medium text-muted">{isToday ? `${role === "her" ? "You're" : `${herName} is`} on cycle day ${model.cycleDay}` : relativeDay(info.date, model.today)}</p>
          <h2 className="text-lg">{phase ? `${phase.label} ${info.phase === "menstrual" || info.phase === "follicular" || info.phase === "luteal" ? "phase" : ""}` : "Unknown phase"}</h2>
        </div>
        {phase && (
          <div className="rounded-3xl p-4 transition-colors duration-500" style={{ background: phase.soft }}>
            {isToday && personal ? (
              <p className="font-medium break-words">{personal}</p>
            ) : (
              <>
                <p className="font-medium">{phase.blurb}</p>
                <p className="mt-1 text-sm text-ink/75">{role === "her" ? phase.forHer : phase.forHim}</p>
                {isToday && askPet && (
                  <Link href="/checkin" className="mt-2 inline-block text-sm font-semibold text-accent">Tell me how you are, {askPet}</Link>
                )}
              </>
            )}
          </div>
        )}
        <div className="flex flex-wrap gap-2 text-xs font-medium">
          {info.period && <span className="rounded-full bg-coral/12 px-3 py-1.5">{info.period === "logged" ? "Period day" : "Predicted period"}</span>}
          {info.fertile && <span className="rounded-full bg-sun px-3 py-1.5">{info.ovulation ? "Estimated ovulation" : "Estimated fertile day"}</span>}
          {info.predicted && <span className="rounded-full bg-ink/5 px-3 py-1.5">Estimate</span>}
        </div>
        <div className="rounded-3xl border border-line bg-white p-4">
          <p className="text-sm font-medium text-muted">Next period expected</p>
          <p className="mt-0.5 text-lg font-semibold">
            {formatDate(model.nextStart!, { weekday: "short", day: "numeric", month: "long" })}
            {uncertain && <span className="ml-2 text-sm font-medium text-muted">±{model.windowDays} {plural(model.windowDays)}</span>}
          </p>
          <p className="mt-1 text-sm text-muted">
            {model.daysLate > 0
              ? "That date has passed. Cycles often shift with stress, travel or illness."
              : model.irregular
                ? "Recent cycles vary a lot, so treat this as a rough window."
                : model.confidence === "low" ? "Based on limited history. It sharpens as more periods are logged." : `Average cycle ${model.avgCycle} days.`}
          </p>
          {role === "her" && (model.daysLate > 0 || model.openPeriodId !== null) && (
            <Link href="/calendar" className="mt-2 inline-block text-sm font-semibold text-accent">{model.openPeriodId !== null ? "Log when it ends" : "Log your period"}</Link>
          )}
        </div>
        <p className="text-xs text-muted">Drag around the ring to explore days. The dark dot marks today.</p>
      </div>
    </section>
  );
}

/** Is the pointer over the ring (not the centre or the corners)? */
function onBand(el: SVGSVGElement, p: { clientX: number; clientY: number }) {
  const box = el.getBoundingClientRect();
  const d = Math.hypot(p.clientX - box.left - box.width / 2, p.clientY - box.top - box.height / 2) * (SIZE / box.width);
  return d > R - 34 && d < R + 34;
}
