"use client";
import Link from "next/link";
import { motion } from "motion/react";
import { IconLock, IconSend } from "@tabler/icons-react";
import { useState } from "react";
import { answerQuestion } from "@/app/(app)/play/actions";
import { Button } from "@/components/ui/controls";
import { useAction } from "@/components/ui/providers";
import { PlayCard } from "./card";

export function QuestionCard({ date, question, mine, theirs, partnerAnswered, partnerName }: {
  date: string; question: string; mine: string | null; theirs: string | null; partnerAnswered: boolean; partnerName: string;
}) {
  const [answer, setAnswer] = useState("");
  const { run, pending } = useAction();
  return (
    <PlayCard emoji="💬" tint="bg-lilac" title="Today's question"
      aside={<Link href="/play/questions" className="shrink-0 rounded-full px-3 py-2 text-sm font-medium text-accent hover:bg-accent/10">History</Link>}>
      <p className="mb-4 text-xl font-medium text-balance">{question}</p>
      {mine === null ? (
        <form className="mt-auto" onSubmit={(e) => { e.preventDefault(); run(() => answerQuestion({ date, answer }), { success: "Answer sealed", onSuccess: () => setAnswer("") }); }}>
          <textarea aria-label="Your answer" className="field min-h-28" maxLength={500} value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Your honest answer…" />
          <p className="my-3 flex items-center gap-2 text-sm text-muted">
            <IconLock size={15} className="shrink-0" />
            {partnerAnswered ? `${partnerName} has answered. Answer to unlock it.` : "Answers stay hidden until you've answered. They can't be edited later."}
          </p>
          <Button type="submit" className="w-full" loading={pending} disabled={!answer.trim()}><IconSend size={16} />Seal my answer</Button>
        </form>
      ) : (
        <div className="mt-auto space-y-3">
          <div className="ml-8 rounded-3xl rounded-br-lg bg-accent/12 px-4 py-3">
            <p className="text-xs font-semibold text-muted">You</p>
            <p className="break-words whitespace-pre-wrap">{mine}</p>
          </div>
          {theirs !== null ? (
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="mr-8 rounded-3xl rounded-bl-lg bg-lilac px-4 py-3">
              <p className="text-xs font-semibold text-muted">{partnerName}</p>
              <p className="break-words whitespace-pre-wrap">{theirs}</p>
            </motion.div>
          ) : (
            <p className="mr-8 rounded-3xl rounded-bl-lg border-2 border-dashed border-line px-4 py-3 text-sm text-muted">Waiting for {partnerName}…</p>
          )}
        </div>
      )}
    </PlayCard>
  );
}
