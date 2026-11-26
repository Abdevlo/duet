"use client";
import { useState } from "react";
import { Segmented } from "@/components/ui/controls";
import { EmptyState } from "@/components/ui/display";
import { addDays, formatDate } from "@/lib/dates";
import { LineChart } from "./line-chart";

export type DayLog = { userId: number; date: string; mood: number | null; energy: number | null; sleepHours: number | null; sleepQuality: number | null };
export type TrendPerson = { id: number; name: string; color: string; hidden: boolean };

const METRICS = {
  mood: { label: "Mood", min: 1, max: 5, ticks: [1, 3, 5], format: (v: number) => `${v}/5` },
  energy: { label: "Energy", min: 1, max: 5, ticks: [1, 3, 5], format: (v: number) => `${v}/5` },
  sleepHours: { label: "Sleep hours", min: 0, max: 14, ticks: [0, 4, 8, 12], format: (v: number) => `${v}h` },
  sleepQuality: { label: "Sleep quality", min: 1, max: 5, ticks: [1, 3, 5], format: (v: number) => `${v}/5` },
};
type Metric = keyof typeof METRICS;

export function Trend({ title, metrics, logs, people, today }: { title: string; metrics: Metric[]; logs: DayLog[]; people: TrendPerson[]; today: string }) {
  const [range, setRange] = useState<"14" | "30" | "90">("30");
  const [metric, setMetric] = useState<Metric>(metrics[0]);
  const m = METRICS[metric];
  const days = Array.from({ length: Number(range) }, (_, i) => addDays(today, i - Number(range) + 1));
  const byKey = new Map(logs.map((l) => [`${l.userId}:${l.date}`, l]));
  const series = people.map((p) => ({ name: p.name, color: p.color, values: days.map((d) => byKey.get(`${p.id}:${d}`)?.[metric] ?? null) }));
  const hasData = series.some((s) => s.values.some((v) => v !== null));
  const averages = series.map((s) => {
    const xs = s.values.filter((v): v is number => v !== null);
    return { name: s.name, color: s.color, avg: xs.length ? (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1) : null, count: xs.length };
  });
  const hidden = metric.startsWith("sleep") ? people.filter((p) => p.hidden) : [];

  return (
    <section aria-label={title} className="panel min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm">{title}</h2>
        <div className="w-44"><Segmented label={`${title} range`} value={range} onChange={setRange} options={[{ value: "14", label: "14d" }, { value: "30", label: "30d" }, { value: "90", label: "90d" }]} /></div>
      </div>
      {metrics.length > 1 && <Segmented label={`${title} measure`} value={metric} onChange={setMetric} options={metrics.map((k) => ({ value: k, label: METRICS[k].label }))} />}
      {hasData ? (
        <>
          <LineChart labels={days.map((d) => formatDate(d))} series={series} min={m.min} max={m.max} ticks={m.ticks} format={m.format} label={`${m.label} over ${range} days`} />
          <div className="grid grid-cols-2 gap-2">
            {averages.map((a) => (
              <div key={a.name} className="rounded-2xl bg-cream px-3 py-2">
                <p className="flex items-center gap-1.5 text-xs text-muted"><span className="size-2 rounded-full" style={{ background: a.color }} />{a.name} average</p>
                <p className="font-semibold tabular-nums">{a.avg ?? "–"}{a.avg && metric === "sleepHours" ? "h" : ""} <span className="text-xs font-medium text-muted">{a.count} {a.count === 1 ? "log" : "logs"}</span></p>
              </div>
            ))}
          </div>
        </>
      ) : (
        <EmptyState emoji="📈" title="Nothing to chart">No {m.label.toLowerCase()} logged in the last {range} days.</EmptyState>
      )}
      {hidden.map((p) => <p key={p.id} className="text-xs text-muted">{p.name} keeps sleep details private.</p>)}
    </section>
  );
}
