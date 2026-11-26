import type { Metadata } from "next";
import Link from "next/link";
import { CycleHistory } from "@/components/insights/cycle-history";
import { PeriodTrend } from "@/components/insights/period-trend";
import { SymptomList, type SymptomStat } from "@/components/insights/symptoms";
import { Trend } from "@/components/insights/trends";
import { EmptyState, PageHeader, Ring } from "@/components/ui/display";
import { SYMPTOMS } from "@/lib/constants";
import { dayInfo } from "@/lib/cycle";
import { getCheckins, getContext, getCycle } from "@/lib/data";
import { addDays } from "@/lib/dates";

export const metadata: Metadata = { title: "Insights" };

const COLORS = { her: "#d9476b", him: "#3d7fc4" } as const;
const SYMPTOM_DAYS = 180;

export default async function Insights() {
  const { me, her, him, today } = await getContext();
  const [{ periods, model }, checkins] = await Promise.all([getCycle(), getCheckins(addDays(today, -(SYMPTOM_DAYS - 1)), today)]);

  const complete = model.history.filter((c) => c.length !== null);
  const usable = complete.filter((c) => !c.outlier);
  const average = usable.length ? model.avgCycle : null;
  const bars = complete.map((c) => ({
    start: c.start, length: c.length!, periodLength: c.periodLength,
    unusual: c.outlier || (average !== null && Math.abs(c.length! - average) > 7),
  }));
  const periodLengths = model.history.filter((c) => c.periodLength !== null).map((c) => ({ start: c.start, days: c.periodLength! }));

  const regular = usable.length >= 2;
  const regularity = regular ? Math.max(0.08, 1 - model.variability / 16) : 0;
  const regularityLabel = !regular ? "Not enough data" : model.variability <= 4 ? "Very regular" : model.variability <= 8 ? "Fairly regular" : "Irregular";

  const stats = [
    { label: "Average cycle", value: average ? `${average}d` : "–" },
    { label: "Average period", value: periodLengths.length ? `${model.avgPeriod}d` : "–" },
    { label: "Shortest", value: model.shortest ? `${model.shortest}d` : "–" },
    { label: "Longest", value: model.longest ? `${model.longest}d` : "–" },
    { label: "Periods logged", value: String(model.history.length) },
    { label: "Full cycles", value: String(complete.length) },
  ];

  // check-ins arrive with the partner's privacy settings already applied
  const logs = checkins.map((c) => ({
    userId: c.userId, date: c.date, mood: c.mood, energy: c.energy,
    sleepHours: c.data.sleepHours ?? null, sleepQuality: c.data.sleepQuality ?? null,
  }));
  const people = [her, him].map((u) => ({ id: u.id, name: u.id === me.id ? "You" : u.name, color: COLORS[u.role], hidden: u.id !== me.id && !u.prefs.shareDetails }));

  const herLogs = checkins.filter((c) => c.userId === her.id && c.data.symptoms?.length).map((c) => ({ symptoms: c.data.symptoms!, phase: dayInfo(model, periods, c.date).phase }));
  const symptoms: SymptomStat[] = SYMPTOMS.map((s) => {
    const hits = herLogs.filter((l) => l.symptoms.includes(s.id));
    const phases: SymptomStat["phases"] = {};
    for (const h of hits) if (h.phase) phases[h.phase] = (phases[h.phase] ?? 0) + 1;
    return { ...s, total: hits.length, phases };
  }).filter((s) => s.total > 0).sort((a, b) => b.total - a.total);
  const symptomsPrivate = me.id !== her.id && !her.prefs.shareDetails;

  return (
    <div className="animate-rise space-y-4 lg:space-y-5">
      <PageHeader eyebrow="Patterns over time" title="Insights" />

      <section aria-label="Cycle history summary" className="panel grid items-center gap-6 md:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center">
          <Ring value={regularity} size={168} stroke={16} color="#b04a8b" label={`Cycle regularity: ${regularityLabel}`}>
            <p className="font-display text-xl">{regular ? `±${Math.ceil(model.variability / 2)}d` : "–"}</p>
            <p className="text-xs text-muted">variation</p>
          </Ring>
          <p className="mt-2 font-semibold">{regularityLabel}</p>
          <p className="max-w-56 text-center text-sm text-muted">{regular ? "Based on up to 6 recent cycles." : "Needs at least two full cycles."}</p>
        </div>
        <div>
          <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-3xl bg-white p-4">
                <dt className="text-xs font-medium text-muted">{s.label}</dt>
                <dd className="mt-1 text-2xl font-semibold tabular-nums">{s.value}</dd>
              </div>
            ))}
          </dl>
          {!model.hasData && <p className="mt-3 text-sm text-muted">No periods logged yet. <Link href="/calendar" className="font-semibold text-accent">Open the calendar</Link></p>}
        </div>
      </section>

      <div className="grid items-start gap-4 lg:grid-cols-2 lg:gap-5">
        <CycleHistory cycles={bars} average={average} />
        <PeriodTrend periods={periodLengths.slice(-12)} />
        <Trend title="Mood" metrics={["mood"]} logs={logs} people={people} today={today} />
        <Trend title="Energy & sleep" metrics={["energy", "sleepHours", "sleepQuality"]} logs={logs} people={people} today={today} />
      </div>

      <section aria-labelledby="symptoms-title" className="panel">
        <h2 id="symptoms-title" className="text-sm">{me.id === her.id ? "Your symptoms" : `${her.name}'s symptoms`}</h2>
        <p className="mb-4 text-sm text-muted">Last {SYMPTOM_DAYS} days, coloured by estimated cycle phase.</p>
        {symptomsPrivate ? (
          <EmptyState emoji="🔒" title="Kept private">{her.name} has chosen not to share symptom details.</EmptyState>
        ) : symptoms.length ? (
          <SymptomList stats={symptoms} />
        ) : (
          <EmptyState emoji="🌼" title="No symptoms yet" action={me.id === her.id ? <Link href="/checkin" className="neu inline-flex h-11 items-center rounded-full bg-accent px-6 font-medium text-white">Check in</Link> : undefined}>
            Symptoms from daily check-ins will show up here with the phase they cluster in.
          </EmptyState>
        )}
      </section>
      <p className="text-center text-xs text-muted">Patterns are estimates from what you log, not medical advice or contraception.</p>
    </div>
  );
}
