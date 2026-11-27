"use client";
import { Glyph } from "@/components/ui/glyph";
import { AnimatePresence, motion, useDragControls } from "motion/react";
import { IconArrowLeft, IconCheck, IconMoonStars, IconPencil, IconSunHigh } from "@tabler/icons-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveCheckin } from "@/app/(app)/checkin/actions";
import { Button, ChipSelect, MoodPicker, Scale, Slider } from "@/components/ui/controls";
import { useAction, useToast } from "@/components/ui/providers";
import { CRAVINGS, FLOW, MOOD_TIMES, SUPPORT_NEEDS, SUPPORT_OFFERS, SYMPTOMS, type Role } from "@/lib/constants";
import type { Checkin, CheckinData } from "@/lib/types";
import { MoodFace } from "@/components/ui/mood-face";
import { PrivateBadge } from "./fields";
import { Sky } from "./sky";

type Values = CheckinData & { energy?: number; note?: string; privateNote?: string };
export type HerContext = {
  phase: { label: string; color: string; soft: string; tip: string } | null;
  cycleDay: number | null;
  needs: string[];
};

type Props = {
  date: string;
  dayLabel: string;
  /** Index into MOOD_TIMES of the current time of day, or null when logging a past day. */
  now: number | null;
  role: Role;
  partner: string;
  shareDetails: boolean;
  shareNotes: boolean;
  existing: Checkin | null;
  herContext: HerContext | null;
  recap: React.ReactNode;
};

const ENERGY = ["Drained", "Low", "Steady", "Lively", "Buzzing"];
const WELLBEING = ["Struggling", "Meh", "Alright", "Good", "Wonderful"];
const STRESS = ["Calm", "Mild", "Noticeable", "High", "Overloaded"];
const RELATIONSHIP = ["Distant", "A bit off", "Okay", "Close", "So in love"];
const SLEEP = ["Terrible", "Poor", "Fair", "Good", "Deep"];

/** Pause before moving on: short after one clear choice, longer while several things can still be picked. */
const AFTER_CHOICE = 550;
const AFTER_PICKS = 2500;

function initialValues(c: Checkin | null): Values {
  if (!c) return {};
  return { ...c.data, energy: c.energy ?? undefined, note: c.note, privateNote: c.privateNote };
}

type Question = { id: string; ask: string; shared: boolean; body: React.ReactNode };

