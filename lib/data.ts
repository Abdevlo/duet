import "server-only";
import { cache } from "react";
import { all, one } from "./db";
import { requireUser } from "./auth";
import { buildCycle, type CycleModel, type Period } from "./cycle";
import { todayIn } from "./dates";
import { parseUser, type UserRow } from "./users";
import type { Checkin, CheckinData, Message, Reminder, User } from "./types";

export type Context = { me: User; partner: User; her: User; him: User; today: string };

/** The signed-in couple. `today` is in the viewer's timezone. */
export const getContext = cache(async (): Promise<Context> => {
  const me = await requireUser();
  const users = (await all<UserRow>("SELECT id, role, username, name, prefs FROM users")).map(parseUser);
  const partner = users.find((u) => u.id !== me.id);
  if (!partner) throw new Error("Both accounts must exist. Run `bun run db:setup`.");
  const her = me.role === "her" ? me : partner;
  const him = me.role === "him" ? me : partner;
  return { me, partner, her, him, today: todayIn(me.prefs.timezone) };
});

export const getCycle = cache(async (): Promise<{ periods: Period[]; model: CycleModel }> => {
  const { her, me, today } = await getContext();
  let periods = await all<Period>("SELECT id, start_date, end_date, note FROM periods ORDER BY start_date");
  // Her period notes respect her privacy setting.
  if (me.id !== her.id && !her.prefs.shareNotes) periods = periods.map((p) => ({ ...p, note: "" }));
  const model = buildCycle(periods, today, {
    defaultCycle: her.prefs.defaultCycle, defaultPeriod: her.prefs.defaultPeriod, lutealLength: her.prefs.lutealLength,
  });
  return { periods, model };
});

type CheckinRow = {
  user_id: number; date: string; mood: number | null; energy: number | null; data: string;
  note: string; private_note: string; updated_at: number;
};

/** Applies the author's privacy settings relative to the viewer. */
function redact(r: CheckinRow, viewer: User, author: User): Checkin {
  const mine = viewer.id === author.id;
  let data: CheckinData = {};
  try { data = JSON.parse(r.data); } catch { /* ignore corrupt rows */ }
  if (!mine && !author.prefs.shareDetails) {
    // Support needs / offers are meant for the partner, so they stay visible.
    data = { moods: data.moods, needs: data.needs, offers: data.offers, supportText: data.supportText };
  }
  return {
    userId: r.user_id, date: r.date, mood: r.mood, energy: r.energy, data,
    note: mine || author.prefs.shareNotes ? r.note : "",
    privateNote: mine ? r.private_note : "",
    updatedAt: r.updated_at,
  };
}

/** Check-ins of both partners in [from, to], newest first, privacy applied. ALWAYS read check-ins through this. */
export async function getCheckins(from: string, to: string): Promise<Checkin[]> {
  const { me, partner } = await getContext();
  const rows = await all<CheckinRow>("SELECT * FROM checkins WHERE date BETWEEN ? AND ? ORDER BY date DESC, user_id", [from, to]);
  return rows.map((r) => redact(r, me, r.user_id === me.id ? me : partner));
}

export async function getMessages(limit = 100): Promise<Message[]> {
  const { me } = await getContext();
  return all<Message>("SELECT * FROM messages WHERE from_user = ? OR to_user = ? ORDER BY created_at DESC, id DESC LIMIT ?", [me.id, me.id, limit]);
}

export async function getUnreadCount(): Promise<number> {
  const { me } = await getContext();
  return (await one<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE to_user = ? AND read_at IS NULL", [me.id]))?.n ?? 0;
}

/** Reminders the viewer is allowed to see: their own, plus partner's ones addressed to them or both. */
export async function getReminders(): Promise<Reminder[]> {
  const { me } = await getContext();
  return all<Reminder>("SELECT * FROM reminders WHERE owner_id = ? OR audience IN ('partner','both') ORDER BY time, id", [me.id]);
}

export async function getDoneReminderIds(date: string): Promise<Set<number>> {
  const { me } = await getContext();
  const rows = await all<{ reminder_id: number }>("SELECT reminder_id FROM reminder_done WHERE user_id = ? AND date = ?", [me.id, date]);
  return new Set(rows.map((r) => r.reminder_id));
}
