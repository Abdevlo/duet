import type { Message } from "@/lib/types";

export type Kind = Message["kind"];

export const KINDS: Record<Kind, { label: string; emoji: string; tint: string; templates: string[] }> = {
  note: {
    label: "Note", emoji: "💌", tint: "bg-peach",
    templates: ["Thinking about you right now.", "I miss your face.", "Can't wait to see you tonight.", "You're my favourite person."],
  },
  encouragement: {
    label: "Cheer", emoji: "💪", tint: "bg-mint",
    templates: ["You've got this. I believe in you.", "So proud of how hard you're trying.", "One step at a time. I'm right here.", "Whatever happens, I'm on your side."],
  },
  reminder: {
    label: "Nudge", emoji: "🔔", tint: "bg-sun",
    templates: ["Drink some water, please.", "Don't forget to eat something good.", "Take a little break. You've earned it.", "Early night tonight?"],
  },
  appreciation: {
    label: "Thanks", emoji: "🌟", tint: "bg-lilac",
    templates: ["Thank you for looking after me.", "I love how you make me laugh.", "I noticed what you did today. Thank you.", "Thank you for being so patient with me."],
  },
};

export const KIND_IDS = Object.keys(KINDS) as [Kind, ...Kind[]];
export const STICKERS = ["💌", "💖", "🥰", "😘", "🌷", "🌟", "💪", "🔔", "☕", "🍫", "🧸", "🌙", "🎉", "🫶", "🎤", "🎂"];
export const REACTIONS = ["❤️", "🥰", "😂", "🥹", "🔥"];
