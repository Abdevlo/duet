"use client";
import { Glyph, glyphName } from "@/components/ui/glyph";
import { motion } from "motion/react";
import { IconCheck, IconChecks, IconTrash } from "@tabler/icons-react";
import { useState } from "react";
import { deleteNote, reactToNote } from "@/app/(app)/notes/actions";
import { Button } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { KINDS, REACTIONS } from "./content";
import type { Message } from "@/lib/types";

export type CardNote = Message & { mine: boolean; time: string };

export function Postcard({ note, partner, fresh }: { note: CardNote; partner: string; fresh: boolean }) {
  const { run, pending } = useAction();
  const [confirming, setConfirming] = useState(false);
  const kind = KINDS[note.kind];

  return (
    <motion.li layout initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}
      className={`flex ${note.mine ? "justify-end" : "justify-start"}`}>
      <article className={`relative w-[88%] max-w-md rounded-4xl border p-4 ${note.mine ? "rounded-br-lg border-accent/20 bg-accent/10" : "rounded-bl-lg border-white bg-paper"}`}>
        <header className="flex items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${kind.tint}`}>{kind.label}</span>
          <span className="min-w-0 truncate text-xs text-muted">{note.mine ? "You" : partner}, {note.time}</span>
          {fresh && <span className="rounded-full bg-coral px-2 py-0.5 text-[11px] font-semibold text-white">New</span>}
          <span aria-hidden className="ml-auto grid size-11 shrink-0 rotate-6 place-items-center rounded-xl border-2 border-dashed border-line bg-white text-2xl"><Glyph name={note.emoji} /></span>
        </header>
        <p className="mt-2 break-words whitespace-pre-wrap">{note.body}</p>

        {note.mine ? (
          <footer className="mt-3 flex min-h-9 items-center justify-between gap-2 text-xs text-muted">
            {confirming ? (
              <span className="flex w-full items-center justify-end gap-2">
                <span role="alert" className="mr-auto font-medium text-ink">Delete this note?</span>
                <Button size="sm" variant="ghost" onClick={() => setConfirming(false)}>Keep</Button>
                <Button size="sm" variant="danger" loading={pending} onClick={() => run(() => deleteNote({ id: note.id }), { success: "Note deleted" })}>Delete</Button>
              </span>
            ) : (
              <>
                <span className="flex items-center gap-1.5">
                  {note.read_at ? <IconChecks size={14} aria-hidden /> : <IconCheck size={14} aria-hidden />}
                  {note.read_at ? "Seen" : "Sent"}
                  {note.reaction && (
                    <motion.span key={note.reaction} initial={{ scale: 0 }} animate={{ scale: 1 }} aria-label={`${partner} reacted with ${glyphName(note.reaction)}`}
                      className="ml-1 rounded-full bg-white px-2 py-0.5 text-base"><Glyph name={note.reaction} /></motion.span>
                  )}
                </span>
                <button type="button" onClick={() => setConfirming(true)} aria-label="Delete note" className="neu grid size-9 place-items-center rounded-full transition hover:bg-coral/10 hover:text-coral">
                  <IconTrash size={16} />
                </button>
              </>
            )}
          </footer>
        ) : (
          <footer role="group" aria-label="React to this note" className="mt-3 flex gap-1">
            {REACTIONS.map((r) => {
              const on = note.reaction === r;
              return (
                <motion.button key={r} type="button" aria-pressed={on} aria-label={`React with ${glyphName(r)}`} disabled={pending} whileTap={{ scale: 1.5 }}
                  onClick={() => run(() => reactToNote({ id: note.id, reaction: on ? null : r }))}
                  className={`neu grid size-9 place-items-center rounded-full text-lg transition ${on ? "bg-accent/15 ring-2 ring-accent" : "bg-cream opacity-70 hover:opacity-100"}`}>
                  <Glyph name={r} />
                </motion.button>
              );
            })}
          </footer>
        )}
      </article>
    </motion.li>
  );
}
