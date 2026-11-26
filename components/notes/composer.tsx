"use client";
import { Glyph, glyphName } from "@/components/ui/glyph";
import { motion } from "motion/react";
import { IconSend } from "@tabler/icons-react";
import { useState } from "react";
import { sendNote } from "@/app/(app)/notes/actions";
import { Button, Segmented } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { Sheet } from "@/components/ui/sheet";
import { KIND_IDS, KINDS, STICKERS, type Kind } from "./content";

export type Draft = { kind: Kind; emoji: string; body: string };
export const emptyDraft = (kind: Kind = "note"): Draft => ({ kind, emoji: KINDS[kind].emoji, body: "" });

/** The draft lives in the parent so closing the sheet by accident doesn't lose it. */
export function Composer({ open, onClose, partner, draft, onChange }: {
  open: boolean; onClose: () => void; partner: string; draft: Draft; onChange: (d: Draft) => void;
}) {
  const { run, pending } = useAction();
  const [tried, setTried] = useState(false);
  const kind = KINDS[draft.kind];
  const empty = !draft.body.trim();

  return (
    <Sheet open={open} onClose={onClose} title={`To ${partner}`}>
      <form className="space-y-4" onSubmit={(e) => {
        e.preventDefault();
        setTried(true);
        if (empty) return;
        run(() => sendNote(draft), {
          success: "Sent with love",
          onSuccess: () => { setTried(false); onChange(emptyDraft()); onClose(); },
        });
      }}>
        <Segmented label="Kind of message" value={draft.kind} options={KIND_IDS.map((k) => ({ value: k, label: KINDS[k].label }))}
          onChange={(k) => onChange({ ...draft, kind: k, emoji: KINDS[k].emoji })} />

        <div className={`relative rounded-3xl p-3 transition-colors ${kind.tint}`}>
          <motion.span key={draft.emoji} aria-hidden initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 8 }} transition={{ type: "spring", damping: 12 }}
            className="absolute -top-3 right-3 grid size-12 place-items-center rounded-2xl bg-white text-2xl">
            <Glyph name={draft.emoji} />
          </motion.span>
          <textarea className="field mt-6 min-h-28 resize-none" maxLength={500} aria-label="Message" aria-invalid={tried && empty} placeholder="Write something sweet"
            value={draft.body} onChange={(e) => onChange({ ...draft, body: e.target.value })} />
          <div className="mt-1 flex justify-between px-1 text-xs text-muted">
            <span role="alert" className="font-medium text-coral">{tried && empty ? "Write a few words first." : ""}</span>
            <span className="tabular-nums">{draft.body.length}/500</span>
          </div>
        </div>

        <div role="group" aria-label="Quick templates" className="no-scrollbar -mx-5 flex gap-3.5 overflow-x-auto p-5 sm:-mx-6 sm:px-6">
          {kind.templates.map((t) => (
            <button key={t} type="button" onClick={() => onChange({ ...draft, body: t })}
              className="neu shrink-0 rounded-full bg-cream px-3.5 py-2 text-sm transition hover:border-accent active:scale-95">
              {t}
            </button>
          ))}
        </div>

        <div role="radiogroup" aria-label="Sticker" className="grid grid-cols-8 gap-1">
          {STICKERS.map((s) => (
            <motion.button key={s} type="button" role="radio" aria-checked={draft.emoji === s} aria-label={`Sticker: ${glyphName(s)}`} whileTap={{ scale: 0.8 }}
              onClick={() => onChange({ ...draft, emoji: s })}
              className={`neu grid aspect-square place-items-center rounded-xl text-xl transition ${draft.emoji === s ? "bg-accent/15 ring-2 ring-accent" : "hover:bg-ink/5"}`}>
              {s}
            </motion.button>
          ))}
        </div>

        <Button type="submit" size="lg" loading={pending} className="w-full"><IconSend size={18} aria-hidden /> Send</Button>
      </form>
    </Sheet>
  );
}
