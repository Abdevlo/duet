import { addDays, diffDays, type ISODate } from "../dates";

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

/** Same item for everyone on a given date; walks the whole pool before repeating. */
export function pickForDate<T>(pool: readonly T[], date: ISODate): T {
  const n = pool.length;
  let step = Math.max(1, Math.floor(n * 0.618));
  while (gcd(step, n) !== 1) step++;
  const day = diffDays("2026-01-01", date);
  return pool[(((day * step) % n) + n) % n];
}

/** Consecutive days ending today. A not-yet-done today doesn't break the streak. */
export function currentStreak(dates: ReadonlySet<ISODate>, today: ISODate): number {
  let day = dates.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (dates.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

export function bestStreak(dates: ReadonlySet<ISODate>): number {
  let best = 0, run = 0, previous: ISODate | null = null;
  for (const d of [...dates].sort()) {
    run = previous && diffDays(previous, d) === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = d;
  }
  return best;
}

export const intersect = (a: ReadonlySet<ISODate>, b: ReadonlySet<ISODate>) => new Set([...a].filter((d) => b.has(d)));

/** How many of the partner's real answers were guessed. */
export const quizScore = (guesses: number[], actual: number[]) => actual.filter((a, i) => guesses[i] === a).length;

export type GuessResult = "exact" | "close" | "miss";
export function guessResult(guess: number, actual: number): GuessResult {
  const gap = Math.abs(guess - actual);
  return gap === 0 ? "exact" : gap === 1 ? "close" : "miss";
}

/** Exact = full point, one step off = half. Returns 0..100. */
export function guessAccuracy(results: GuessResult[]): number {
  if (!results.length) return 0;
  const points = results.reduce((sum, r) => sum + (r === "exact" ? 1 : r === "close" ? 0.5 : 0), 0);
  return Math.round((points / results.length) * 100);
}

/** Wheel segments run clockwise from the top; returns the next rotation that parks `index` under the pointer. */
export function wheelRotation(current: number, index: number, segments: number, turns = 5): number {
  const size = 360 / segments;
  const desired = 360 - (index * size + size / 2);
  const delta = (((desired - current) % 360) + 360) % 360;
  return current + turns * 360 + delta;
}

export type Stats = {
  checkins: number;
  bestMine: number;
  bestCouple: number;
  challengesMine: number;
  challengesCouple: number;
  questionsMine: number;
  questionsBoth: number;
  exactGuesses: number;
  quizzesBoth: number;
  quizCount: number;
  bestQuizPercent: number;
  datesDone: number;
  notesSent: number;
  appreciationsSent: number;
  supportActions: number;
};

type Definition = { id: string; title: string; detail: string; emoji: string; stat: keyof Stats; target: number | "quizCount" };

const DEFINITIONS: Definition[] = [
  { id: "first-checkin", title: "Hello, you", detail: "Complete your first check-in.", emoji: "👋", stat: "checkins", target: 1 },
  { id: "week-streak", title: "Seven suns", detail: "Check in 7 days in a row.", emoji: "☀️", stat: "bestMine", target: 7 },
  { id: "in-sync", title: "In sync", detail: "Both check in 3 days in a row.", emoji: "🔗", stat: "bestCouple", target: 3 },
  { id: "unbreakable", title: "Unbreakable", detail: "Both check in 14 days in a row.", emoji: "💎", stat: "bestCouple", target: 14 },
  { id: "first-challenge", title: "Game on", detail: "Finish your first daily challenge.", emoji: "🎯", stat: "challengesMine", target: 1 },
  { id: "challengers", title: "Dream team", detail: "20 challenges completed between you.", emoji: "🏆", stat: "challengesCouple", target: 20 },
  { id: "curious", title: "Open heart", detail: "Answer 10 daily questions.", emoji: "💗", stat: "questionsMine", target: 10 },
  { id: "open-book", title: "Open book", detail: "Both answer 15 of the same questions.", emoji: "📖", stat: "questionsBoth", target: 15 },
  { id: "mind-reader", title: "Mind reader", detail: "Guess their mood exactly 5 times.", emoji: "🔮", stat: "exactGuesses", target: 5 },
  { id: "quiz-duo", title: "Quiz duo", detail: "Finish a quiz together.", emoji: "🧩", stat: "quizzesBoth", target: 1 },
  { id: "know-it-all", title: "By heart", detail: "Score 80% or more on a quiz.", emoji: "🧠", stat: "bestQuizPercent", target: 80 },
  { id: "quiz-master", title: "Full set", detail: "Finish every quiz together.", emoji: "🎓", stat: "quizzesBoth", target: "quizCount" },
  { id: "first-date", title: "It's a date", detail: "Complete a spun date night.", emoji: "🌹", stat: "datesDone", target: 1 },
  { id: "adventurers", title: "Adventurers", detail: "Complete 5 date nights.", emoji: "🧭", stat: "datesDone", target: 5 },
  { id: "love-letters", title: "Love letters", detail: "Send 10 love notes.", emoji: "💌", stat: "notesSent", target: 10 },
  { id: "gratitude", title: "Grateful soul", detail: "Send 5 appreciations.", emoji: "🌻", stat: "appreciationsSent", target: 5 },
  { id: "caretaker", title: "Caretakers", detail: "10 support actions between you.", emoji: "🧸", stat: "supportActions", target: 10 },
];

export type Achievement = { id: string; title: string; detail: string; emoji: string; value: number; target: number; unlocked: boolean };

export function achievements(stats: Stats): Achievement[] {
  return DEFINITIONS.map(({ id, title, detail, emoji, stat, target }) => {
    const goal = target === "quizCount" ? stats.quizCount : target;
    const value = Math.min(stats[stat], goal);
    return { id, title, detail, emoji, value, target: goal, unlocked: value >= goal };
  });
}
