import { Glyph } from "@/components/ui/glyph";
import Link from "next/link";
import { IconArrowRight, IconWriting } from "@tabler/icons-react";
import type { Message } from "@/lib/types";

export function NotePreview({ note, unread, partnerName }: { note: Message | null; unread: number; partnerName: string }) {
  if (!note) {
    return (
      <Link href="/notes?compose=1" className="panel flex items-center gap-4 transition active:scale-[0.99]">
        <span aria-hidden className="grid size-12 shrink-0 place-items-center rounded-2xl bg-peach"><IconWriting size={20} /></span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">Write {partnerName} a love note</span>
          <span className="block text-sm text-muted">You&apos;re all caught up.</span>
        </span>
        <IconArrowRight size={18} className="shrink-0 text-muted" />
      </Link>
    );
  }
  return (
    <Link href="/notes" className="relative block rounded-4xl bg-gradient-to-br from-plum to-berry p-5 text-white transition hover:brightness-110 active:scale-[0.99] sm:p-6">
      <span aria-hidden className="animate-float absolute -top-3 right-5 text-4xl"><Glyph name={note.emoji} /></span>
      <span className="block text-sm font-medium text-white/75">{unread > 1 ? `${unread} unread from ${partnerName}` : `New from ${partnerName}`}</span>
      <span className="mt-2 line-clamp-3 block text-lg leading-snug font-medium break-words">{note.body}</span>
      <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold">Open notes<IconArrowRight size={15} /></span>
    </Link>
  );
}
