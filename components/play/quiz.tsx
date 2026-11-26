"use client";
import { AnimatePresence, motion } from "motion/react";
import { IconArrowLeft, IconCheck, IconRotate, IconX } from "@tabler/icons-react";
import { useState } from "react";
import { submitQuiz } from "@/app/(app)/play/actions";
import { Button } from "@/components/ui/controls";
import { Avatar, Ring } from "@/components/ui/display";
import { useAction } from "@/components/ui/providers";
import type { Quiz } from "@/lib/play/content";
import type { getQuizState } from "@/lib/play/data";
import { quizScore } from "@/lib/play/logic";
import type { PublicUser } from "@/lib/types";

type State = Awaited<ReturnType<typeof getQuizState>>;

export function QuizFlow({ quiz, state, me, partner }: { quiz: Quiz; state: State; me: PublicUser; partner: PublicUser }) {
  const [retaking, setRetaking] = useState(false);
  const retake = () => setRetaking(true);

  if (!state.done || retaking) {
    return <Player quiz={quiz} partnerName={partner.name} onDone={() => setRetaking(false)} onCancel={state.done ? () => setRetaking(false) : undefined} />;
  }
  if (!state.results) {
    return (
      <div className="panel animate-rise flex flex-col items-center py-10 text-center">
        <span aria-hidden className="animate-float text-6xl">⏳</span>
        <h2 className="mt-4 text-base">Sealed!</h2>
        <p className="mt-1 max-w-xs text-muted">Results unlock when {partner.name} finishes this quiz.</p>
        <Button variant="soft" className="mt-5" onClick={retake}><IconRotate size={16} />Change my answers</Button>
      </div>
    );
  }
  return <Results quiz={quiz} results={state.results} me={me} partner={partner} onRetake={retake} />;
}

function Player({ quiz, partnerName, onDone, onCancel }: { quiz: Quiz; partnerName: string; onDone: () => void; onCancel?: () => void }) {
  const total = quiz.questions.length;
  const [answers, setAnswers] = useState<number[]>([]);
  const [step, setStep] = useState(0);
  const { run, pending } = useAction();
  const guessing = step >= total;
  const question = quiz.questions[step % total];
  const complete = Array.from({ length: total * 2 }, (_, i) => answers[i]).every((a) => a !== undefined);

  const choose = (option: number) => {
    setAnswers((a) => Object.assign([...a], { [step]: option }));
    if (step < total * 2 - 1) setStep(step + 1);
  };

  return (
    <div className="panel">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${guessing ? "bg-lilac" : "bg-peach"}`}>
          {guessing ? `Guess ${partnerName}'s answer` : "About you"}
        </span>
        <span className="text-sm text-muted tabular-nums">{(step % total) + 1} / {total}</span>
      </div>
      <div role="progressbar" aria-label="Quiz progress" aria-valuemin={0} aria-valuemax={total * 2} aria-valuenow={step} className="h-2 overflow-hidden rounded-full bg-ink/8">
        <motion.div className="h-full rounded-full bg-accent" animate={{ width: `${(answers.filter((a) => a !== undefined).length / (total * 2)) * 100}%` }} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.18 }}>
          <p className="mt-6 text-sm font-medium text-muted">{guessing ? `What would ${partnerName} pick?` : "What's yours?"}</p>
          <p className="mb-4 text-xl font-semibold text-balance">{question.prompt}</p>
          <div role="radiogroup" aria-label={question.prompt} className="grid gap-3 sm:grid-cols-2">
            {question.options.map((o, i) => (
              <button key={o} type="button" role="radio" aria-checked={answers[step] === i} onClick={() => choose(i)}
                className={`neu rounded-3xl border-2 px-4 py-4 text-left font-medium transition active:scale-95 ${answers[step] === i ? "border-accent bg-cream" : "border-transparent bg-cream hover:border-accent/30"}`}>
                {o}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="mt-5 flex items-center justify-between gap-3">
        <div className="flex gap-1">
          <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><IconArrowLeft size={16} />Back</Button>
          {onCancel && <Button variant="ghost" onClick={onCancel}>Cancel</Button>}
        </div>
        {complete && (
          <Button loading={pending}
            onClick={() => run(() => submitQuiz({ quizId: quiz.id, self: answers.slice(0, total), guess: answers.slice(total) }), { success: "Quiz saved", onSuccess: onDone })}>
            Finish
          </Button>
        )}
      </div>
    </div>
  );
}

function Results({ quiz, results, me, partner, onRetake }: { quiz: Quiz; results: NonNullable<State["results"]>; me: PublicUser; partner: PublicUser; onRetake: () => void }) {
  const { mine, theirs } = results;
  const total = quiz.questions.length;
  const scores = [
    { user: me, label: "You knew them", score: quizScore(mine.guess, theirs.self) },
    { user: partner, label: `${partner.name} knew you`, score: quizScore(theirs.guess, mine.self) },
  ];
  const rows = [
    { name: "You", other: partner.name, self: mine.self, guess: theirs.guess },
    { name: partner.name, other: "You", self: theirs.self, guess: mine.guess },
  ];
  return (
    <div className="space-y-4">
      <div className="animate-rise grid grid-cols-2 gap-3 rounded-4xl bg-plum p-5 text-white">
        {scores.map((s) => (
          <div key={s.user.id} className="flex flex-col items-center gap-2 text-center">
            <Ring value={s.score / total} size={104} stroke={9} track="rgb(255 255 255 / 0.15)" label={`${s.label}: ${s.score} of ${total}`}>
              <span className="text-2xl font-semibold tabular-nums">{s.score}/{total}</span>
            </Ring>
            <Avatar user={s.user} size={34} />
            <p className="text-sm text-white/80">{s.label}</p>
          </div>
        ))}
      </div>
      <ol className="grid gap-3 lg:grid-cols-2">
        {quiz.questions.map((q, i) => (
          <li key={q.prompt} className="panel">
            <p className="mb-3 font-semibold">{q.prompt}</p>
            <ul className="space-y-2">
              {rows.map((r) => {
                const hit = r.self[i] === r.guess[i];
                return (
                  <li key={r.name} className={`flex items-start gap-3 rounded-2xl px-3 py-2.5 ${hit ? "bg-mint" : "bg-cream"}`}>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm"><span className="text-muted">{r.name}:</span> <span className="font-medium">{q.options[r.self[i]]}</span></span>
                      {!hit && <span className="block text-sm text-muted">{r.other} guessed {q.options[r.guess[i]]}</span>}
                    </span>
                    <span role="img" aria-label={hit ? "Guessed right" : "Missed"} className="mt-0.5">
                      {hit ? <IconCheck size={18} className="text-emerald-600" /> : <IconX size={18} className="text-coral" />}
                    </span>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>
      <Button variant="soft" className="w-full" onClick={onRetake}><IconRotate size={16} />Retake quiz</Button>
    </div>
  );
}
