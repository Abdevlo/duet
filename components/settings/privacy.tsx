"use client";
import { IconLock } from "@tabler/icons-react";
import { useState } from "react";
import { savePreferences } from "@/app/(app)/settings/actions";
import { Switch } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { Section } from "./section";

export function Privacy({ partnerName, shareDetails, shareNotes }: { partnerName: string; shareDetails: boolean; shareNotes: boolean }) {
  const [values, setValues] = useState({ shareDetails, shareNotes });
  const { run, pending } = useAction();
  const toggle = (key: keyof typeof values, value: boolean) => {
    setValues((v) => ({ ...v, [key]: value }));
    run(() => savePreferences({ [key]: value }), { success: "Privacy updated", onError: () => setValues((v) => ({ ...v, [key]: !value })) });
  };
  return (
    <Section emoji="🔐" title="Privacy" hint={`Choose what ${partnerName} can see from your check-ins.`}>
      <Switch label="Share details" disabled={pending} checked={values.shareDetails} onChange={(v) => toggle("shareDetails", v)}
        hint={values.shareDetails
          ? `${partnerName} sees symptoms, sleep, stress and other details.`
          : `Details are hidden. Mood, energy and support requests stay visible.`} />
      <Switch label="Share notes" disabled={pending} checked={values.shareNotes} onChange={(v) => toggle("shareNotes", v)}
        hint={values.shareNotes ? `${partnerName} can read your shared notes.` : "Your notes are hidden."} />
      <p className="mt-3 flex items-start gap-2 rounded-2xl bg-mint px-4 py-3 text-sm">
        <IconLock size={16} aria-hidden className="mt-0.5 shrink-0" />
        Private notes are only ever visible to you, whatever you choose here.
      </p>
    </Section>
  );
}
