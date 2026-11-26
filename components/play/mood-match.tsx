"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { useState } from "react";
import { guessMood } from "@/app/(app)/play/actions";
import { Button, MoodPicker } from "@/components/ui/controls";
import { MoodFace } from "@/components/ui/mood-face";
import { useAction } from "@/components/ui/providers";
import { MOODS } from "@/lib/constants";
import { formatDate } from "@/lib/dates";
import type { getMoodMatch } from "@/lib/play/data";
import { guessResult, type GuessResult } from "@/lib/play/logic";
import { PlayCard } from "./card";
import type { Role } from "@/lib/constants";

const VERDICT: Record<GuessResult, { text: string; dot: string }> = {
  exact: { text: "Spot on!", dot: "bg-emerald-500" },
  close: { text: "So close", dot: "bg-amber-400" },
  miss: { text: "Not this time. Maybe ask how they are", dot: "bg-coral" },
};

function Face({ who, label, value }: { who: Role; label: string; value: number }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <MoodFace who={who} value={value} size={68} />
      <span className="text-sm font-medium">{MOODS.find((m) => m.value === value)?.label}</span>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}

export function MoodMatch({ date, match, partnerName, partnerRole }: { date: string; match: Awaited<ReturnType<typeof getMoodMatch>>; partnerName: string; partnerRole: Role }) {
  const [pick, setPick] = useState<number | null>(null);
  const { run, pending } = useAction();
  const { guess, actual, accuracy, rounds, recent } = match;
  return (
    <PlayCard emoji="🔮" tint="bg-sun" title="Mood match" hint={`How is ${partnerName} feeling?`}>
      <div className="flex flex-1 flex-col justify-center">
        {guess === null ? (
          <>
            <MoodPicker who={partnerRole} value={pick} onChange={setPick} label={`Guess ${partnerName}'s mood`} />
            <Button className="mt-4 w-full" disabled={!pick} loading={pending} onClick={() => run(() => guessMood({ date, guess: pick }), { success: "Guess locked in" })}>
              Lock in my guess
            </Button>
          </>
        ) : actual === null ? (
          <div className="text-center">
            <div className="flex justify-center"><Face who={partnerRole} label="Your guess" value={guess} /></div>
            <p className="mt-3 text-sm text-muted">Locked in. The reveal appears once {partnerName} checks in today.</p>
            <Link href="/checkin" className="mt-2 inline-block text-sm font-medium text-accent">Go to check-ins</Link>
          </div>
        ) : (
          <motion.div initial={{ opacity: 0, rotateX: 60 }} animate={{ opacity: 1, rotateX: 0 }} className="text-center">
            <div className="flex justify-center gap-10">
              <Face who={partnerRole} label="Your guess" value={guess} />
              <Face who={partnerRole} label={`${partnerName} said`} value={actual} />
            </div>
            <p className="mt-3 font-medium">{VERDICT[guessResult(guess, actual)].text}</p>
          </motion.div>
        )}
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 rounded-3xl bg-cream px-4 py-3">
        {rounds ? (
          <>
            <p className="text-sm"><span className="text-xl font-semibold tabular-nums">{accuracy}%</span> <span className="text-muted">over {rounds}</span></p>
            <ul aria-label="Recent guesses" className="flex gap-1.5">
              {recent.map((r) => (
                <li key={r.date} title={`${formatDate(r.date)}: ${r.result}`} aria-label={`${formatDate(r.date)}: ${r.result}`} className={`size-2.5 rounded-full ${VERDICT[r.result].dot}`} />
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm text-muted">Your score starts after the first reveal.</p>
        )}
      </div>
    </PlayCard>
  );
}
