"use client";
import { useState } from "react";
import { savePeriod } from "@/app/(app)/calendar/actions";
import { Button } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { validatePeriod, type Period } from "@/lib/cycle";
import { diffDays, type ISODate } from "@/lib/dates";
import type { PeriodEditor } from "./types";

export function PeriodForm({ editor, periods, today, onDone }: { editor: PeriodEditor; periods: Period[]; today: ISODate; onDone: () => void }) {
  const existing = periods.find((p) => p.id === editor.id);
  const { run, pending } = useAction();
  const [start, setStart] = useState(existing?.start_date ?? editor.start);
  const [end, setEnd] = useState(existing?.end_date ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [error, setError] = useState<string | null>(null);

  const input = { id: editor.id ?? undefined, start_date: start, end_date: end || null };
  const problem = start ? validatePeriod(input, periods, today) : null;
  const message = problem ?? error;

  return (
    <form className="space-y-4 pb-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (!start || problem) return;
        setError(null);
        run(() => savePeriod({ ...input, note }), { success: existing ? "Period updated" : "Period added", onSuccess: onDone, onError: (m) => setError(m === "network" ? null : m) });
      }}>
      <div className="grid grid-cols-1 gap-4 min-[380px]:grid-cols-2">
        <label className="block min-w-0">
          <span className="label">First day</span>
          <input type="date" required className="field" value={start} min="2000-01-01" max={today} onChange={(e) => { setStart(e.target.value); setError(null); }} />
        </label>
        <label className="block min-w-0">
          <span className="label">Last day (optional)</span>
          <input type="date" className="field" value={end} min={start || "2000-01-01"} max={today} onChange={(e) => { setEnd(e.target.value); setError(null); }} />
        </label>
      </div>
      {start && end && !problem && <p className="text-sm font-medium text-muted">{diffDays(start, end) + 1} days of bleeding</p>}
      <label className="block">
        <span className="label">Note</span>
        <textarea className="field resize-none" rows={3} maxLength={280} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Anything worth remembering" />
      </label>
      {message && <p role="alert" className="rounded-2xl bg-coral/10 px-4 py-3 text-sm font-medium text-coral">{message}</p>}
      <Button type="submit" className="w-full" size="lg" loading={pending} disabled={!start || !!problem}>
        {existing ? "Save changes" : "Add period"}
      </Button>
    </form>
  );
}
