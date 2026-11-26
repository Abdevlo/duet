import type { CycleModel } from "@/lib/cycle";
import { formatDate } from "@/lib/dates";
import { isFor, nextOccurrence } from "@/lib/reminders";
import type { Role } from "@/lib/constants";
import type { Reminder } from "@/lib/types";

export type Audience = Reminder["audience"];
export type Repeat = Reminder["repeat"];
export type Draft = { title: string; note: string; audience: Audience; repeat: Repeat; date: string; time: string; offsetDays: number };

/** Client-safe shape of a reminder, relative to the viewer. */
export type ReminderView = Omit<Draft, "date"> & { id: number; date: string | null; enabled: boolean; mine: boolean; forMe: boolean };

export const toView = (r: Reminder, userId: number): ReminderView => ({
  id: r.id, title: r.title, note: r.note, audience: r.audience, repeat: r.repeat, date: r.date, time: r.time,
  offsetDays: r.offset_days, enabled: !!r.enabled, mine: r.owner_id === userId, forMe: isFor(r, userId),
});

export const occursOn = (r: Reminder, date: string, cycle: CycleModel) => nextOccurrence(r, date, cycle) === date;

export const isCycleRepeat = (repeat: Repeat) => repeat === "before_period" || repeat === "ovulation";

export const REPEATS: { value: Repeat; label: string; color: string }[] = [
  { value: "once", label: "Once", color: "#3d7fc4" },
  { value: "daily", label: "Daily", color: "#e69b28" },
  { value: "weekly", label: "Weekly", color: "#3fae92" },
  { value: "monthly", label: "Monthly", color: "#8f6fd1" },
  { value: "before_period", label: "Before period", color: "#e5586d" },
  { value: "ovulation", label: "Ovulation", color: "#b04a8b" },
];
export const repeatColor = (repeat: Repeat) => REPEATS.find((r) => r.value === repeat)!.color;

const days = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

export function describeSchedule(r: Pick<ReminderView, "repeat" | "date" | "time" | "offsetDays">) {
  const at = ` at ${r.time}`;
  switch (r.repeat) {
    case "once": return (r.date ? formatDate(r.date, { day: "numeric", month: "short", year: "numeric" }) : "Once") + at;
    case "daily": return `Every day${at}`;
    case "weekly": return `Every ${r.date ? formatDate(r.date, { weekday: "long" }) : "week"}${at}`;
    case "monthly": return `Monthly on day ${Number(r.date?.slice(8) ?? 1)}${at}`;
    case "before_period": return (r.offsetDays ? `${days(r.offsetDays)} before period` : "Period due day") + at;
    case "ovulation": return (r.offsetDays ? `${days(r.offsetDays)} before ovulation` : "Estimated ovulation day") + at;
  }
}

export function audienceLabel(r: Pick<ReminderView, "audience" | "mine">, partnerName: string) {
  if (r.audience === "both") return r.mine ? "Both of you" : `Both · from ${partnerName}`;
  if (!r.mine) return `From ${partnerName}`;
  return r.audience === "me" ? "Just you" : `For ${partnerName}`;
}

type Template = { emoji: string } & Omit<Draft, "date">;
const t = (emoji: string, title: string, repeat: Repeat, time: string, audience: Audience = "me", offsetDays = 0, note = ""): Template =>
  ({ emoji, title, repeat, time, audience, offsetDays, note });

export const TEMPLATES: Record<Role, Template[]> = {
  her: [
    t("💊", "Take my vitamins", "daily", "09:00"),
    t("🎒", "Pack period supplies", "before_period", "18:00", "me", 2),
    t("🫶", "Be extra gentle with me", "before_period", "09:00", "partner", 3, "My period is likely close."),
    t("💧", "Drink some water", "daily", "14:00"),
    t("🌙", "Date night", "weekly", "19:00", "both"),
    t("✨", "Fertile window check", "ovulation", "09:00", "me", 2, "Estimate only, not contraception."),
  ],
  him: [
    t("🍫", "Stock her favourites", "before_period", "17:00", "me", 3),
    t("🔥", "Have the heat pack ready", "before_period", "18:00", "me", 1),
    t("💌", "Send her a love note", "weekly", "12:00"),
    t("🌙", "Date night", "weekly", "19:00", "both"),
    t("💐", "Plan a small surprise", "monthly", "10:00"),
    t("💧", "Water break, both of us", "daily", "14:00", "both"),
  ],
};
