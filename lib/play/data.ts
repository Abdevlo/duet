import "server-only";
import { all, one } from "@/lib/db";
import { getCheckins, getContext, getCycle } from "@/lib/data";
import { PHASES } from "@/lib/constants";
import { addDays } from "@/lib/dates";
import { CHALLENGES, QUESTIONS, QUIZZES, type Quiz } from "./content";
import { achievements, bestStreak, currentStreak, guessAccuracy, guessResult, intersect, pickForDate, quizScore, type Stats } from "./logic";

const FIRST_DAY = "0000-01-01";

export async function getStreaks() {
  const { me, partner, today } = await getContext();
  const checkins = await getCheckins(FIRST_DAY, today);
  const days = (userId: number) => new Set(checkins.filter((c) => c.userId === userId).map((c) => c.date));
  const mine = days(me.id), theirs = days(partner.id), both = intersect(mine, theirs);
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6)).map((date) => ({ date, mine: mine.has(date), theirs: theirs.has(date) }));
  return {
    mine: currentStreak(mine, today),
    theirs: currentStreak(theirs, today),
    couple: currentStreak(both, today),
    bestCouple: bestStreak(both),
    week,
  };
}

export async function getChallenge() {
  const { me, partner, today } = await getContext();
  const challenge = pickForDate(CHALLENGES, today);
  const rows = await all<{ user_id: number; note: string }>("SELECT user_id, note FROM challenge_completions WHERE date = ? AND challenge_id = ?", [today, challenge.id]);
  const find = (id: number) => rows.find((r) => r.user_id === id) ?? null;
  const mine = find(me.id), theirs = find(partner.id);
  return { challenge, mine: mine && { note: mine.note }, theirs: theirs && { note: theirs.note } };
}

export async function getQuestion() {
  const { me, partner, today } = await getContext();
  const question = pickForDate(QUESTIONS, today);
  const mine = (await one<{ answer: string }>("SELECT answer FROM question_answers WHERE user_id = ? AND date = ?", [me.id, today]))?.answer ?? null;
  const partnerRow = await one<{ n: number }>("SELECT COUNT(*) AS n FROM question_answers WHERE user_id = ? AND date = ?", [partner.id, today]);
  const partnerAnswered = !!partnerRow?.n;
  // The partner's words are only read once the viewer has answered.
  const theirs = mine !== null && partnerAnswered
    ? (await one<{ answer: string }>("SELECT answer FROM question_answers WHERE user_id = ? AND date = ?", [partner.id, today]))!.answer
    : null;
  return { question, mine, theirs, partnerAnswered };
}

/** Only dates the viewer answered, so unanswered partner answers can never leak. */
export async function getPastQuestions() {
  const { me, partner, today } = await getContext();
  const rows = await all<{ date: string; question_id: string; mine: string; theirs: string | null }>(
    `SELECT m.date, m.question_id, m.answer AS mine, t.answer AS theirs FROM question_answers m
     LEFT JOIN question_answers t ON t.date = m.date AND t.question_id = m.question_id AND t.user_id = ?
     WHERE m.user_id = ? AND m.date < ? ORDER BY m.date DESC LIMIT 120`,
    [partner.id, me.id, today],
  );
  return rows.map((r) => ({ date: r.date, question: QUESTIONS.find((x) => x.id === r.question_id)?.text ?? "A past question", mine: r.mine, theirs: r.theirs }));
}

export async function getMoodMatch() {
  const { me, partner, today } = await getContext();
  const guesses = await all<{ date: string; guess: number }>("SELECT date, guess FROM mood_guesses WHERE user_id = ? AND date <= ? ORDER BY date", [me.id, today]);
  const moods = new Map<string, number>();
  if (guesses.length) {
    for (const c of await getCheckins(guesses[0].date, today)) if (c.userId === partner.id && c.mood) moods.set(c.date, c.mood);
  }
  const scored = guesses.flatMap((g) => {
    const actual = moods.get(g.date);
    return actual ? [{ date: g.date, guess: g.guess, actual, result: guessResult(g.guess, actual) }] : [];
  });
  const todayGuess = guesses.find((g) => g.date === today)?.guess ?? null;
  return {
    guess: todayGuess,
    // Never exposed before the viewer has guessed.
    actual: todayGuess === null ? null : moods.get(today) ?? null,
    accuracy: guessAccuracy(scored.map((s) => s.result)),
    exact: scored.filter((s) => s.result === "exact").length,
    rounds: scored.length,
    recent: scored.slice(-10),
  };
}

export async function getSupport() {
  const { me, today } = await getContext();
  const { model } = await getCycle();
  if (!model.phase) return null;
  const phase = PHASES[model.phase];
  const rows = await all<{ user_id: number; action_id: string }>("SELECT user_id, action_id FROM support_actions WHERE date = ?", [today]);
  return {
    label: phase.label, color: phase.color, soft: phase.soft, blurb: phase.blurb,
    items: phase.support.map((s) => ({
      ...s,
      done: rows.some((r) => r.action_id === s.id && r.user_id === me.id),
      partnerDone: rows.some((r) => r.action_id === s.id && r.user_id !== me.id),
    })),
  };
}