export function CheckinFlow({ date, dayLabel, now, role, partner, shareDetails, shareNotes, existing, herContext, recap }: Props) {
  const [values, setValues] = useState<Values>(() => initialValues(existing));
  const latest = useRef(values);
  const dirty = useRef(new Set<keyof Values>());
  // Remembered from first render: saving as you go must not make the banner pop in halfway through.
  const [loggedAtStart] = useState(() => existing?.data.moods ?? {});
  const [[step, direction], setStep] = useState<[number, number]>([0, 1]);
  // Today opens on the current time of day; a past day on the first one still empty.
  const [time, setTime] = useState(() => now ?? Math.max(0, MOOD_TIMES.findIndex((t) => existing?.data.moods?.[t.id] === undefined)));
  const part = MOOD_TIMES[time].id;
  const morning = part === "morning";
  const wasLogged = loggedAtStart[part] !== undefined;
  // Themes the whole screen (see globals.css) while the check-in is open.
  useEffect(() => {
    document.documentElement.dataset.part = part;
    return () => { delete document.documentElement.dataset.part; };
  }, [part]);
  const [view, setView] = useState<"form" | "saved" | "recap">("form");
  const [countdown, setCountdown] = useState(0); // restarts the "moving on" bar
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const next = useRef(() => {});
  const { run } = useAction();
  const toast = useToast();
  const drag = useDragControls();
  const dragged = useRef(false);

  const stop = () => {
    clearTimeout(timer.current);
    setCountdown(0);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  const advanceIn = (ms: number) => {
    clearTimeout(timer.current);
    if (ms === AFTER_PICKS) setCountdown((n) => n + 1);
    timer.current = setTimeout(() => next.current(), ms);
  };

  const set = <K extends keyof Values>(key: K, value: Values[K], wait?: number) => {
    dirty.current.add(key);
    latest.current = { ...latest.current, [key]: value };
    setValues(latest.current);
    if (wait) advanceIn(wait);
  };

  /** Saves whatever changed since the last save. Failed fields stay queued for the next one. */
  const save = (onDone?: () => void) => {
    if (!dirty.current.size) return onDone?.();
    const sent = [...dirty.current];
    dirty.current.clear();
    const { energy, note, privateNote, ...data } = Object.fromEntries(sent.map((k) => [k, latest.current[k]])) as Values;
    run(() => saveCheckin({ date, energy, note, privateNote, data }), {
      onSuccess: onDone,
      onError: () => sent.forEach((k) => dirty.current.add(k)),
    });
  };

  const choices = (key: "energy" | "wellbeing" | "sleepQuality" | "stress" | "relationship", label: string, labels: string[]) => (
    <div className="w-full"><Scale label={label} labels={labels} value={values[key] ?? null} onChange={(v) => set(key, v, AFTER_CHOICE)} /></div>
  );

  const picks = (key: "symptoms" | "cravings" | "needs" | "offers", label: string, options: readonly { id: string; label: string; emoji: string }[], none: string) => (
    <div className="flex flex-col items-center gap-4 [&_[role=group]]:justify-center">
      <ChipSelect label={label} options={options} selected={values[key] ?? []} onChange={(v) => set(key, v, AFTER_PICKS)} />
      <Button variant="ghost" size="sm" onClick={() => set(key, [], AFTER_CHOICE)}>{none}</Button>
    </div>
  );

  const slider = (key: "pain" | "sleepHours", fallback: number, props: { label: string; max: number; step: number; unit: (v: number) => string }) => (
    <div className="w-full"
      onPointerDown={stop}
      onPointerUp={() => set(key, latest.current[key] ?? fallback, AFTER_CHOICE * 2)}
      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); set(key, latest.current[key] ?? fallback, AFTER_CHOICE); } }}>
      <Slider label={props.label} min={0} max={props.max} step={props.step} value={values[key] ?? fallback} onChange={(v) => set(key, v)}
        format={(v) => (values[key] === undefined ? "Not set" : props.unit(v))} />
    </div>
  );

  /** Enter moves on (empty is fine); Shift+Enter adds a line. */
  const writing = (key: "note" | "privateNote" | "supportText", label: string, placeholder: string, max: number) => (
    <div className="w-full text-center">
      <textarea rows={2} maxLength={max} aria-label={label} placeholder={placeholder} enterKeyHint="done"
        className="field-sizing-content w-full resize-none border-0 border-b-2 border-ink/25 bg-transparent py-2 text-center text-lg outline-none transition-colors focus:border-accent"
        value={values[key] ?? ""} onChange={(e) => set(key, e.target.value)}
        onKeyDown={(e) => {
          if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
          e.preventDefault();
          next.current();
        }} />
      <p className="mt-2 text-sm text-muted">Press enter when you&apos;re done</p>
    </div>
  );

  const today = now !== null;

  const mood: Question = {
    id: "mood", shared: true,
    ask: morning
      ? today ? "How are you waking up?" : "How did you wake up?"
      : today ? "How are you feeling tonight?" : "How did you feel that night?",
    body: (
      <MoodPicker large who={role} label={`${MOOD_TIMES[time].label} mood`} value={values.moods?.[part] ?? null}
        onChange={(v) => set("moods", { ...latest.current.moods, [part]: v }, AFTER_CHOICE)} />
    ),
  };
  const energy: Question = { id: "energy", ask: today ? "How much energy do you have?" : "How much energy did you have?", shared: true, body: choices("energy", "Energy", ENERGY) };

  const herMorning: Question[] = [
    mood,
    { id: "sleepHours", ask: today ? "How long did you sleep last night?" : "How long had you slept?", shared: shareDetails, body: slider("sleepHours", 7, { label: "Sleep", max: 14, step: 0.5, unit: (v) => `${v} h` }) },
    { id: "sleepQuality", ask: "And how well did you sleep?", shared: shareDetails, body: choices("sleepQuality", "Sleep quality", SLEEP) },
    energy,
    {
      id: "pain", ask: today ? "Any pain this morning?" : "Any pain that day?", shared: shareDetails,
      body: (
        <div className="flex flex-col items-center gap-4">
          {slider("pain", 0, { label: "Pain level", max: 10, step: 1, unit: (v) => `${v}/10` })}
          <Button variant="ghost" size="sm" aria-pressed={values.pain === 0} onClick={() => set("pain", 0, AFTER_CHOICE)}>No pain</Button>
        </div>
      ),
    },
    { id: "needs", ask: today ? "What would help you today?" : "What would have helped?", shared: true, body: picks("needs", "Support needs", SUPPORT_NEEDS, "I'm all good") },
  ];

  const herNight: Question[] = [
    mood,
    {
      id: "flow", ask: today ? "How was your flow today?" : "How was your flow that day?", shared: shareDetails,
      body: (
        <div role="radiogroup" aria-label="Flow" className="grid w-full grid-cols-5 gap-1.5">
          {FLOW.map((label, i) => (
            <motion.button key={label} type="button" role="radio" aria-checked={values.flow === i} whileTap={{ scale: 0.9 }} onClick={() => set("flow", i, AFTER_CHOICE)}
              className={`neu flex flex-col items-center gap-2 rounded-2xl border-2 px-0.5 py-4 text-xs font-medium transition-colors ${values.flow === i ? "border-accent bg-cream" : "border-transparent"}`}>
              <span aria-hidden className="flex h-10 items-end">
                <span className="block rotate-45 rounded-full rounded-tl-none" style={{ width: 10 + i * 5, height: 10 + i * 5, background: i ? "var(--color-coral)" : "var(--color-line)" }} />
              </span>
              {label}
            </motion.button>
          ))}
        </div>
      ),
    },
    { id: "symptoms", ask: today ? "Did anything show up today?" : "Did anything show up?", shared: shareDetails, body: picks("symptoms", "Symptoms", SYMPTOMS, "Nothing") },
    { id: "cravings", ask: today ? "Craving anything tonight?" : "Any cravings?", shared: shareDetails, body: picks("cravings", "Cravings", CRAVINGS, "No cravings") },
    { id: "wellbeing", ask: today ? "How was your day overall?" : "How was that day overall?", shared: shareDetails, body: choices("wellbeing", "Wellbeing", WELLBEING) },
  ];

  const hisMorning: Question[] = [
    mood,
    energy,
    {
      id: "offers", ask: today ? `How can you show up for ${partner} today?` : `How could you show up for ${partner}?`, shared: true,
      body: (
        <div className="space-y-6">
          {herContext && (
            <aside className="w-full rounded-3xl p-4 text-center text-ink [--color-ink:#2d1b36] [--color-muted:#7d6b85] [--color-paper:#fff]" style={{ background: herContext.phase?.soft ?? "var(--color-lilac)" }}>
              <p className="font-semibold">
                {herContext.phase ? `${partner}: ${herContext.phase.label}${herContext.cycleDay ? `, day ${herContext.cycleDay}` : ""}` : "No cycle estimate yet"}
              </p>
              {herContext.phase && <p className="mt-1 text-sm">{herContext.phase.tip}</p>}
              <p className="mt-3 text-xs font-semibold text-muted">{herContext.needs.length ? `${partner} would love` : `${partner} hasn't shared any needs for this day`}</p>
              {herContext.needs.length > 0 && (
                <ul className="mt-1.5 flex flex-wrap justify-center gap-1.5">
                  {SUPPORT_NEEDS.filter((n) => herContext.needs.includes(n.id)).map((n) => (
                    <li key={n.id} className="rounded-full bg-white px-3 py-1.5 text-sm font-medium"><span aria-hidden><Glyph name={n.emoji} /></span> {n.label}</li>
                  ))}
                </ul>
              )}
            </aside>
          )}
          {picks("offers", "Support offers", SUPPORT_OFFERS, "Not today")}
        </div>
      ),
    },
    { id: "supportText", ask: "Want to say it in your own words?", shared: true, body: writing("supportText", "How I can support", "I can pick up dinner tonight", 300) },
  ];

  const hisNight: Question[] = [
    mood,
    { id: "stress", ask: today ? "How stressful was today?" : "How stressful was that day?", shared: shareDetails, body: choices("stress", "Stress", STRESS) },
    { id: "relationship", ask: today ? "How were we today?" : "How were we that day?", shared: shareDetails, body: choices("relationship", "Relationship wellbeing", RELATIONSHIP) },
  ];

  const reflections: Question[] = [
    { id: "note", ask: today ? "What do you want to remember from today?" : "Anything worth remembering?", shared: shareNotes, body: writing("note", "Note for the day", "A little moment from today", 1000) },
    { id: "privateNote", ask: "Anything just for you before you sleep?", shared: false, body: writing("privateNote", "Private note", "Never shown on your partner's screens", 1000) },
  ];

  const questions: Question[] = morning
    ? role === "her" ? herMorning : hisMorning
    : [...(role === "her" ? herNight : hisNight), ...reflections];

  const current = questions[step];

  const go = (to: number) => {
    stop();
    if (to >= 0 && to < questions.length && to !== step) setStep([to, to > step ? 1 : -1]);
  };

  // Reassigned every render so a pending timer always acts on the current question.
  next.current = () => {
    stop();
    if (step < questions.length - 1) {
      save();
      go(step + 1);
      return;
    }
    if (!dirty.current.size && !wasLogged && Object.values(latest.current).every((v) => v === undefined)) {
      return toast("Answer at least one question first.", "error");
    }
    save(() => {
      setView("saved");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  const switchTo = (i: number) => {
    if (i === time) return;
    stop();
    save();
    setTime(i);
    setStep([0, 1]);
    setView("form");
  };

  const tabs = (
    <>
    <Sky key={part} part={part} />
    <div role="radiogroup" aria-label="Which check-in" className="mb-4 flex justify-center gap-3">
      {MOOD_TIMES.map((t, i) => {
        const PartIcon = t.id === "morning" ? IconSunHigh : IconMoonStars;
        const logged = values.moods?.[t.id];
        const locked = now !== null && i > now;
        return (
          <button key={t.id} type="button" role="radio" aria-checked={time === i} disabled={locked} onClick={() => switchTo(i)}
            className={`neu flex items-center gap-2 rounded-full border-2 px-4 py-2.5 text-sm font-semibold transition-colors disabled:opacity-40 ${time === i ? "border-accent bg-accent/10" : "border-transparent bg-paper"}`}>
            <PartIcon size={20} aria-hidden />
            {t.label}
            {logged !== undefined && <MoodFace who={role} value={logged} size={24} />}
          </button>
        );
      })}
    </div>
    </>
  );

  if (view !== "form") {
    return (
      <div className="space-y-4">
        {tabs}
        {view === "saved" ? <Celebration dayLabel={dayLabel} morning={morning} /> : <h2 className="text-base">{dayLabel} recap</h2>}
        <div className="animate-rise">{recap}</div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="soft" onClick={() => { setStep([0, 1]); setView("form"); }}><IconPencil size={16} aria-hidden /> Edit check-in</Button>
          <Link href="/timeline" className="neu inline-flex h-11 items-center rounded-full px-5 text-[15px] font-medium text-muted transition hover:text-ink">See timeline</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      {tabs}
      {now === 0 && <p className="-mt-2 mb-4 text-center text-xs text-muted">The night check-in opens at 5 pm.</p>}
      {wasLogged && (
        <button type="button" onClick={() => { stop(); save(); setView("recap"); }} className="neu mb-3 flex w-full items-center justify-between gap-3 rounded-full bg-cream px-5 py-3 text-sm font-medium transition active:scale-[0.98]">
          <span className="flex items-center gap-2"><IconCheck size={16} aria-hidden /> Already logged. You can edit below.</span>
          <span className="shrink-0 underline">Recap</span>
        </button>
      )}

      <ol className="mb-3 flex gap-1" aria-label={`Question ${step + 1} of ${questions.length}`}>
        {questions.map((q, i) => (
          <li key={q.id} className="flex-1">
            <button type="button" onClick={() => { save(); go(i); }} aria-label={`Question ${i + 1}: ${q.ask}`} aria-current={i === step ? "step" : undefined} className="block w-full py-2">
              <span className="block h-1.5 overflow-hidden rounded-full bg-ink/10">
                <motion.span className="block h-full rounded-full bg-accent" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} />
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="min-h-10">
        {step > 0 && <Button variant="ghost" size="sm" className="-ml-4" onClick={() => { save(); go(step - 1); }}><IconArrowLeft size={18} aria-hidden /> Back</Button>}
      </div>

      <div className="-mx-4 overflow-x-clip px-4">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div key={`${part}-${current.id}`} custom={direction}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 80 }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: d * -80 }),
            }}
            initial="enter" animate="center" exit="exit" transition={{ duration: 0.22 }}
            drag="x" dragListener={false} dragControls={drag} dragConstraints={{ left: 0, right: 0 }} dragElastic={0.5}
            onPointerDown={(e) => {
              dragged.current = false;
              // Sliders and text fields keep their own horizontal gestures.
              if (!(e.target as HTMLElement).closest("input, textarea")) drag.start(e);
            }}
            onDragStart={() => { dragged.current = true; stop(); }}
            onClickCapture={(e) => {
              // A swipe that began on an option must not also select it.
              if (dragged.current && e.detail > 0) { e.preventDefault(); e.stopPropagation(); }
              dragged.current = false;
            }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -80 || info.velocity.x < -500) next.current();
              else if (info.offset.x > 80 || info.velocity.x > 500) { save(); go(step - 1); }
            }}
            className="flex min-h-96 touch-pan-y flex-col gap-8 pt-4 pb-4 select-none sm:pt-10">
            <div className="flex flex-col items-center gap-3 text-center">
              <h2 className="text-2xl sm:text-3xl" aria-label={current.ask}>
                {current.ask.split(" ").map((word, i) => (
                  <motion.span key={i} aria-hidden className="mr-[0.28em] inline-block"
                    initial={{ opacity: 0, y: 18, rotate: -6 }} animate={{ opacity: 1, y: 0, rotate: 0 }}
                    transition={{ type: "spring", damping: 12, stiffness: 240, delay: 0.1 + i * 0.07 }}>
                    {word}
                  </motion.span>
                ))}
              </h2>
              {!current.shared && <PrivateBadge />}
            </div>
            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
              {current.body}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      <div aria-hidden className="mx-auto h-1 w-32 overflow-hidden rounded-full">
        {countdown > 0 && (
          <motion.span key={countdown} className="block h-full origin-left bg-accent" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
            transition={{ duration: AFTER_PICKS / 1000, ease: "linear" }} />
        )}
      </div>
    </div>
  );
}

