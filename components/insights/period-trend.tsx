"use client";
import { EmptyState } from "@/components/ui/display";
import { formatDate } from "@/lib/dates";
import { LineChart } from "./line-chart";

export function PeriodTrend({ periods }: { periods: { start: string; days: number }[] }) {
  const max = Math.max(8, ...periods.map((p) => p.days));
  return (
    <section aria-labelledby="period-title" className="panel min-w-0">
      <h2 id="period-title" className="mb-4 text-sm">Period length</h2>
      {periods.length < 2 ? (
        <EmptyState emoji="🩸" title="Not enough yet">Log the end date of at least two periods to see a trend.</EmptyState>
      ) : (
        <LineChart label="Period length history" labels={periods.map((p) => formatDate(p.start, { day: "numeric", month: "short" }))}
          series={[{ name: "Days", color: "#d9476b", values: periods.map((p) => p.days) }]} min={0} max={max} ticks={[0, Math.round(max / 2), max]} format={(v) => `${v} days`} />
      )}
    </section>
  );
}
