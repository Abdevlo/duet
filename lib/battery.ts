import { FLOW } from "./constants";
import type { Checkin } from "./types";

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/**
 * Her "battery" for the day, 5-100, from the whole check-in. Null when nothing relevant is logged.
 * `checkin` must already be privacy-filtered for the reader.
 */
export function batteryLevel(checkin: Checkin | null | undefined): number | null {
  if (!checkin) return null;
  const { data, energy } = checkin;
  const mood = data.moods?.night ?? data.moods?.morning ?? checkin.mood;
  const base = [energy, mood].filter((n): n is number => n != null);
  const { sleepHours: hours, sleepQuality: quality, pain, flow } = data;
  const symptoms = data.symptoms?.length ?? 0;
  if (!base.length && hours == null && quality == null && pain == null && flow == null && !symptoms) return null;

  let level = base.length ? (base.reduce((a, b) => a + b, 0) / base.length) * 20 : 70;
  if (hours != null) level += hours < 5 ? -15 : hours < 6 ? -10 : hours >= 8 ? 5 : 0;
  if (quality != null) level += quality <= 2 ? -10 : quality >= 4 ? 5 : 0;
  level -= (pain ?? 0) * 3;
  if (flow === FLOW.indexOf("Medium")) level -= 5;
  if (flow === FLOW.indexOf("Heavy")) level -= 10;
  level -= Math.min(symptoms * 4, 16);
  return Math.round(clamp(level, 5, 100));
}
