"use client";
import { Glyph } from "@/components/ui/glyph";
import { motion } from "motion/react";
import { IconCheck, IconPencil } from "@tabler/icons-react";
import { useState } from "react";
import { completeChallenge, undoChallenge } from "@/app/(app)/play/actions";
import { Button } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { Sheet } from "@/components/ui/sheet";
import type { Challenge } from "@/lib/play/content";
import { PlayCard } from "./card";

type Done = { note: string } | null;

export function ChallengeCard({ date, challenge, mine, theirs, partnerName }: { date: string; challenge: Challenge; mine: Done; theirs: Done; partnerName: string }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const { run, pending } = useAction();
  const edit = () => { setNote(mine?.note ?? ""); setOpen(true); };
  return (
    <PlayCard emoji="🎯" title="Daily challenge" hint={mine && theirs ? "You both did it!" : "One small thing, both of you"}>
      <div className="relative flex flex-1 flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-peach to-lilac px-5 py-7 text-center">
        <motion.span key={String(!!mine)} aria-hidden initial={{ scale: 0.5, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} className="text-5xl"><Glyph name={challenge.emoji} /></motion.span>
        <p className="mt-3 text-lg font-medium text-balance">{challenge.text}</p>
      </div>
      <ul className="mt-3 space-y-2 text-sm">
        {mine?.note && <li className="rounded-2xl bg-cream px-4 py-2.5 break-words"><span className="font-semibold">You:</span> {mine.note}</li>}
        <li className="rounded-2xl bg-cream px-4 py-2.5 break-words">
          {theirs ? <><span className="font-semibold">{partnerName}{theirs.note ? ":" : ""}</span> {theirs.note || "completed it"}</> : <span className="text-muted">{partnerName} hasn&apos;t marked it yet.</span>}
        </li>
      </ul>
      <div className="mt-4 flex gap-2">
        {mine ? (
          <>
            <Button variant="soft" className="flex-1" onClick={edit}><IconPencil size={16} />Done · edit note</Button>
            <Button variant="ghost" loading={pending} onClick={() => run(() => undoChallenge({ date }), { success: "Unmarked" })}>Undo</Button>
          </>
        ) : (
          <Button className="flex-1" onClick={edit}><IconCheck size={18} />I did it</Button>
        )}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Nicely done">
        <form onSubmit={(e) => { e.preventDefault(); run(() => completeChallenge({ date, note }), { success: "Challenge saved", onSuccess: () => setOpen(false) }); }}>
          <label className="label" htmlFor="challenge-note">How did it go? (optional)</label>
          <textarea id="challenge-note" className="field min-h-28" maxLength={280} value={note} onChange={(e) => setNote(e.target.value)} placeholder={`${partnerName} can see this`} />
          <Button type="submit" size="lg" className="mt-4 w-full" loading={pending}>Save</Button>
        </form>
      </Sheet>
    </PlayCard>
  );
}
