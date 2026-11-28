import type { Accent, MoodTime, Role } from "./constants";

export type Prefs = {
  accent: Accent;
  timezone: string;
  weekStartsMonday: boolean;
  /** privacy: what the partner may see from my check-ins */
  shareDetails: boolean; // symptoms, flow, cravings, pain, sleep, stress etc.
  shareNotes: boolean;
  /** him only: what he calls her in the daily message; empty means her name */
  petName: string;
  /** her only */
  defaultCycle: number;
  defaultPeriod: number;
  lutealLength: number;
  pushEnabled: boolean;
};

export const DEFAULT_PREFS: Prefs = {
  accent: "rose", timezone: "UTC", weekStartsMonday: true,
  shareDetails: true, shareNotes: true, petName: "", defaultCycle: 28, defaultPeriod: 5, lutealLength: 14, pushEnabled: false,
};

export type User = { id: number; role: Role; username: string; name: string; prefs: Prefs };
/** Safe to hand to client components. */
export type PublicUser = { id: number; role: Role; name: string };

export type CheckinData = {
  moods?: Partial<Record<MoodTime, number>>; // 1-5 each; Checkin.mood is their rounded average
  symptoms?: string[];
  flow?: number; // 0-4 (her)
  pain?: number; // 0-10 (her)
  sleepHours?: number; // 0-14
  sleepQuality?: number; // 1-5
  cravings?: string[]; // her
  wellbeing?: number; // 1-5 (her)
  needs?: string[]; // her: SUPPORT_NEEDS ids
  stress?: number; // 1-5 (him)
  relationship?: number; // 1-5 (him)
  offers?: string[]; // him: SUPPORT_OFFERS ids
  supportText?: string; // him: how I can support
};

export type Checkin = {
  userId: number;
  date: string;
  mood: number | null; // 1-5
  energy: number | null; // 1-5
  data: CheckinData;
  note: string;
  privateNote: string; // only ever populated for the author
  updatedAt: number;
};

export type Message = {
  id: number; from_user: number; to_user: number; kind: "note" | "encouragement" | "reminder" | "appreciation";
  body: string; emoji: string; created_at: number; read_at: number | null; reaction: string | null;
};

export type Reminder = {
  id: number; owner_id: number; title: string; note: string; audience: "me" | "partner" | "both";
  repeat: "once" | "daily" | "weekly" | "monthly" | "before_period" | "ovulation";
  date: string | null; time: string; offset_days: number; enabled: number; last_pushed: string | null; created_at: number;
};
