"use client";
import { Glyph } from "@/components/ui/glyph";
import { motion } from "motion/react";
import { IconCheck, IconDroplet, IconDroplets, IconLock, IconNotes, IconPencil, IconSparkles, IconTrash } from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";
import { logDay, savePeriod } from "@/app/(app)/calendar/actions";
import { Button, ChipSelect, Slider } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { FLOW, PHASES, SUPPORT_NEEDS, SYMPTOMS } from "@/lib/constants";
import { dayInfo, validatePeriod, type CycleModel, type Period } from "@/lib/cycle";
import { formatDate, type ISODate } from "@/lib/dates";
import { DeleteConfirm } from "./delete-confirm";
import { periodsAround } from "./helpers";
import type { DayLog, PeriodEditor } from "./types";

type Props = {
  date: ISODate;
  today: ISODate;
  periods: Period[];
  model: CycleModel;
  log: DayLog | null;
  isHer: boolean;
  herName: string;
  detailsShared: boolean;
  onEdit: (editor: PeriodEditor) => void;
};

export function DaySheet({ date, today, periods, model, log, isHer, herName, detailsShared, onEdit }: Props) {
  const info = dayInfo(model, periods, date);
  const phase = info.phase ? PHASES[info.phase] : null;
  const future = date > today;
  const tags = [
    info.period === "logged" && "Period",
    info.period === "predicted" && "Predicted period",
    info.ovulation && "Estimated ovulation",
    info.fertile && !info.ovulation && "Fertile window",
    info.predicted && info.period !== "predicted" && "Estimate",
  ].filter((t): t is string => !!t);

  return (
    <div className="space-y-6 pb-2">
      <div className="relative overflow-hidden rounded-4xl p-5" style={{ background: phase?.soft ?? "var(--color-cream)" }}>
        <span aria-hidden className="absolute -top-10 -right-8 size-32 rounded-full opacity-20" style={{ background: phase?.color ?? "#7d6b85" }} />
        <div className="relative flex items-center gap-4">
          <div className="grid size-16 shrink-0 place-items-center rounded-full bg-white text-center">
            <span>
              <span className="block text-[10px] font-semibold text-muted uppercase">Day</span>
              <span className="block text-xl leading-6 font-bold tabular-nums">{info.cycleDay ?? "–"}</span>
            </span>
          </div>
          <div className="min-w-0">
            <h3 className="text-sm">{phase?.label ?? "No cycle data"}</h3>
            <p className="text-sm text-ink/75">{phase?.blurb ?? "Nothing is estimated for this day."}</p>
          </div>
        </div>
        {tags.length > 0 && (
          <ul className="relative mt-3 flex flex-wrap gap-1.5">
            {tags.map((t) => <li key={t} className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold">{t}</li>)}
          </ul>
        )}
        {phase && <p className="relative mt-3 text-sm">{isHer ? phase.forHer : phase.forHim}</p>}
      </div>

      {isHer ? (
        <>
          <PeriodActions date={date} today={today} periods={periods} model={model} onEdit={onEdit} />
          {future
            ? <p className="text-center text-sm text-muted">You can log flow and symptoms once this day arrives.</p>
            : <DayLogger date={date} log={log} />}
        </>
      ) : (
        <PartnerView log={log} future={future} herName={herName} detailsShared={detailsShared} phase={info.phase} />
      )}

      {!future && (
        <Link href={`/checkin?date=${date}`} className="neu flex items-center justify-center gap-2 rounded-full bg-cream py-3 text-sm font-medium transition hover:border-accent">
          <IconNotes size={16} aria-hidden /> Open your check-in for this day
        </Link>
      )}
    </div>
  );
}

function PeriodActions({ date, today, periods, model, onEdit }: Pick<Props, "date" | "today" | "periods" | "model" | "onEdit">) {
  const { run, pending } = useAction();
  const [confirming, setConfirming] = useState(false);
  if (date > today) return null;

  const { covering, endable } = periodsAround(periods, date, model.avgPeriod);
  const related = covering ?? endable;
  const startProblem = covering ? null : validatePeriod({ start_date: date, end_date: null }, periods, today);
  const canStart = !covering && !startProblem;
  const canEnd = !!endable && !validatePeriod({ id: endable.id, start_date: endable.start_date, end_date: date }, periods, today);

  return (
    <section aria-label="Period" className="space-y-3">
      {(canStart || canEnd) && (
        <div className="flex gap-2">
          {canStart && (
            <Button className="flex-1" loading={pending} onClick={() => run(() => savePeriod({ start_date: date, end_date: null, note: "" }), { success: "Period start logged" })}>
              <IconDroplet size={17} aria-hidden /> Period started
            </Button>
          )}
          {canEnd && (
            <Button variant="soft" className="flex-1" loading={pending}
              onClick={() => run(() => savePeriod({ id: endable.id, start_date: endable.start_date, end_date: date, note: endable.note }), { success: "Period end logged" })}>
              <IconCheck size={17} aria-hidden /> Period ended
            </Button>
          )}
        </div>
      )}
      {related && (
        <div className="rounded-3xl bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                {formatDate(related.start_date)} to {related.end_date ? formatDate(related.end_date) : "no end logged"}
              </p>
              {related.note && <p className="text-sm break-words text-muted">{related.note}</p>}
            </div>
            <div className="flex shrink-0 gap-1">
              <button type="button" aria-label="Edit period" onClick={() => onEdit({ id: related.id, start: related.start_date })} className="neu grid size-10 place-items-center rounded-full bg-cream transition active:scale-90">
                <IconPencil size={16} />
              </button>
              <button type="button" aria-label="Delete period" aria-expanded={confirming} onClick={() => setConfirming((c) => !c)} className="neu grid size-10 place-items-center rounded-full bg-cream text-coral transition hover:bg-coral/20 active:scale-90">
                <IconTrash size={16} />
              </button>
            </div>
          </div>
          {confirming && <DeleteConfirm id={related.id} onDone={() => setConfirming(false)} />}
        </div>
      )}
      {startProblem && !related && <p className="text-center text-sm text-muted">{startProblem}</p>}
    </section>
  );
}

type Edits = { flow?: number | null; pain?: number | null; symptoms?: string[] };

function DayLogger({ date, log }: { date: ISODate; log: DayLog | null }) {
  const { run, pending } = useAction();
  // Only touched fields are held locally, so refreshes never wipe input and untouched data is never overwritten.
  const [edits, setEdits] = useState<Edits>({});
  const saved = { flow: log?.flow ?? null, pain: log?.pain ?? null, symptoms: log?.symptoms ?? [] };
  const value = { ...saved, ...edits };
  const dirty = Object.entries(edits).some(([k, v]) => JSON.stringify(v) !== JSON.stringify(saved[k as keyof Edits]));
  const edit = (patch: Edits) => setEdits((e) => ({ ...e, ...patch }));

  return (
    <section aria-label="Log this day" className="space-y-5">
      <div>
        <p className="label">Flow</p>
        <div role="radiogroup" aria-label="Flow" className="grid grid-cols-5 gap-1.5">
          {FLOW.map((name, i) => {
            const on = value.flow === i;
            return (
              <motion.button key={name} type="button" role="radio" aria-checked={on} whileTap={{ scale: 0.9 }} onClick={() => edit({ flow: on ? null : i })}
                className={`neu flex flex-col items-center gap-1 rounded-2xl border-2 py-2.5 text-[11px] font-semibold transition-colors ${on ? "border-coral bg-cream" : "border-transparent bg-cream"}`}>
                <span aria-hidden className="grid h-6 place-items-center">
                  {i >= 4 ? <IconDroplets size={22} className="fill-coral text-coral" /> : <IconDroplet size={10 + i * 4} className={i === 0 ? "text-muted" : "fill-coral text-coral"} />}
                </span>
                {name}
              </motion.button>
            );
          })}
        </div>
      </div>
      <div className="rounded-3xl bg-white p-4">
        <Slider label="Cramps and pain" value={value.pain ?? 0} onChange={(pain) => edit({ pain })} format={(v) => (value.pain === null ? "Not logged" : `${v}/10`)} />
        <div className="mt-2 flex justify-end">
          <button type="button" onClick={() => edit({ pain: value.pain === null ? 0 : null })} className="text-xs font-semibold text-muted underline underline-offset-2">
            {value.pain === null ? "Log no pain" : "Clear pain"}
          </button>
        </div>
      </div>
      <div>
        <p className="label">Symptoms</p>
        <ChipSelect label="Symptoms" options={SYMPTOMS} selected={value.symptoms} onChange={(symptoms) => edit({ symptoms })} />
      </div>
      <Button className="w-full" disabled={!dirty} loading={pending} onClick={() => run(() => logDay({ date, ...edits }), { success: "Day saved" })}>
        {dirty || !Object.keys(edits).length ? "Save this day" : "Saved"}
      </Button>
    </section>
  );
}

function PartnerView({ log, future, herName, detailsShared, phase }: { log: DayLog | null; future: boolean; herName: string; detailsShared: boolean; phase: keyof typeof PHASES | null }) {
  const needs = SUPPORT_NEEDS.filter((n) => log?.needs.includes(n.id));
  const symptoms = SYMPTOMS.filter((s) => log?.symptoms.includes(s.id));
  const hasDetails = !!log && (log.flow !== null || log.pain !== null || symptoms.length > 0);

  return (
    <>
      {needs.length > 0 && (
        <section>
          <p className="label">{herName} asked for</p>
          <ul className="flex flex-wrap gap-2">
            {needs.map((n) => <li key={n.id} className="rounded-2xl bg-peach px-3.5 py-2.5 text-sm font-semibold"><span aria-hidden><Glyph name={n.emoji} /></span> {n.label}</li>)}
          </ul>
        </section>
      )}

      {!future && (
        <section>
          <p className="label">What {herName} logged</p>
          {!detailsShared ? (
            <p className="flex items-center gap-2 rounded-3xl bg-white p-4 text-sm text-muted"><IconLock size={16} aria-hidden className="shrink-0" /> {herName} keeps day-to-day details private.</p>
          ) : !hasDetails ? (
            <p className="rounded-3xl bg-white p-4 text-sm text-muted">No flow or symptoms logged for this day.</p>
          ) : (
            <div className="space-y-3 rounded-3xl bg-white p-4">
              <dl className="flex gap-8 text-sm">
                {log.flow !== null && <div><dt className="text-muted">Flow</dt><dd className="font-semibold">{FLOW[log.flow]}</dd></div>}
                {log.pain !== null && <div><dt className="text-muted">Pain</dt><dd className="font-semibold">{log.pain}/10</dd></div>}
              </dl>
              {symptoms.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {symptoms.map((s) => <li key={s.id} className="rounded-full bg-cream px-3 py-1.5 text-sm font-medium"><span aria-hidden><Glyph name={s.emoji} /></span> {s.label}</li>)}
                </ul>
              )}
            </div>
          )}
        </section>
      )}

      {phase && (
        <section>
          <p className="label flex items-center gap-1.5"><IconSparkles size={14} aria-hidden /> Ways to show up</p>
          <ul className="grid grid-cols-2 gap-2">
            {PHASES[phase].support.map((s) => (
              <li key={s.id} className="rounded-3xl bg-white p-3.5">
                <span aria-hidden className="text-2xl"><Glyph name={s.emoji} /></span>
                <p className="mt-1 text-sm font-semibold">{s.title}</p>
                <p className="text-xs text-muted">{s.detail}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
