"use client";
import { useEffect, useRef } from "react";
import { useToast } from "@/components/ui/providers";
import { timeIn, todayIn } from "@/lib/dates";

type Item = { id: number; title: string; note: string; time: string };

async function notify(item: Item) {
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  // Same tag as the server push, so a device never shows the same reminder twice.
  const options = { body: item.note || `Due at ${item.time}`, tag: `/reminders?r=${item.id}`, icon: "/icon-192.png", data: { url: `/reminders?r=${item.id}` } };
  try {
    const registration = await navigator.serviceWorker?.getRegistration();
    if (registration) await registration.showNotification(item.title, options);
    else new Notification(item.title, options);
  } catch {
    // Some browsers disallow page notifications; the in-app toast already covers it.
  }
}

/** Alerts when a reminder's time passes while the app is open. */
export function ReminderAlarm({ items, today, timezone, userId }: { items: Item[]; today: string; timezone: string; userId: number }) {
  const toast = useToast();
  const since = useRef<{ date: string; time: string } | null>(null);

  useEffect(() => {
    navigator.serviceWorker?.register("/sw.js").catch(() => {});
  }, []);

  useEffect(() => {
    since.current ??= { date: todayIn(timezone), time: timeIn(timezone) };
    const check = () => {
      if (todayIn(timezone) !== today) return;
      const now = timeIn(timezone);
      // Only reminders that came due after the app was opened; older ones are listed on the reminders page.
      const from = since.current!.date === today ? since.current!.time : "00:00";
      const key = `duet:alerted:${userId}`;
      let seen: string[] = [];
      try { seen = JSON.parse(localStorage.getItem(key) ?? "[]"); } catch { /* storage unavailable */ }
      seen = seen.filter((s) => s.startsWith(today));
      for (const item of items) {
        const mark = `${today}:${item.id}:${item.time}`;
        if (item.time < from || item.time > now || seen.includes(mark)) continue;
        seen.push(mark);
        toast(`Reminder: ${item.title}`);
        void notify(item);
      }
      try { localStorage.setItem(key, JSON.stringify(seen)); } catch { /* storage unavailable */ }
    };
    check();
    const timer = setInterval(check, 15_000);
    document.addEventListener("visibilitychange", check);
    return () => { clearInterval(timer); document.removeEventListener("visibilitychange", check); };
  }, [items, today, timezone, userId, toast]);

  return null;
}
