"use client";
import { useState } from "react";
import { saveCycleSettings } from "@/app/(app)/settings/actions";
import { Button, Slider } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { Section } from "./section";

type Values = { defaultCycle: number; defaultPeriod: number; lutealLength: number };
const days = (v: number) => `${v} day${v === 1 ? "" : "s"}`;

export function CycleSettings(props: Values) {
  const [saved, setSaved] = useState<Values>(props);
  const [values, setValues] = useState<Values>(props);
  const { run, pending } = useAction();
  const set = (key: keyof Values) => (v: number) => setValues((x) => ({ ...x, [key]: v }));
  const dirty = (Object.keys(values) as (keyof Values)[]).some((k) => values[k] !== saved[k]);

  return (
    <Section emoji="🌙" title="Cycle settings" hint="Used for estimates until enough periods are logged.">
      <div className="space-y-5">
        <Slider label="Typical cycle length" min={18} max={60} value={values.defaultCycle} onChange={set("defaultCycle")} format={days} />
        <Slider label="Typical period length" min={1} max={14} value={values.defaultPeriod} onChange={set("defaultPeriod")} format={days} />
        <Slider label="Luteal phase (ovulation to period)" min={10} max={16} value={values.lutealLength} onChange={set("lutealLength")} format={days} />
      </div>
      <Button className="mt-5 w-full" loading={pending} disabled={!dirty}
        onClick={() => run(() => saveCycleSettings(values), { success: "Cycle settings saved", onSuccess: () => setSaved(values) })}>
        Save cycle settings
      </Button>
    </Section>
  );
}
