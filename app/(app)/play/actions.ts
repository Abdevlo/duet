"use server";
import { z } from "zod";
import { action, UserError } from "@/lib/action";
import { getContext, getCycle } from "@/lib/data";
import { one, run } from "@/lib/db";
import { PHASES } from "@/lib/constants";
import { isISODate } from "@/lib/dates";
import { sendPush } from "@/lib/push";
import { CHALLENGES, DATE_IDEAS, getQuiz, QUESTIONS } from "@/lib/play/content";
import { pickForDate } from "@/lib/play/logic";

const date = z.string().refine(isISODate, "That date isn't valid.");
const id = z.number().int().positive();

/** Daily items can only be written for the current day. */
async function requireToday(d: string) {
  const ctx = await getContext();
  if (d !== ctx.today) throw new UserError("A new day has started. Refresh to see today's.");
  return ctx;
}

export async function completeChallenge(input: unknown) {
  return action(z.object({ date, note: z.string().trim().max(280, "Keep the note under 280 characters.") }), input, async (data, me) => {
    await requireToday(data.date);
    await run(
      `INSERT INTO challenge_completions (user_id, date, challenge_id, note) VALUES (?,?,?,?)
       ON CONFLICT(user_id, date) DO UPDATE SET challenge_id = excluded.challenge_id, note = excluded.note`,
      [me.id, data.date, pickForDate(CHALLENGES, data.date).id, data.note],
    );
  });
}

export async function undoChallenge(input: unknown) {
  return action(z.object({ date }), input, async (data, me) => {
    await requireToday(data.date);
    await run("DELETE FROM challenge_completions WHERE user_id = ? AND date = ?", [me.id, data.date]);
  });
}

export async function answerQuestion(input: unknown) {
  const schema = z.object({ date, answer: z.string().trim().min(1, "Write an answer first.").max(500, "Keep it under 500 characters.") });
  return action(schema, input, async (data, me) => {
    const { partner } = await requireToday(data.date);
    const res = await run("INSERT OR IGNORE INTO question_answers (user_id, date, question_id, answer) VALUES (?,?,?,?)", [
      me.id, data.date, pickForDate(QUESTIONS, data.date).id, data.answer,
    ]);
    if (!res.rowsAffected) throw new UserError("You've already answered today's question.");
    await sendPush(partner.id, { title: "Today's question", body: `${me.name} answered. Your turn to unlock it.`, url: "/play" });
  });
}

export async function guessMood(input: unknown) {
  return action(z.object({ date, guess: z.number().int().min(1).max(5) }), input, async (data, me) => {
    await requireToday(data.date);
    const res = await run("INSERT OR IGNORE INTO mood_guesses (user_id, date, guess) VALUES (?,?,?)", [me.id, data.date, data.guess]);
    if (!res.rowsAffected) throw new UserError("Your guess for today is already locked in.");
  });
}

export async function toggleSupport(input: unknown) {
  return action(z.object({ date, actionId: z.string().max(40), done: z.boolean() }), input, async (data, me) => {
    await requireToday(data.date);
    const { model } = await getCycle();
    if (!model.phase || !PHASES[model.phase].support.some((s) => s.id === data.actionId)) throw new UserError("That suggestion is no longer current.");
    await run(
      data.done
        ? "INSERT OR IGNORE INTO support_actions (user_id, date, action_id) VALUES (?,?,?)"
        : "DELETE FROM support_actions WHERE user_id = ? AND date = ? AND action_id = ?",
      [me.id, data.date, data.actionId],
    );
  });
}

export async function submitQuiz(input: unknown) {
  const answers = z.array(z.number().int().min(0).max(3)).max(20);
  return action(z.object({ quizId: z.string().max(40), self: answers, guess: answers }), input, async (data, me) => {
    const quiz = getQuiz(data.quizId);
    if (!quiz) throw new UserError("That quiz doesn't exist.");
    if (data.self.length !== quiz.questions.length || data.guess.length !== quiz.questions.length) throw new UserError("Answer every question first.");
    await run(
      `INSERT INTO quiz_answers (user_id, quiz_id, self_answers, guess_answers, completed_at) VALUES (?,?,?,?,?)
       ON CONFLICT(user_id, quiz_id) DO UPDATE SET self_answers = excluded.self_answers, guess_answers = excluded.guess_answers, completed_at = excluded.completed_at`,
      [me.id, quiz.id, JSON.stringify(data.self), JSON.stringify(data.guess), Date.now()],
    );
    const { partner } = await getContext();
    await sendPush(partner.id, { title: `${quiz.title} quiz`, body: `${me.name} finished the quiz.`, url: `/play/quizzes/${quiz.id}` });
  });
}

/** The server picks the winner; the client only animates towards it. */
export async function spinWheel(input: unknown) {
  return action(z.object({ category: z.enum(["home", "out", "adventure"]) }), input, async (data, me) => {
    const ideas = DATE_IDEAS[data.category];
    const index = crypto.getRandomValues(new Uint32Array(1))[0] % ideas.length;
    await run("INSERT INTO date_spins (user_id, idea, done, created_at) VALUES (?,?,0,?)", [me.id, ideas[index].title, Date.now()]);
    return { index };
  });
}

/** Date nights are shared, so either partner may tick one off. */
export async function setDateDone(input: unknown) {
  return action(z.object({ id, done: z.boolean() }), input, async (data) => {
    const res = await run("UPDATE date_spins SET done = ? WHERE id = ?", [data.done ? 1 : 0, data.id]);
    if (!res.rowsAffected) throw new UserError("That date night is gone.");
  });
}

export async function removeSpin(input: unknown) {
  return action(z.object({ id }), input, async (data, me) => {
    const row = await one<{ user_id: number }>("SELECT user_id FROM date_spins WHERE id = ?", [data.id]);
    if (!row) return;
    if (row.user_id !== me.id) throw new UserError("Only the person who spun it can remove it.");
    await run("DELETE FROM date_spins WHERE id = ? AND user_id = ?", [data.id, me.id]);
  });
}

export async function sendAppreciation(input: unknown) {
  const schema = z.object({ body: z.string().trim().min(1, "Write something kind first.").max(500, "Keep it under 500 characters.") });
  return action(schema, input, async (data, me) => {
    const { partner } = await getContext();
    await run("INSERT INTO messages (from_user, to_user, kind, body, emoji, created_at) VALUES (?,?,'appreciation',?,?,?)", [
      me.id, partner.id, data.body, "🌻", Date.now(),
    ]);
    await sendPush(partner.id, { title: `${me.name} appreciates you`, body: data.body, url: "/notes" });
  });
}
