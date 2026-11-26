"use client";
import { Glyph } from "@/components/ui/glyph";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { IconSend, IconWriting } from "@tabler/icons-react";
import { useRef, useState } from "react";
import { sendAppreciation } from "@/app/(app)/play/actions";
import { Button } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { APPRECIATION_STARTERS } from "@/lib/play/content";
import { PlayCard } from "./card";

export function AppreciationCard({ partnerName }: { partnerName: string }) {
  const [body, setBody] = useState("");
  const [sent, setSent] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const { run, pending } = useAction();
  return (
    <PlayCard emoji="💌" title="Love & thanks" hint={`Tell ${partnerName} something good`}
      aside={<Link href="/notes?compose=1" className="neu flex shrink-0 items-center gap-1.5 rounded-full bg-cream px-3 py-2 text-sm font-medium transition active:scale-95"><IconWriting size={15} />Love note</Link>}>
      <div className="mb-3 flex flex-wrap gap-2">
        {APPRECIATION_STARTERS.map((s) => (
          <button key={s} type="button" onClick={() => { setBody(s); setSent(false); field.current?.focus(); }}
            className="neu rounded-full bg-cream px-3 py-1.5 text-sm font-medium transition active:scale-95">{s.trim()}…</button>
        ))}
      </div>
      <form className="mt-auto" onSubmit={(e) => { e.preventDefault(); run(() => sendAppreciation({ body }), { success: `Sent to ${partnerName}`, onSuccess: () => { setBody(""); setSent(true); } }); }}>
        <textarea ref={field} aria-label="Your appreciation" className="field min-h-24" maxLength={500} value={body} onChange={(e) => { setBody(e.target.value); setSent(false); }} placeholder="Today I appreciated…" />
        <Button type="submit" className="mt-3 w-full" loading={pending} disabled={!body.trim()}><IconSend size={16} />Send appreciation</Button>
      </form>
      <AnimatePresence>
        {sent && (
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-center text-sm font-medium">
            <Glyph name="🌻" /> On its way. <Link href="/notes" className="text-accent">See your notes</Link>
          </motion.p>
        )}
      </AnimatePresence>
    </PlayCard>
  );
}
