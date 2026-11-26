"use client";
import { Glyph } from "@/components/ui/glyph";
import { motion } from "motion/react";
import { IconChevronRight, IconPencil, IconTrash } from "@tabler/icons-react";
import Link from "next/link";
import { useState } from "react";
import { deleteCheckin } from "@/app/(app)/timeline/actions";
import { CheckinDetails } from "@/components/checkin/checkin-details";
import { Button } from "@/components/ui/controls";
import { Avatar } from "@/components/ui/display";
import { MoodFace } from "@/components/ui/mood-face";
import { useAction } from "@/components/ui/providers";
import { Sheet } from "@/components/ui/sheet";
import { MOODS, SUPPORT_NEEDS, SUPPORT_OFFERS, SYMPTOMS } from "@/lib/constants";
import type { Checkin, PublicUser } from "@/lib/types";

export type Day = { date: string; label: string; editable: boolean; entries: Checkin[] };

function preview(c: Checkin) {
  if (c.note) return c.note;
  if (c.data.supportText) return c.data.supportText;
  const tags = [...SYMPTOMS, ...SUPPORT_NEEDS, ...SUPPORT_OFFERS]
    .filter((o) => c.data.symptoms?.includes(o.id) || c.data.needs?.includes(o.id) || c.data.offers?.includes(o.id));
  // Some ids exist in more than one list.
  const unique = [...new Map(tags.map((t) => [t.label, t])).values()].slice(0, 3);
  if (!unique.length) return "Tap to see details";
  return unique.map((t) => <span key={t.label} className="mr-3"><Glyph name={t.emoji} /> {t.label}</span>);
}

export function TimelineFeed({ days, me, partner }: { days: Day[]; me: PublicUser; partner: PublicUser }) {
  const [open, setOpen] = useState<{ date: string; userId: number } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const { run, pending } = useAction();

  const day = days.find((d) => d.date === open?.date);
  const entry = day?.entries.find((e) => e.userId === open?.userId);
  const mine = entry?.userId === me.id;
  const close = () => { setOpen(null); setConfirming(false); };

  return (
    <>
      <ol className="relative space-y-6 before:absolute before:top-3 before:bottom-3 before:left-[7px] before:w-0.5 before:bg-line">
        {days.map((d) => (
          <li key={d.date} className="relative pl-7">
            <span aria-hidden className="absolute top-1.5 left-0 size-4 rounded-full border-4 border-cream bg-accent" />
            <h2 className="mb-2.5 text-sm">{d.label}</h2>
            <div className="grid gap-3 md:grid-cols-2">
              {d.entries.map((e) => {
                const own = e.userId === me.id;
                const user = own ? me : partner;
                const mood = MOODS.find((m) => m.value === e.mood);
                return (
                  <motion.button key={e.userId} type="button" whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} aria-haspopup="dialog"
                    onClick={() => setOpen({ date: d.date, userId: e.userId })}
                    className="panel flex items-center gap-3 !p-4 text-left">
                    <span className="relative">
                      <MoodFace who={user.role} value={e.mood} size={52} />
                      <span className="absolute -right-2 -bottom-2"><Avatar user={user} size={26} /></span>
                    </span>
                    <span className="min-w-0 flex-1 pl-1">
                      <span className="block truncate font-semibold">{own ? "You" : user.name}{mood && <span className="font-normal text-muted"> felt {mood.label.toLowerCase()}</span>}</span>
                      <span className="block truncate text-sm text-muted">{preview(e)}</span>
                    </span>
                    <IconChevronRight size={18} aria-hidden className="shrink-0 text-muted" />
                  </motion.button>
                );
              })}
            </div>
          </li>
        ))}
      </ol>

      <Sheet open={!!entry} onClose={close} title={mine ? "Your day" : `${partner.name}'s day`}>
        {entry && day && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <MoodFace who={(mine ? me : partner).role} value={entry.mood} size={64} />
              <div>
                <p className="font-semibold">{day.label}</p>
                <p className="text-sm text-muted">{MOODS.find((m) => m.value === entry.mood)?.label ?? "No mood logged"}</p>
              </div>
            </div>
            <CheckinDetails checkin={entry} />
            {mine && (confirming ? (
              <div role="alert" className="rounded-3xl bg-coral/10 p-4">
                <p className="font-semibold">Delete this check-in?</p>
                <p className="text-sm text-muted">Everything you logged for this day is removed for good.</p>
                <div className="mt-3 flex gap-2">
                  <Button variant="danger" size="sm" loading={pending}
                    onClick={() => run(() => deleteCheckin({ date: day.date }), { success: "Check-in deleted", onSuccess: close })}>Yes, delete</Button>
                  <Button variant="ghost" size="sm" onClick={() => setConfirming(false)}>Keep it</Button>
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                {day.editable && (
                  <Link href={`/checkin?date=${day.date}`} className="neu inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-cream font-medium transition">
                    <IconPencil size={16} aria-hidden /> Edit
                  </Link>
                )}
                <Button variant="danger" className="flex-1" onClick={() => setConfirming(true)}><IconTrash size={16} aria-hidden /> Delete</Button>
              </div>
            ))}
          </div>
        )}
      </Sheet>
    </>
  );
}