type QuizRow = { user_id: number; quiz_id: string; self_answers: string; guess_answers: string };
export type QuizStatus = "new" | "yours" | "waiting" | "ready";

function parseAnswers(json: string, quiz: Quiz): number[] | null {
  try {
    const a: unknown = JSON.parse(json);
    return Array.isArray(a) && a.length === quiz.questions.length && a.every((n) => Number.isInteger(n)) ? (a as number[]) : null;
  } catch {
    return null;
  }
}

/** A row only counts while it still matches the quiz's current questions. */
function readRow(rows: QuizRow[], quiz: Quiz, userId: number) {
  const row = rows.find((r) => r.quiz_id === quiz.id && r.user_id === userId);
  if (!row) return null;
  const self = parseAnswers(row.self_answers, quiz), guess = parseAnswers(row.guess_answers, quiz);
  return self && guess ? { self, guess } : null;
}

const quizRows = () => all<QuizRow>("SELECT user_id, quiz_id, self_answers, guess_answers FROM quiz_answers");

export async function getQuizList() {
  const { me, partner } = await getContext();
  const rows = await quizRows();
  return QUIZZES.map((quiz) => {
    const mine = readRow(rows, quiz, me.id), theirs = readRow(rows, quiz, partner.id);
    const status: QuizStatus = mine && theirs ? "ready" : mine ? "waiting" : theirs ? "yours" : "new";
    return {
      id: quiz.id, title: quiz.title, emoji: quiz.emoji, blurb: quiz.blurb, tint: quiz.tint, total: quiz.questions.length, status,
      score: mine && theirs ? quizScore(mine.guess, theirs.self) : null,
    };
  });
}

/** `results` stays null until both have finished, so answers never leave the server early. */
export async function getQuizState(quiz: Quiz) {
  const { me, partner } = await getContext();
  const rows = await quizRows();
  const mine = readRow(rows, quiz, me.id), theirs = readRow(rows, quiz, partner.id);
  return { done: !!mine, partnerDone: !!theirs, results: mine && theirs ? { mine, theirs } : null };
}

export type Spin = { id: number; idea: string; done: boolean; mine: boolean; createdAt: number };

export async function getSpins(): Promise<Spin[]> {
  const { me } = await getContext();
  const rows = await all<{ id: number; user_id: number; idea: string; done: number; created_at: number }>(
    "SELECT id, user_id, idea, done, created_at FROM date_spins ORDER BY id DESC LIMIT 40",
  );
  return rows.map((r) => ({ id: r.id, idea: r.idea, done: !!r.done, mine: r.user_id === me.id, createdAt: r.created_at }));
}

export async function getAchievements() {
  const { me, partner, today } = await getContext();
  const checkins = await getCheckins(FIRST_DAY, today);
  const mineDays = new Set(checkins.filter((c) => c.userId === me.id).map((c) => c.date));
  const theirDays = new Set(checkins.filter((c) => c.userId === partner.id).map((c) => c.date));
  const counts = (await one<Pick<Stats, "challengesMine" | "challengesCouple" | "questionsMine" | "questionsBoth" | "datesDone" | "notesSent" | "appreciationsSent" | "supportActions">>(
    `SELECT
      (SELECT COUNT(*) FROM challenge_completions WHERE user_id = ?1) AS challengesMine,
      (SELECT COUNT(*) FROM challenge_completions) AS challengesCouple,
      (SELECT COUNT(*) FROM question_answers WHERE user_id = ?1) AS questionsMine,
      (SELECT COUNT(*) FROM question_answers a JOIN question_answers b ON a.date = b.date AND b.user_id = ?2 WHERE a.user_id = ?1) AS questionsBoth,
      (SELECT COUNT(*) FROM date_spins WHERE done = 1) AS datesDone,
      (SELECT COUNT(*) FROM messages WHERE from_user = ?1 AND kind = 'note') AS notesSent,
      (SELECT COUNT(*) FROM messages WHERE from_user = ?1 AND kind = 'appreciation') AS appreciationsSent,
      (SELECT COUNT(*) FROM support_actions) AS supportActions`,
    [me.id, partner.id],
  ))!;
  const quizzes = await getQuizList();
  const together = quizzes.filter((q) => q.score !== null);
  return achievements({
    ...counts,
    checkins: mineDays.size,
    bestMine: bestStreak(mineDays),
    bestCouple: bestStreak(intersect(mineDays, theirDays)),
    exactGuesses: (await getMoodMatch()).exact,
    quizzesBoth: together.length,
    quizCount: quizzes.length,
    bestQuizPercent: Math.max(0, ...together.map((q) => Math.round((q.score! / q.total) * 100))),
  });
}
