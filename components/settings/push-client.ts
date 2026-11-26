import { unsubscribePush } from "@/app/(app)/settings/actions";

export const pushSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export async function currentSubscription() {
  if (!pushSupported()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
}

export async function createSubscription(publicKey: string) {
  await navigator.serviceWorker.register("/sw.js");
  const registration = await navigator.serviceWorker.ready;
  const base64 = publicKey.replaceAll("-", "+").replaceAll("_", "/").padEnd(Math.ceil(publicKey.length / 4) * 4, "=");
  const applicationServerKey = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return (await registration.pushManager.getSubscription())
    ?? registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey });
}

/** Removes this device's subscription from the server and the browser. */
export async function removeSubscription() {
  const subscription = await currentSubscription();
  if (!subscription) return { ok: true as const, data: undefined };
  const result = await unsubscribePush({ endpoint: subscription.endpoint });
  if (result.ok) await subscription.unsubscribe();
  return result;
}
