/** DEVELOPMENT ONLY: wipes the database and fills it with realistic sample data. */
import { makeClient, migrate, type InArgs } from "../lib/db-client";
import { addDays, todayIn } from "../lib/dates";
import { CRAVINGS, SUPPORT_NEEDS, SUPPORT_OFFERS } from "../lib/constants";
import { ensureAccounts } from "./accounts";
import { CHALLENGES, QUESTIONS } from "../lib/play/content";
import { pickForDate } from "../lib/play/logic";

const url = process.env.TURSO_DATABASE_URL || "file:local.db";
if (!url.startsWith("file:") && !process.argv.includes("--force")) {
  console.error("Refusing to wipe a remote database. Use `bun run db:setup` for production.");
  process.exit(1);
}

const client = makeClient();
await migrate(client);
for (const t of ["sessions", "login_attempts", "periods", "checkins", "messages", "reminder_done", "reminders", "push_subscriptions",
  "question_answers", "challenge_completions", "mood_guesses", "quiz_answers", "support_actions", "date_spins", "users"]) {
  await client.execute(`DELETE FROM ${t}`);
}
const passwords = { him: process.env.HIM_PASSWORD || "duet-him-123", her: process.env.HER_PASSWORD || "duet-her-123" };
await ensureAccounts(client, passwords);
const users = (await client.execute("SELECT id, role FROM users")).rows;
const her = Number(users.find((u) => u.role === "her")!.id);
const him = Number(users.find((u) => u.role === "him")!.id);

const exec = (sql: string, args: InArgs) => client.execute({ sql, args });
const today = todayIn(process.env.APP_TIMEZONE || "Europe/London");
const ago = (n: number) => addDays(today, -n);

let n = 42; // deterministic pseudo-random
const rand = () => (n = (n * 48271) % 2147483647) / 2147483647;
const int = (a: number, b: number) => a + Math.floor(rand() * (b - a + 1));
const pick = <T,>(xs: readonly T[], k: number) => [...xs].sort(() => rand() - 0.5).slice(0, k);
const clamp = (v: number) => Math.max(1, Math.min(5, v));

// Eight cycles; the latest started 19 days ago.
const lengths = [29, 27, 28, 30, 28, 29, 27];
let start = ago(19 + lengths.reduce((a, b) => a + b, 0));
const starts: string[] = [start];
for (const l of lengths) starts.push((start = addDays(start, l)));
for (const s of starts) {
  await exec("INSERT INTO periods (start_date, end_date, note, created_at) VALUES (?,?,?,?)", [s, addDays(s, int(3, 5)), "", Date.now()]);
}

const herNotes = ["Slept badly but the morning walk helped.", "Really good day at work!", "Crampy and cosy.", "Missed you today.", "Feeling creative."];
const himNotes = ["Long meetings, glad to be home.", "Great gym session.", "Thinking about our weekend trip.", "A bit stressed, nothing major.", "You made me laugh today."];

for (let back = 60; back >= 0; back--) {
  const date = ago(back);
  const cycleStart = [...starts].reverse().find((s) => s <= date) ?? starts[0];
  const day = Math.round((Date.parse(date) - Date.parse(cycleStart)) / 86_400_000) + 1;
  const period = day <= 4, pms = day >= 24;
  // Today: only he has checked in, so she can try the check-in flow.
  if (back > 0 && rand() < 0.93) {
    const data = {
      symptoms: period ? pick(["cramps", "fatigue", "backache", "headache", "bloating"], int(1, 3)) : pms ? pick(["irritable", "bloating", "tender", "weepy", "acne"], int(1, 3)) : rand() < 0.25 ? pick(["headache", "fatigue", "focus"], 1) : [],
      flow: period ? [3, 4, 3, 2][day - 1] ?? 2 : 0,
      pain: period ? int(3, 7) : pms ? int(1, 4) : int(0, 1),
      sleepHours: int(11, 17) / 2, sleepQuality: clamp(period || pms ? int(2, 4) : int(3, 5)),
      cravings: period || pms ? pick(CRAVINGS.map((c) => c.id), int(1, 2)) : [],
      wellbeing: clamp(period ? int(2, 3) : int(3, 5)),
      needs: pick(SUPPORT_NEEDS.map((s) => s.id), int(1, 2)),
    };
    const mood = clamp(period ? int(2, 3) : pms ? int(2, 4) : int(3, 5));
    await exec("INSERT INTO checkins (user_id,date,mood,energy,data,note,private_note,updated_at) VALUES (?,?,?,?,?,?,?,?)",
      [her, date, mood, clamp(period ? int(1, 3) : int(3, 5)), JSON.stringify(data), rand() < 0.3 ? pick(herNotes, 1)[0] : "", "", Date.parse(date) + 72_000_000]);
  }
  if (rand() < 0.9) {
    const data = { stress: int(1, 4), relationship: int(3, 5), sleepHours: int(12, 16) / 2, offers: pick(SUPPORT_OFFERS.map((s) => s.id), int(1, 2)), supportText: rand() < 0.2 ? "I can pick up dinner tonight." : "" };
    await exec("INSERT INTO checkins (user_id,date,mood,energy,data,note,private_note,updated_at) VALUES (?,?,?,?,?,?,?,?)",
      [him, date, int(3, 5), int(2, 5), JSON.stringify(data), rand() < 0.25 ? pick(himNotes, 1)[0] : "", "", Date.parse(date) + 70_000_000]);
  }
}

