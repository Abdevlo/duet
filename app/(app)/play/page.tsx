import { Glyph } from "@/components/ui/glyph";
import type { Metadata } from "next";
import Link from "next/link";
import { IconChevronRight } from "@tabler/icons-react";
import { AchievementGrid } from "@/components/play/achievements";
import { AppreciationCard } from "@/components/play/appreciation-card";
import { PlayCard } from "@/components/play/card";
import { ChallengeCard } from "@/components/play/challenge-card";
import { MoodMatch } from "@/components/play/mood-match";
import { QuestionCard } from "@/components/play/question-card";
import { StreakHero } from "@/components/play/streak-hero";
import { SupportCard } from "@/components/play/support-card";
import { EmptyState, PageHeader } from "@/components/ui/display";
import { getContext } from "@/lib/data";
import { formatDate } from "@/lib/dates";
import { ideaEmoji } from "@/lib/play/content";
import { getAchievements, getChallenge, getMoodMatch, getQuestion, getQuizList, getSpins, getStreaks, getSupport, type QuizStatus } from "@/lib/play/data";
import { publicUser } from "@/lib/users";

export const metadata: Metadata = { title: "Play" };

export default async function PlayPage() {
  const { me, partner, her, today } = await getContext();
  const [streaks, challenge, question, match, support, quizzes, spins, badges] = await Promise.all([
    getStreaks(), getChallenge(), getQuestion(), getMoodMatch(), getSupport(), getQuizList(), getSpins(), getAchievements(),
  ]);
  const status: Record<QuizStatus, string> = { new: "Start", yours: `${partner.name} is waiting`, waiting: `Waiting for ${partner.name}`, ready: "See results" };
  const unlocked = badges.filter((b) => b.unlocked).length;
  // Unlocked first, then the ones closest to unlocking.
  const preview = [...badges].sort((a, b) => Number(b.unlocked) - Number(a.unlocked) || b.value / b.target - a.value / a.target).slice(0, 6);
  const nextDate = spins.find((s) => !s.done);

  return (
    <>
      <PageHeader eyebrow={formatDate(today, { weekday: "long", day: "numeric", month: "long" })} title="Play" />
      <div className="space-y-5">
        <StreakHero streaks={streaks} me={publicUser(me)} partner={publicUser(partner)} />

        <div className="grid gap-5 md:grid-cols-2">
          <ChallengeCard key={`c-${today}`} date={today} {...challenge} partnerName={partner.name} />
          <QuestionCard key={`q-${today}`} date={today} question={question.question.text} mine={question.mine} theirs={question.theirs}
            partnerAnswered={question.partnerAnswered} partnerName={partner.name} />
          <MoodMatch key={`m-${today}`} date={today} match={match} partnerName={partner.name} partnerRole={partner.role} />
          {support ? (
            <SupportCard date={today} support={support} isHer={me.id === her.id} herName={her.name} partnerName={partner.name} />
          ) : (
            <PlayCard emoji="🫶" tint="bg-mint" title="Little support">
              <EmptyState emoji="🗓️" title="No cycle data yet" action={<Link href="/calendar" className="font-medium text-accent">Open calendar</Link>}>
                Once a period is logged, ideas for the current phase appear here.
              </EmptyState>
            </PlayCard>
          )}
        </div>

        <Link href="/play/date-night" className="animate-rise group flex items-center gap-4 rounded-4xl bg-gradient-to-r from-peach via-sun to-lilac p-5 transition active:scale-[0.98] sm:p-6">
          <span aria-hidden className="grid size-16 shrink-0 place-items-center rounded-full border-4 border-white text-3xl text-[#3b1f4a] transition duration-700 group-hover:rotate-180"
            style={{ background: "conic-gradient(#ffd9c7 0 25%, #ece5fa 0 50%, #dcf3ec 0 75%, #fdf0d5 0)" }}><Glyph name="🎡" /></span>
          <span className="min-w-0 flex-1">
            <span className="font-display block text-sm">Date night wheel</span>
            <span className="block text-sm text-muted">{nextDate ? `Up next: ${ideaEmoji(nextDate.idea)} ${nextDate.idea}` : "Can't decide? Let the wheel pick."}</span>
          </span>
          <IconChevronRight aria-hidden className="shrink-0 transition group-hover:translate-x-1" />
        </Link>

        <section aria-labelledby="quizzes-title">
          <h2 id="quizzes-title" className="mb-3 text-base">Quizzes</h2>
          <ul className="no-scrollbar -mx-4 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {quizzes.map((q) => (
              <li key={q.id} className="w-44 shrink-0 snap-start sm:w-auto">
                <Link href={`/play/quizzes/${q.id}`} className={`flex h-full flex-col rounded-4xl p-4 transition hover:-translate-y-1 active:scale-95 ${q.tint}`}>
                  <span aria-hidden className="text-4xl"><Glyph name={q.emoji} /></span>
                  <span className="font-display mt-2 text-sm">{q.title}</span>
                  <span className="mb-3 text-sm text-muted">{q.blurb}</span>
                  <span className="mt-auto rounded-full bg-white/80 px-3 py-1.5 text-center text-xs font-semibold">
                    {q.score === null ? status[q.status] : `${q.score}/${q.total} · ${status[q.status]}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <AppreciationCard partnerName={partner.name} />

        <section className="panel" aria-labelledby="achievements-title">
          <header className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 id="achievements-title" className="text-sm">Achievements</h2>
              <p className="text-sm text-muted">{unlocked} of {badges.length} unlocked</p>
            </div>
            <Link href="/play/achievements" className="rounded-full px-3 py-2 text-sm font-medium text-accent hover:bg-accent/10">See all</Link>
          </header>
          <AchievementGrid items={preview} />
        </section>
      </div>
    </>
  );
}
