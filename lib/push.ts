import "server-only";
import webpush from "web-push";
import { all, run } from "./db";

export const pushConfigured = () => !!(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY);

/** Best effort: never throws, and silently does nothing when push is not configured. */
export async function sendPush(userId: number, payload: { title: string; body: string; url?: string }) {
  if (!pushConfigured()) return;
  try {
    webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!, process.env.VAPID_PRIVATE_KEY!);
    const subs = await all<{ endpoint: string; p256dh: string; auth: string }>("SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE user_id = ?", [userId]);
    await Promise.all(subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload));
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await run("DELETE FROM push_subscriptions WHERE endpoint = ?", [s.endpoint]);
      }
    }));
  } catch (e) {
    console.error("push failed", e);
  }
}