const now = Date.now(), HOUR = 3_600_000;
const messages: [number, number, string, string, string, number, boolean][] = [
  [him, her, "note", "Can't stop thinking about last night's terrible karaoke. Encore soon?", "🎤", 70, true],
  [her, him, "appreciation", "Thank you for making coffee before my early meeting.", "☕", 50, true],
  [him, her, "appreciation", "I love how you make strangers feel welcome.", "🌟", 30, true],
  [her, him, "reminder", "Don't forget your mum's birthday call!", "🎂", 20, true],
  [him, her, "encouragement", "You've got this presentation. So proud of you.", "💪", 3, false],
  [her, him, "note", "Home by 7. I'm claiming the cosy blanket.", "🧸", 2, false],
];
for (const [from, to, kind, body, emoji, hours, read] of messages) {
  await exec("INSERT INTO messages (from_user,to_user,kind,body,emoji,created_at,read_at) VALUES (?,?,?,?,?,?,?)",
    [from, to, kind, body, emoji, now - hours * HOUR, read ? now - (hours - 1) * HOUR : null]);
}

const reminders: [number, string, string, string, string, string | null, string, number][] = [
  [her, "Take iron supplement", "With breakfast", "me", "daily", today, "08:30", 0],
  [her, "Pack period supplies", "", "me", "before_period", null, "09:00", 2],
  [him, "Stock up on chocolate", "The dark one with sea salt", "me", "before_period", null, "17:00", 3],
  [him, "Date night", "Phones away", "both", "weekly", addDays(today, 2), "19:30", 0],
  [her, "Drink some water", "", "both", "daily", today, "15:00", 0],
];
for (const [owner, title, note, audience, repeat, date, time, offset] of reminders) {
  await exec("INSERT INTO reminders (owner_id,title,note,audience,repeat,date,time,offset_days,created_at) VALUES (?,?,?,?,?,?,?,?,?)",
    [owner, title, note, audience, repeat, date, time, offset, now]);
}

// Past games, so streaks, history and achievements have something to show. Today is left open.
const answers = ["That rainy Sunday we never left the sofa.", "Your pancakes, no contest.", "Somewhere by the sea.", "When you remembered the small thing.", "More slow mornings together."];
for (let back = 14; back >= 1; back--) {
  const date = ago(back);
  for (const user of [her, him]) {
    await exec("INSERT INTO question_answers (user_id,date,question_id,answer) VALUES (?,?,?,?)", [user, date, pickForDate(QUESTIONS, date).id, pick(answers, 1)[0]]);
    if (rand() < 0.75) await exec("INSERT INTO challenge_completions (user_id,date,challenge_id) VALUES (?,?,?)", [user, date, pickForDate(CHALLENGES, date).id]);
    if (rand() < 0.7) await exec("INSERT INTO mood_guesses (user_id,date,guess) VALUES (?,?,?)", [user, date, int(2, 5)]);
  }
}

console.log(`Seeded ${url}\n  Her: ${passwords.her === "duet-her-123" ? "duet-her-123" : "(from HER_PASSWORD)"}\n  Him: ${passwords.him === "duet-him-123" ? "duet-him-123" : "(from HIM_PASSWORD)"}`);
