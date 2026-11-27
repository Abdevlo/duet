import type { Phase } from "./cycle";

export type Role = "her" | "him";

export const MOODS = [
  { value: 1, label: "Rough", color: "#e5586d" },
  { value: 2, label: "Low", color: "#a78bda" },
  { value: 3, label: "Okay", color: "#f2b84b" },
  { value: 4, label: "Good", color: "#5cc2a6" },
  { value: 5, label: "Radiant", color: "#ff8a5c" },
] as const;

export const MOOD_TIMES = [
  { id: "morning", label: "Morning" },
  { id: "night", label: "Night" },
] as const;
export type MoodTime = (typeof MOOD_TIMES)[number]["id"];
/** Index into MOOD_TIMES for an hour of the day (0-23). */
export const moodTimeAt = (hour: number) => (hour < 17 ? 0 : 1);

export const SYMPTOMS = [
  { id: "cramps", label: "Cramps", emoji: "🌀" },
  { id: "headache", label: "Headache", emoji: "🤕" },
  { id: "bloating", label: "Bloating", emoji: "🎈" },
  { id: "tender", label: "Tender breasts", emoji: "🌸" },
  { id: "backache", label: "Backache", emoji: "🦴" },
  { id: "acne", label: "Acne", emoji: "✨" },
  { id: "nausea", label: "Nausea", emoji: "🤢" },
  { id: "fatigue", label: "Fatigue", emoji: "🥱" },
  { id: "irritable", label: "Irritability", emoji: "⚡" },
  { id: "anxious", label: "Anxiety", emoji: "🌪️" },
  { id: "weepy", label: "Tearful", emoji: "💧" },
  { id: "focus", label: "Brain fog", emoji: "🌫️" },
] as const;

export const CRAVINGS = [
  { id: "chocolate", label: "Chocolate", emoji: "🍫" },
  { id: "salty", label: "Salty", emoji: "🍟" },
  { id: "sweet", label: "Sweet", emoji: "🍩" },
  { id: "carbs", label: "Carbs", emoji: "🍝" },
  { id: "warm", label: "Warm drinks", emoji: "☕" },
  { id: "fresh", label: "Fresh fruit", emoji: "🍓" },
] as const;

export const FLOW = ["None", "Spotting", "Light", "Medium", "Heavy"] as const; // index = stored value

export const SUPPORT_NEEDS = [
  { id: "hugs", label: "Hugs", emoji: "🤗" },
  { id: "space", label: "Some space", emoji: "🌿" },
  { id: "talk", label: "A good talk", emoji: "💬" },
  { id: "food", label: "Food & snacks", emoji: "🍜" },
  { id: "chores", label: "Help with chores", emoji: "🧺" },
  { id: "reassure", label: "Reassurance", emoji: "💗" },
  { id: "fun", label: "Distraction & fun", emoji: "🎲" },
  { id: "rest", label: "Quiet rest", emoji: "🛌" },
] as const;

/** His "how I can support her today" offers. */
export const SUPPORT_OFFERS = [
  { id: "cook", label: "Cook for her", emoji: "🍳" },
  { id: "chores", label: "Take a chore", emoji: "🧺" },
  { id: "listen", label: "Listen fully", emoji: "👂" },
  { id: "comfort", label: "Comfort kit", emoji: "🧸" },
  { id: "plan", label: "Plan something", emoji: "🗓️" },
  { id: "space", label: "Give space", emoji: "🌿" },
  { id: "affection", label: "Extra affection", emoji: "💞" },
] as const;

