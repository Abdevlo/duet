"use client";
import { IconTrash } from "@tabler/icons-react";
import { useState } from "react";
import { deleteReminder, saveReminder } from "@/app/(app)/reminders/actions";
import { Button, Segmented, Slider } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { describeSchedule, isCycleRepeat, REPEATS, type Draft } from "./shared";

export function ReminderForm({ initial, today, partnerName, hasCycle, onDone }: {
  initial: Draft & { id?: number }; today: string; partnerName: string; hasCycle: boolean; onDone: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);
  const save = useAction();
  const remove = useAction();
  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => { setError(""); setDraft((d) => ({ ...d, [key]: value })); };
  const cyclic = isCycleRepeat(draft.repeat);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) return setError("Give your reminder a title.");
    if (!cyclic && !draft.date) return setError("Pick a date.");
    save.run(() => saveReminder({ ...draft, date: cyclic ? null : draft.date }), {
      success: initial.id ? "Reminder updated" : "Reminder added", onSuccess: onDone, onError: setError,
    });
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <label className="block">
        <span className="label">What should we remember?</span>
        <input className="field" value={draft.title} maxLength={80} onChange={(e) => set("title", e.target.value)} placeholder="Take vitamins" />
      </label>
      <label className="block">
        <span className="label">Note (optional)</span>
        <textarea className="field resize-none" rows={2} maxLength={300} value={draft.note} onChange={(e) => set("note", e.target.value)} />
      </label>
      <div>
        <span className="label">Who is it for?</span>
        <Segmented label="Audience" value={draft.audience} onChange={(v) => set("audience", v)}
          options={[{ value: "me", label: "Me" }, { value: "partner", label: partnerName }, { value: "both", label: "Both" }]} />
      </div>
      <div>
        <span className="label">Repeats</span>
        <div role="radiogroup" aria-label="Repeats" className="grid grid-cols-3 gap-2">
          {REPEATS.map((r) => (
            <button key={r.value} type="button" role="radio" aria-checked={draft.repeat === r.value} onClick={() => set("repeat", r.value)}
              className={`neu flex flex-col items-center gap-1.5 rounded-2xl border-2 px-1 py-3 text-sm font-medium transition active:scale-95 ${draft.repeat === r.value ? "border-accent bg-cream" : "border-transparent bg-cream"}`}>
              <span aria-hidden className="size-2.5 rounded-full" style={{ background: r.color }} />
              <span className="text-center leading-tight">{r.label}</span>
            </button>
          ))}
        </div>
      </div>
      {cyclic && (
        <div>
          <Slider label={draft.repeat === "ovulation" ? "Days before ovulation" : "Days before period"} min={0} max={14}
            value={draft.offsetDays} onChange={(v) => set("offsetDays", v)} format={(v) => (v ? `${v}` : "Same day")} />
          <p className="mt-2 text-sm text-muted">
            {hasCycle ? "Follows the estimated cycle, so the date moves with it." : "This starts once a period has been logged."}
          </p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        {!cyclic && (
          <label className="block min-w-0">
            <span className="label">{draft.repeat === "once" ? "Date" : "Starting"}</span>
            <input type="date" className="field" value={draft.date} min={draft.repeat === "once" ? today : undefined} onChange={(e) => set("date", e.target.value)} />
          </label>
        )}
        <label className="block min-w-0">
          <span className="label">Time</span>
          <input type="time" className="field" value={draft.time} onChange={(e) => set("time", e.target.value)} />
        </label>
      </div>
      {(cyclic || draft.date) && draft.time && (
        <p className="rounded-2xl bg-cream px-4 py-3 text-sm font-medium">{describeSchedule(draft)}</p>
      )}
      {error && <p role="alert" className="text-sm font-medium text-coral">{error}</p>}
      <Button type="submit" size="lg" className="w-full" loading={save.pending}>{initial.id ? "Save changes" : "Add reminder"}</Button>
      {initial.id && (
        confirming ? (
          <div className="flex gap-2">
            <Button variant="ghost" className="flex-1" onClick={() => setConfirming(false)}>Keep it</Button>
            <Button variant="danger" className="flex-1" loading={remove.pending}
              onClick={() => remove.run(() => deleteReminder({ id: initial.id }), { success: "Reminder deleted", onSuccess: onDone })}>
              Yes, delete
            </Button>
          </div>
        ) : (
          <Button variant="ghost" className="w-full" onClick={() => setConfirming(true)}><IconTrash size={16} />Delete reminder</Button>
        )
      )}
    </form>
  );
}
