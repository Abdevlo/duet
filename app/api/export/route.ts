import { all } from "@/lib/db";
import { getCheckins, getContext } from "@/lib/data";

export const dynamic = "force-dynamic";

/** Downloads only the signed-in user's own data (plus notes they received). Never password hashes or push keys. */
export async function GET() {
  const { me, today } = await getContext();
  const mine = (sql: string) => all<Record<string, unknown>>(sql, [me.id]);
  const [checkins, messages, reminders, reminderDone, questionAnswers, challenges, moodGuesses, quizzes, supportActions, dateSpins, periods] = await Promise.all([
    getCheckins("0000-01-01", "9999-12-31").then((rows) => rows.filter((c) => c.userId === me.id)),
    all("SELECT * FROM messages WHERE from_user = ? OR to_user = ? ORDER BY created_at", [me.id, me.id]),
    mine("SELECT title, note, audience, repeat, date, time, offset_days, enabled, created_at, id FROM reminders WHERE owner_id = ? ORDER BY id"),
    mine("SELECT reminder_id, date FROM reminder_done WHERE user_id = ? ORDER BY date"),
    mine("SELECT date, question_id, answer FROM question_answers WHERE user_id = ? ORDER BY date"),
    mine("SELECT date, challenge_id, note FROM challenge_completions WHERE user_id = ? ORDER BY date"),
    mine("SELECT date, guess FROM mood_guesses WHERE user_id = ? ORDER BY date"),
    mine("SELECT quiz_id, self_answers, guess_answers, completed_at FROM quiz_answers WHERE user_id = ? ORDER BY completed_at"),
    mine("SELECT date, action_id FROM support_actions WHERE user_id = ? ORDER BY date"),
    mine("SELECT idea, done, created_at FROM date_spins WHERE user_id = ? ORDER BY created_at"),
    me.role === "her" ? all("SELECT start_date, end_date, note FROM periods ORDER BY start_date") : Promise.resolve(undefined),
  ]);

  const data = {
    exportedAt: new Date().toISOString(),
    profile: { role: me.role, username: me.username, name: me.name, preferences: me.prefs },
    periods, checkins, messages, reminders, reminderDone, questionAnswers, challenges, moodGuesses, quizzes, supportActions, dateSpins,
  };
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="duet-${me.role}-${today}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
