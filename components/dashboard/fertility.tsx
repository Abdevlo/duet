import { IconSparkles } from "@tabler/icons-react";
import { Ring } from "@/components/ui/display";
import type { CycleModel } from "@/lib/cycle";
import { addDays, diffDays, formatDate } from "@/lib/dates";

const CONFIDENCE = { low: 0.33, medium: 0.66, high: 1 } as const;

export function Fertility({ model }: { model: CycleModel }) {
  if (!model.ovulation || !model.fertileStart || !model.fertileEnd) return null;
  // Once this cycle's window has passed, show the next one (unless the period is late and nothing can be projected).
  const passed = model.today > model.fertileEnd;
  const shift = passed ? model.avgCycle : 0;
  const start = addDays(model.fertileStart, shift);
  const end = addDays(model.fertileEnd, shift);
  const ovulation = addDays(model.ovulation, shift);
  const until = diffDays(model.today, start);
  const late = model.daysLate > 0;
  return (
    <section aria-labelledby="fertility-title" className="panel relative overflow-hidden">
      <div aria-hidden className="absolute -top-10 -right-10 size-36 rounded-full bg-sun" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <h2 id="fertility-title" className="flex items-center gap-2 text-sm"><IconSparkles size={16} className="text-amber-500" />Fertile window</h2>
          {late ? (
            <p className="mt-2 text-sm text-muted">A new estimate appears once the next period is logged.</p>
          ) : (
            <>
              <p className="mt-2 text-xl font-semibold">{formatDate(start)} – {formatDate(end)}</p>
              <p className="text-sm text-muted">
                {until > 0 ? `${passed ? "Next one starts" : "Starts"} in ${until} ${until === 1 ? "day" : "days"}` : "Estimated to be now"}
                {` · ovulation around ${formatDate(ovulation)}`}
              </p>
            </>
          )}
        </div>
        <Ring value={CONFIDENCE[model.confidence]} size={68} stroke={7} color="#e69b28" label={`Estimate confidence: ${model.confidence}`}>
          <span className="block text-xs font-semibold capitalize">{model.confidence}</span>
        </Ring>
      </div>
      <p className="relative mt-4 rounded-2xl bg-cream px-4 py-3 text-xs text-muted">
        These are calendar-based estimates, not medical advice or contraception. Don&apos;t rely on them to prevent or plan pregnancy.
      </p>
    </section>
  );
}
