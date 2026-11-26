"use client";
import { IconCheck, IconCurrentLocation } from "@tabler/icons-react";
import { useState } from "react";
import { savePreferences } from "@/app/(app)/settings/actions";
import { Button, Segmented } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { ACCENTS, type Accent } from "@/lib/constants";
import { Section } from "./section";

export function LookAndTime(props: { accent: Accent; timezone: string; weekStartsMonday: boolean; zones: string[] }) {
  const [accent, setAccent] = useState(props.accent);
  const [timezone, setTimezone] = useState(props.timezone);
  const [monday, setMonday] = useState(props.weekStartsMonday);
  const { run, pending } = useAction();

  function save<T>(patch: object, next: T, previous: T, set: (v: T) => void, success: string) {
    set(next);
    run(() => savePreferences(patch), { success, onError: () => set(previous) });
  }
  const zone = (tz: string) => save({ timezone: tz }, tz, timezone, setTimezone, "Timezone updated");

  return (
    <Section emoji="🎨" title="Look and time" hint="Only changes your own view.">
      <span className="label">Accent colour</span>
      <div role="radiogroup" aria-label="Accent colour" className="mb-5 flex flex-wrap gap-3">
        {(Object.entries(ACCENTS) as [Accent, string][]).map(([key, color]) => (
          <button key={key} type="button" role="radio" aria-checked={accent === key} aria-label={key} title={key} disabled={pending}
            onClick={() => save({ accent: key }, key, accent, setAccent, "Colour updated")}
            className={`neu grid size-12 place-items-center rounded-full text-white transition active:scale-90 ${accent === key ? "outline-2 outline-offset-2 outline-ink" : "hover:scale-105"}`}
            style={{ background: color }}>
            {accent === key && <IconCheck size={20} stroke={3} />}
          </button>
        ))}
      </div>
      <label className="block">
        <span className="label">Timezone</span>
        <select className="field" value={timezone} disabled={pending} onChange={(e) => zone(e.target.value)}>
          {props.zones.map((z) => <option key={z} value={z}>{z.replaceAll("_", " ")}</option>)}
        </select>
      </label>
      <Button variant="soft" size="sm" className="mt-2 mb-5" disabled={pending} onClick={() => zone(Intl.DateTimeFormat().resolvedOptions().timeZone)}>
        <IconCurrentLocation size={15} />Use this device&apos;s timezone
      </Button>
      <span className="label">Week starts on</span>
      <Segmented label="Week starts on" value={monday ? "mon" : "sun"} options={[{ value: "mon", label: "Monday" }, { value: "sun", label: "Sunday" }]}
        onChange={(v) => save({ weekStartsMonday: v === "mon" }, v === "mon", monday, setMonday, "Week start updated")} />
    </Section>
  );
}