export const PHASES: Record<Phase, {
  label: string; color: string; soft: string; blurb: string; forHer: string; forHim: string;
  support: { id: string; title: string; detail: string; emoji: string }[];
}> = {
  menstrual: {
    label: "Menstrual", color: "#e5586d", soft: "var(--soft-menstrual, #fde3e6)",
    blurb: "A time to slow down and be gentle.",
    forHer: "Rest is productive today. Warmth, hydration and iron-rich food can help.",
    forHim: "She may be low on energy or in pain. Comfort beats grand gestures.",
    support: [
      { id: "heat", title: "Bring a heat pack", detail: "Warm it up before she asks.", emoji: "🔥" },
      { id: "dinner", title: "Handle dinner", detail: "Something warm and easy.", emoji: "🍲" },
      { id: "drink", title: "Make a warm drink", detail: "Tea or cocoa, delivered.", emoji: "☕" },
      { id: "cosy", title: "Plan a cosy night", detail: "Blanket, film, no plans.", emoji: "🛋️" },
    ],
  },
  follicular: {
    label: "Follicular", color: "#3fae92", soft: "var(--soft-follicular, #dcf3ec)",
    blurb: "Energy is often on the rise.",
    forHer: "A good window for new things, harder workouts and big plans.",
    forHim: "Often a bright, curious stretch. Say yes to trying something new.",
    support: [
      { id: "new", title: "Try something new", detail: "A class, a walk, a recipe.", emoji: "🧭" },
      { id: "date", title: "Book a date", detail: "Make a plan to look forward to.", emoji: "🎟️" },
      { id: "move", title: "Move together", detail: "Run, dance or cycle.", emoji: "🚴" },
      { id: "dream", title: "Talk about plans", detail: "Trips, goals, someday ideas.", emoji: "🗺️" },
    ],
  },
  ovulatory: {
    label: "Fertile window", color: "#e69b28", soft: "var(--soft-ovulatory, #fdf0d5)",
    blurb: "Estimated fertile days. Estimates are not contraception.",
    forHer: "Many people feel social and confident around now.",
    forHim: "A lovely time for quality time and honest compliments.",
    support: [
      { id: "compliment", title: "Give a real compliment", detail: "Specific beats generic.", emoji: "💐" },
      { id: "out", title: "Go out together", detail: "Dinner, music, friends.", emoji: "🎶" },
      { id: "photo", title: "Make a memory", detail: "Take a photo of you two.", emoji: "📸" },
      { id: "talkf", title: "Check in on plans", detail: "Be on the same page about intimacy.", emoji: "💬" },
    ],
  },
  luteal: {
    label: "Luteal", color: "#8f6fd1", soft: "var(--soft-luteal, #ece5fa)",
    blurb: "A steadier, more inward stretch.",
    forHer: "Regular meals and sleep can soften what comes next.",
    forHim: "Keep things calm and dependable. Small help goes far.",
    support: [
      { id: "tidy", title: "Tidy one thing", detail: "Remove a small stressor.", emoji: "🧹" },
      { id: "snack", title: "Stock good snacks", detail: "Her favourites, ready.", emoji: "🥨" },
      { id: "walk", title: "Take a slow walk", detail: "Fresh air, no agenda.", emoji: "🌳" },
      { id: "sleep", title: "Protect her sleep", detail: "Early night, screens down.", emoji: "🌙" },
    ],
  },
  pms: {
    label: "PMS window", color: "#b04a8b", soft: "var(--soft-pms, #f6e0ef)",
    blurb: "Feelings can run closer to the surface.",
    forHer: "Be kind to yourself. Cravings and big feelings are common.",
    forHim: "Lead with patience. Listen before you try to fix.",
    support: [
      { id: "listenp", title: "Listen, don't fix", detail: "Ask: comfort or solutions?", emoji: "👂" },
      { id: "treat", title: "Surprise treat", detail: "Match today's craving.", emoji: "🍫" },
      { id: "note", title: "Leave a love note", detail: "Remind her she's adored.", emoji: "💌" },
      { id: "kit", title: "Prep a comfort kit", detail: "Supplies and heat pack ready.", emoji: "🧸" },
    ],
  },
};

export const ACCENTS = { rose: "#e4577a", coral: "#f0714f", plum: "#8b4fb3", ocean: "#3d7fc4", forest: "#2f8f6f" } as const;
export type Accent = keyof typeof ACCENTS;
