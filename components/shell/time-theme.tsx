"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Sky } from "./sky";

export type Part = "morning" | "night";

/** Night runs from 5 pm to 5 am. Kept in step with the inline script in app/layout.tsx. */
const partNow = (): Part => {
  const hour = new Date().getHours();
  return hour >= 17 || hour < 5 ? "night" : "morning";
};

// Lets a screen show another time of day than the clock (the check-in's Morning/Night tabs).
let override: Part | null = null;
const listeners = new Set<() => void>();
export function setThemeOverride(next: Part | null) {
  override = next;
  listeners.forEach((notify) => notify());
}
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => { listeners.delete(notify); };
};

/** Themes the whole app by the visitor's clock: colours via <html data-part>, plus the moving sky. */
export function TimeTheme() {
  const chosen = useSyncExternalStore(subscribe, () => override, () => null);
  const [clock, setClock] = useState<Part | null>(null);
  const part = chosen ?? clock;

  useEffect(() => {
    const tick = () => setClock(partNow());
    tick();
    const timer = setInterval(tick, 60_000);
    document.addEventListener("visibilitychange", tick);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", tick); };
  }, []);

  useEffect(() => {
    if (!part) return;
    document.documentElement.dataset.part = part;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", part === "night" ? "#140f2e" : "#ffdcc4");
  }, [part]);

  return part && <Sky key={part} part={part} />;
}
