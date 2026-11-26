import { Glyph } from "@/components/ui/glyph";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackLink } from "@/components/play/card";
import { QuizFlow } from "@/components/play/quiz";
import { PageHeader } from "@/components/ui/display";
import { getContext } from "@/lib/data";
import { getQuiz } from "@/lib/play/content";
import { getQuizState } from "@/lib/play/data";
import { publicUser } from "@/lib/users";

export const metadata: Metadata = { title: "Quiz" };

export default async function QuizPage({ params }: { params: Promise<{ id: string }> }) {
  const quiz = getQuiz((await params).id);
  if (!quiz) notFound();
  const { me, partner } = await getContext();
  const state = await getQuizState(quiz);
  return (
    <>
      <BackLink />
      <PageHeader eyebrow={quiz.blurb} title={quiz.title} action={<span aria-hidden className="text-4xl"><Glyph name={quiz.emoji} /></span>} />
      <QuizFlow key={quiz.id} quiz={quiz} state={state} me={publicUser(me)} partner={publicUser(partner)} />
    </>
  );
}
