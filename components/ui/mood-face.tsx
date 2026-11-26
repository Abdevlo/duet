import { MOODS, type Role } from "@/lib/constants";

/** A mood value 1-5 (null = not logged). `who` is the person feeling it: each has their own sticker faces. */
export function MoodFace({ value, who, size = 40, className = "" }: { value: number | null | undefined; who: Role; size?: number; className?: string }) {
  const mood = MOODS.find((m) => m.value === value);
  return (
    <img src={`/icon-mood-${who}-${mood?.value ?? 3}.png`} alt={mood ? `Mood: ${mood.label}` : "No mood logged"} width={size} height={size}
      style={{ width: size, height: size }} className={`shrink-0 object-contain ${mood ? "" : "opacity-30 grayscale"} ${className}`} />
  );
}
