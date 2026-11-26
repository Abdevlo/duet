"use client";
import { Glyph } from "@/components/ui/glyph";
import { AnimatePresence, motion } from "motion/react";
import { IconSend } from "@tabler/icons-react";
import { useState } from "react";
import { sendEncouragement } from "@/app/(app)/actions";
import { Button } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";

const PRESETS = [
  { emoji: "💗", label: "Love", text: "Just thinking of you. I love you." },
  { emoji: "🌟", label: "Proud", text: "I'm so proud of you." },
  { emoji: "🤗", label: "Hug", text: "Sending you the biggest hug." },
  { emoji: "☕", label: "Break", text: "Take a little break. You deserve it." },
  { emoji: "💪", label: "Go", text: "You've got this today." },
] as const;

export function Encourage({ partnerName }: { partnerName: string }) {
  const { run, pending } = useAction();
  const [emoji, setEmoji] = useState<(typeof PRESETS)[number]["emoji"] | "💌">("💌");
  const [body, setBody] = useState("");
  const [burst, setBurst] = useState<{ id: number; emoji: string } | null>(null);
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    run(() => sendEncouragement({ body, emoji }), {
      success: `Sent to ${partnerName}`,
      onSuccess: () => { setBurst({ id: Date.now(), emoji }); setBody(""); setEmoji("💌"); },
    });
  };
  return (
    <section aria-labelledby="encourage-title" className="panel relative">
      <h2 id="encourage-title" className="mb-3 text-sm">Cheer {partnerName} on</h2>
      <div className="flex justify-between gap-1">
        {PRESETS.map((p) => (
          <motion.button key={p.emoji} type="button" whileTap={{ scale: 0.8 }} aria-pressed={emoji === p.emoji}
            onClick={() => { setEmoji(p.emoji); setBody(p.text); }}
            className={`neu flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 transition ${emoji === p.emoji ? "bg-accent/15" : "hover:bg-ink/5"}`}>
            <span aria-hidden className="text-2xl"><Glyph name={p.emoji} /></span>
            <span className="text-xs font-medium text-muted">{p.label}</span>
          </motion.button>
        ))}
      </div>
      <form onSubmit={send} className="mt-3 flex gap-2">
        <input className="field min-w-0 flex-1" value={body} onChange={(e) => setBody(e.target.value)} maxLength={200} aria-label="Your message" placeholder="Or write your own" />
        <Button type="submit" loading={pending} disabled={!body.trim()} aria-label="Send encouragement" className="w-12 shrink-0 self-center px-0!">
          {!pending && <IconSend size={18} />}
        </Button>
      </form>
      <AnimatePresence>
        {burst && (
          <motion.span key={burst.id} aria-hidden className="pointer-events-none absolute right-6 bottom-8 text-4xl"
            initial={{ opacity: 1, y: 0, scale: 0.6 }} animate={{ opacity: 0, y: -140, scale: 1.7, rotate: 15 }} transition={{ duration: 1.2 }}
            onAnimationComplete={() => setBurst(null)}>
            <Glyph name={burst.emoji} />
          </motion.span>
        )}
      </AnimatePresence>
    </section>
  );
}
