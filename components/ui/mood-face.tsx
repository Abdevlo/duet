import { MOOD_TIMES, MOODS, type Role } from "@/lib/constants";
import type { CheckinData } from "@/lib/types";

/** A mood value 1-5 (null = not logged). `who` is the person feeling it: each has their own sticker faces. */
export function MoodFace({ value, who, size = 40, className = "" }: { value: number | null | undefined; who: Role; size?: number; className?: string }) {
  const mood = MOODS.find((m) => m.value === value);
  return (
    <img src={`/icon-mood-${who}-${mood?.value ?? 3}.png`} alt={mood ? `Mood: ${mood.label}` : "No mood logged"} width={size} height={size}
      style={{ width: size, height: size }} className={`shrink-0 object-contain ${mood ? "" : "opacity-30 grayscale"} ${className}`} />
  );
}

/** Morning, afternoon and night side by side. Renders nothing until one of them is logged. */
export function MoodTimes({ moods, who }: { moods: CheckinData["moods"]; who: Role }) {
  if (!moods) return null;
  return (
    <ul className="grid grid-cols-3 gap-2">
      {MOOD_TIMES.map((t) => (
        <li key={t.id} className="flex flex-col items-center gap-1">
          <MoodFace who={who} value={moods[t.id]} size={40} />
          <span className="text-xs font-medium text-muted">{t.label}</span>
        </li>
      ))}
    </ul>
  );
}
