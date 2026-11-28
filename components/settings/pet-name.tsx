"use client";
import { useState } from "react";
import { savePetName } from "@/app/(app)/settings/actions";
import { Button } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";

export function PetName({ petName, partnerName }: { petName: string; partnerName: string }) {
  const [saved, setSaved] = useState(petName);
  const [value, setValue] = useState(petName);
  const { run, pending } = useAction();
  const dirty = value.trim() !== saved;

  return (
    <form className="panel animate-rise" onSubmit={(e) => {
      e.preventDefault();
      run(() => savePetName({ petName: value }), { success: "Saved", onSuccess: () => setSaved(value.trim()) });
    }}>
      <label className="block">
        <span className="label">What you call her</span>
        <input className="field" value={value} maxLength={30} placeholder={partnerName} onChange={(e) => setValue(e.target.value)} autoComplete="off" />
      </label>
      <p className="mt-2 text-sm text-muted">Used in the daily message on {partnerName}&apos;s home screen, as if from you.</p>
      {dirty && <Button type="submit" className="mt-4 w-full" loading={pending}>Save</Button>}
    </form>
  );
}
