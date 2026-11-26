import type { Metadata } from "next";
import { BackLink } from "@/components/play/card";
import { EmptyState, PageHeader } from "@/components/ui/display";
import { getContext } from "@/lib/data";
import { relativeDay } from "@/lib/dates";
import { getPastQuestions } from "@/lib/play/data";

export const metadata: Metadata = { title: "Past questions" };

export default async function QuestionsPage() {
  const { partner, today } = await getContext();
  const past = await getPastQuestions();
  return (
    <>
      <BackLink />
      <PageHeader eyebrow="Questions you've answered" title="Our answers" />
      {past.length ? (
        <ol className="space-y-4">
          {past.map((p) => (
            <li key={p.date} className="panel animate-rise">
              <p className="text-sm text-muted">{relativeDay(p.date, today)}</p>
              <p className="mb-3 text-lg font-semibold text-balance">{p.question}</p>
              <div className="ml-6 rounded-3xl rounded-br-lg bg-accent/12 px-4 py-3">
                <p className="text-xs font-semibold text-muted">You</p>
                <p className="break-words whitespace-pre-wrap">{p.mine}</p>
              </div>
              <div className="mt-2 mr-6 rounded-3xl rounded-bl-lg bg-lilac px-4 py-3">
                <p className="text-xs font-semibold text-muted">{partner.name}</p>
                <p className={`break-words whitespace-pre-wrap ${p.theirs === null ? "text-muted" : ""}`}>{p.theirs ?? "Didn't answer this one."}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState emoji="📖" title="Nothing here yet">Answered questions from previous days will collect here.</EmptyState>
      )}
    </>
  );
}
