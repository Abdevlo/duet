"use client";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { saveProfile } from "@/app/(app)/settings/actions";
import { Button } from "@/components/ui/controls";
import { Avatar } from "@/components/ui/display";
import { useAction } from "@/components/ui/providers";
import type { Role } from "@/lib/constants";

export function Profile({ role, name: initialName }: { role: Role; name: string }) {
  const [saved, setSaved] = useState(initialName);
  const [name, setName] = useState(initialName);
  const { run, pending } = useAction();
  const dirty = name.trim() !== saved;

  return (
    <form className="panel animate-rise" onSubmit={(e) => {
      e.preventDefault();
      run(() => saveProfile({ name }), { success: "Profile saved", onSuccess: () => setSaved(name.trim()) });
    }}>
      <div className="flex flex-col items-center gap-3 text-center">
          <Avatar user={{ id: 0, role, name: name || saved }} size={92} />
        <h2 className="max-w-full text-base break-words">{name.trim() || saved}</h2>
      </div>
      <label className="mt-4 block">
        <span className="label">Name</span>
        <input className="field" value={name} maxLength={30} required onChange={(e) => setName(e.target.value)} autoComplete="nickname" />
      </label>
      <AnimatePresence initial={false}>
        {dirty && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
            <div className="pt-4"><Button type="submit" className="w-full" loading={pending} disabled={!name.trim()}>Save profile</Button></div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}