const CONFETTI = ["💖", "✨", "🌷", "💫", "🎉", "💞", "🌟", "🫶"];

function Celebration({ dayLabel, morning }: { dayLabel: string; morning: boolean }) {
  return (
    <div role="status" className="relative flex flex-col items-center py-6 text-center">
      {Array.from({ length: 16 }, (_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        const reach = i % 2 ? 140 : 95;
        return (
          <motion.span key={i} aria-hidden className="pointer-events-none absolute top-12 text-2xl"
            initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
            animate={{ x: Math.cos(angle) * reach, y: Math.sin(angle) * reach * 0.7, scale: 1, opacity: 0, rotate: i * 40 }}
            transition={{ duration: 1.5, ease: "easeOut", delay: (i % 4) * 0.06 }}>
            <Glyph name={CONFETTI[i % CONFETTI.length]} />
          </motion.span>
        );
      })}
      <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", damping: 11, stiffness: 220 }}
        className="grid size-24 place-items-center rounded-full bg-accent text-white">
        <IconCheck size={46} stroke={3} />
      </motion.span>
      <h2 className="mt-4 text-lg">{morning ? "Have a lovely day" : "Sleep well"}</h2>
      <p className="text-sm text-muted">Here is how you both are, {dayLabel === "Today" || dayLabel === "Yesterday" ? dayLabel.toLowerCase() : dayLabel}.</p>
    </div>
  );
}
