"use client";
import { Glyph } from "@/components/ui/glyph";
import { motion } from "motion/react";
import { IconCheck } from "@tabler/icons-react";
import { useOptimistic, useTransition } from "react";
import { toggleSupport } from "@/app/(app)/play/actions";
import { useToast } from "@/components/ui/providers";
import type { getSupport } from "@/lib/play/data";
import { PlayCard } from "./card";

type Support = NonNullable<Awaited<ReturnType<typeof getSupport>>>;

export function SupportCard({ date, support, isHer, herName, partnerName }: { date: string; support: Support; isHer: boolean; herName: string; partnerName: string }) {
  const [items, flip] = useOptimistic(support.items, (list, id: string) => list.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  const [, start] = useTransition();
  const toast = useToast();
  const toggle = (id: string, done: boolean) =>
    start(async () => {
      flip(id);
      try {
        const r = await toggleSupport({ date, actionId: id, done });
        if (!r.ok) toast(r.error, "error");
        else if (done) toast("Lovely. Marked done");
      } catch {
        toast("Couldn't reach the server. Check your connection.", "error");
      }
    });
  return (
    <PlayCard emoji="🫶" tint="bg-mint" title="Little support" hint={isHer ? "Ideas for this phase" : `Ideas for ${herName} today`}
      aside={<span className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: support.soft, color: support.color }}>{support.label}</span>}>
      <p className="mb-3 text-sm text-muted">{support.blurb} Phase is an estimate.</p>
      <ul className="space-y-2">
        {items.map((i) => (
          <li key={i.id}>
            <motion.button type="button" aria-pressed={i.done} whileTap={{ scale: 0.97 }} onClick={() => toggle(i.id, !i.done)}
              className={`neu flex w-full items-center gap-3 rounded-3xl border-2 p-3 text-left transition-colors ${i.done ? "border-accent/40 bg-cream" : "border-transparent bg-cream"}`}>
              <span aria-hidden className="text-2xl"><Glyph name={i.emoji} /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{i.title}</span>
                <span className="block text-sm text-muted">{i.partnerDone ? `${partnerName} did this` : i.detail}</span>
              </span>
              <span aria-hidden className={`grid size-7 shrink-0 place-items-center rounded-full transition ${i.done ? "bg-accent text-white" : "border-2 border-line"}`}>
                {i.done && <IconCheck size={15} />}
              </span>
            </motion.button>
          </li>
        ))}
      </ul>
    </PlayCard>
  );
}
