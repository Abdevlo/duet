import { IconAlertTriangle, IconCalendarHeart, IconSeedling, IconSparkles } from "@tabler/icons-react";
import { Ring } from "@/components/ui/display";
import { PHASES } from "@/lib/constants";
import type { CycleModel } from "@/lib/cycle";
import { addDays, formatDate } from "@/lib/dates";

const CONFIDENCE = { low: 1, medium: 2, high: 3 } as const;

export function PredictionCard({ model }: { model: CycleModel }) {
  const { nextStart, daysUntilNext, daysLate, cycleDay, avgCycle, windowDays, irregular } = model;
  if (!nextStart || daysUntilNext === null || cycleDay === null) return null;
  const showWindow = irregular || model.confidence === "low";
  const countdown = daysLate > 0 ? daysLate : daysUntilNext;
  const caption = daysLate > 0 ? `day${daysLate === 1 ? "" : "s"} late` : daysUntilNext === 0 ? "due today" : `day${daysUntilNext === 1 ? "" : "s"} to go`;
  const color = model.phase ? PHASES[model.phase].color : "var(--accent)";
  // Once ovulation has passed, these dates describe the current cycle; say so instead of implying they're ahead.
  const past = (d: string | null) => !!d && d < model.today;

  return (
    <section aria-label="Predictions" className="panel">
      <div className="flex items-center gap-4">
        <Ring value={cycleDay / avgCycle} size={104} stroke={11} color={color} label={`Cycle day ${cycleDay} of about ${avgCycle}`}>
          <span className="block text-3xl leading-8 font-bold tabular-nums">{countdown}</span>
          <span className="block text-[11px] font-semibold text-muted">{caption}</span>
        </Ring>
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted">Next period</p>
          <h2 className="text-base">{formatDate(nextStart)}</h2>
          {showWindow && <p className="text-sm font-medium">Likely {formatDate(addDays(nextStart, -windowDays))} to {formatDate(addDays(nextStart, windowDays))}</p>}
          <p className="text-sm text-muted">Cycle day {cycleDay}</p>
        </div>
      </div>

      <dl className="mt-5 space-y-2">
        <Row icon={<IconSparkles size={17} />} tint="bg-sun" label={past(model.ovulation) ? "Ovulation (passed)" : "Ovulation"} value={model.ovulation ? formatDate(model.ovulation) : "–"} />
        <Row icon={<IconSeedling size={17} />} tint="bg-mint" label={past(model.fertileEnd) ? "Fertile window (passed)" : "Fertile window"} value={model.fertileStart && model.fertileEnd ? `${formatDate(model.fertileStart)} – ${formatDate(model.fertileEnd)}` : "–"} />
        <Row icon={<IconCalendarHeart size={17} />} tint="bg-lilac" label="Average cycle / period" value={`${avgCycle} / ${model.avgPeriod} days`} />
      </dl>

      <div className="mt-4 flex items-center justify-between text-sm">
        <span className="font-medium text-muted">Confidence</span>
        <span className="flex items-center gap-2 font-semibold capitalize">
          <span aria-hidden className="flex gap-1">
            {[1, 2, 3].map((n) => <span key={n} className={`h-2 w-5 rounded-full ${n <= CONFIDENCE[model.confidence] ? "bg-accent" : "bg-ink/10"}`} />)}
          </span>
          {model.confidence}
        </span>
      </div>

      {irregular && (
        <p className="mt-4 flex gap-2 rounded-3xl bg-sun p-3.5 text-sm">
          <IconAlertTriangle size={17} aria-hidden className="mt-0.5 shrink-0" />
          Recent cycles vary by {model.variability} days, so treat dates as a wider window.
        </p>
      )}
      <p className="mt-4 text-xs text-muted">These are estimates from logged history. They are not contraception or medical advice.</p>
    </section>
  );
}

function Row({ icon, tint, label, value }: { icon: React.ReactNode; tint: string; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden className={`grid size-9 shrink-0 place-items-center rounded-2xl ${tint}`}>{icon}</span>
      <dt className="min-w-0 flex-1 text-sm text-muted">{label}</dt>
      <dd className="text-right text-sm font-semibold">{value}</dd>
    </div>
  );
}
