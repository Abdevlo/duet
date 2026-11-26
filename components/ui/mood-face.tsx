import { IconMoodCry, IconMoodEmpty, IconMoodHappy, IconMoodSad, IconMoodSmile, type Icon } from "@tabler/icons-react";
import { MOODS, type Role } from "@/lib/constants";

const FACES: Record<number, Icon> = { 1: IconMoodCry, 2: IconMoodSad, 3: IconMoodEmpty, 4: IconMoodSmile, 5: IconMoodHappy };

/** A mood value 1-5 (null = not logged). `who` is the person feeling it: she has her own sticker faces. */
export function MoodFace({ value, who, size = 40, className = "" }: { value: number | null | undefined; who: Role; size?: number; className?: string }) {
  const mood = MOODS.find((m) => m.value === value);
  const Face = mood ? FACES[mood.value] : IconMoodEmpty;
  if (who === "her") {
    return (
      <img src={`/icon-mood-her-${mood?.value ?? 3}.png`} alt={mood ? `Mood: ${mood.label}` : "No mood logged"} width={size} height={size}
        style={{ width: size, height: size }} className={`shrink-0 object-contain ${mood ? "" : "opacity-30 grayscale"} ${className}`} />
    );
  }
  return (
    <Face size={size} stroke={1.6} role="img" aria-label={mood ? `Mood: ${mood.label}` : "No mood logged"}
      className={`shrink-0 rounded-full text-ink ${mood ? "" : "opacity-40"} ${className}`} style={{ background: mood?.color ?? "#eee3e6" }} />
  );
}
