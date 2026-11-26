"use client";
import { AnimatePresence } from "motion/react";
import { IconWriting } from "@tabler/icons-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { markRead } from "@/app/(app)/notes/actions";
import { Button, Segmented } from "@/components/ui/controls";
import { EmptyState, PageHeader } from "@/components/ui/display";
import { Composer, emptyDraft } from "./composer";
import type { Kind } from "./content";
import { AppreciationJar, type JarNote } from "./jar";
import { Postcard, type CardNote } from "./postcard";

export type NoteDay = { label: string; notes: CardNote[] };
type Filter = "all" | "received" | "sent" | "thanks";

const MATCH: Record<Filter, (n: CardNote) => boolean> = {
  all: () => true,
  received: (n) => !n.mine,
  sent: (n) => n.mine,
  thanks: (n) => n.kind === "appreciation",
};

export function NotesBoard({ days, jar, partner, compose, moreHref, unread }: {
  days: NoteDay[]; jar: JarNote[]; partner: string; compose: boolean; moreHref: string | null; unread: number[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(compose);
  const [draft, setDraft] = useState(() => emptyDraft());
  const [filter, setFilter] = useState<Filter>("all");
  // Keeps the "New" badge on notes for this visit, after they've been marked read.
  const [fresh, setFresh] = useState<number[]>(unread);
  const unreadKey = unread.join(",");

  useEffect(() => { if (compose) setOpen(true); }, [compose]);

  useEffect(() => {
    if (!unreadKey) return;
    const ids = unreadKey.split(",").map(Number);
    let done = false;
    const mark = () => {
      if (done || document.visibilityState !== "visible") return;
      done = true;
      setFresh((f) => [...new Set([...f, ...ids])]);
      // A failure is harmless: the notes stay unread and are retried on the next visit.
      markRead({ ids }).catch(() => { done = false; });
    };
    mark();
    document.addEventListener("visibilitychange", mark);
    return () => document.removeEventListener("visibilitychange", mark);
  }, [unreadKey]);

  const write = (kind?: Kind) => {
    if (kind && kind !== draft.kind) setDraft({ ...emptyDraft(kind), body: draft.body });
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    if (compose) router.replace("/notes", { scroll: false });
  };

  const shown = days.map((d) => ({ ...d, notes: d.notes.filter(MATCH[filter]) })).filter((d) => d.notes.length);

  return (
    <>
      <PageHeader eyebrow={`You and ${partner}`} title="Love notes"
        action={<Button onClick={() => write()}><IconWriting size={17} aria-hidden /> Write</Button>} />

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="lg:sticky lg:top-6 lg:order-2">
          <AppreciationJar notes={jar} onAdd={() => write("appreciation")} />
        </div>

        <div className="min-w-0 space-y-4 lg:order-1">
          <Segmented label="Filter notes" value={filter} onChange={setFilter}
            options={[{ value: "all", label: "All" }, { value: "received", label: "For me" }, { value: "sent", label: "Sent" }, { value: "thanks", label: "Thanks" }]} />

          {shown.length ? shown.map((d) => (
            <section key={d.label} aria-label={d.label}>
              <p className="mb-2 text-center text-xs font-semibold text-muted">{d.label}</p>
              <ul className="space-y-3">
                <AnimatePresence initial={false}>
                  {d.notes.map((n) => <Postcard key={n.id} note={n} partner={partner} fresh={fresh.includes(n.id)} />)}
                </AnimatePresence>
              </ul>
            </section>
          )) : (
            <EmptyState emoji="💌" title="No notes yet" action={<Button onClick={() => write(filter === "thanks" ? "appreciation" : undefined)}>Write one</Button>}>
              {filter === "received" ? `Notes from ${partner} will land here.` : `A few words can change ${partner}'s whole day.`}
            </EmptyState>
          )}

          {moreHref && (
            <div className="flex justify-center">
              <Link href={moreHref} scroll={false} className="neu inline-flex h-11 items-center rounded-full bg-cream px-6 font-medium transition active:scale-95">
                Load older notes
              </Link>
            </div>
          )}
        </div>
      </div>

      <Composer open={open} onClose={close} partner={partner} draft={draft} onChange={setDraft} />
    </>
  );
}
