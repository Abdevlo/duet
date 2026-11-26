"use client";
import { Glyph } from "@/components/ui/glyph";
import { motion } from "motion/react";
import { IconLock } from "@tabler/icons-react";
import { useState } from "react";
import { Ring } from "@/components/ui/display";
import { Sheet } from "@/components/ui/sheet";
import type { Achievement } from "@/lib/play/logic";

export function AchievementGrid({ items }: { items: Achievement[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = items.find((a) => a.id === openId);
  return (
    <>
      <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {items.map((a) => (
          <li key={a.id}>
            <motion.button type="button" whileTap={{ scale: 0.92 }} whileHover={{ y: -3 }} onClick={() => setOpenId(a.id)}
              aria-label={`${a.title}: ${a.unlocked ? "unlocked" : `locked, ${a.value} of ${a.target}`}`}
              className={`flex h-full w-full flex-col items-center gap-2 rounded-3xl px-1 py-3 text-center ${a.unlocked ? "bg-gradient-to-b from-sun to-white" : "bg-white/60"}`}>
              <Ring value={a.value / a.target} size={68} stroke={6} color={a.unlocked ? "#e69b28" : undefined}>
                <span aria-hidden className={`text-2xl ${a.unlocked ? "" : "opacity-40 grayscale"}`}><Glyph name={a.emoji} /></span>
              </Ring>
              <span className="text-xs leading-tight font-semibold">{a.title}</span>
              <span className="flex items-center gap-1 text-[11px] text-muted">
                {a.unlocked ? "Unlocked" : <><IconLock size={10} />{a.value}/{a.target}</>}
              </span>
            </motion.button>
          </li>
        ))}
      </ul>
      <Sheet open={!!open} onClose={() => setOpenId(null)} title={open?.title ?? "Achievement"}>
        {open && (
          <div className="flex flex-col items-center pb-2 text-center">
            <Ring value={open.value / open.target} size={140} stroke={12} color={open.unlocked ? "#e69b28" : undefined}>
              <span aria-hidden className={`text-5xl ${open.unlocked ? "" : "opacity-40 grayscale"}`}><Glyph name={open.emoji} /></span>
            </Ring>
            <p className="mt-4 text-lg font-medium">{open.detail}</p>
            <p className="mt-1 text-sm text-muted">{open.unlocked ? "Unlocked. Well done!" : `${open.value} of ${open.target} so far`}</p>
          </div>
        )}
      </Sheet>
    </>
  );
}
