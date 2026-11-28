"use server";
import { z } from "zod";
import { action, UserError } from "@/lib/action";
import { revokeOtherSessions } from "@/lib/auth";
import { ACCENTS, type Accent } from "@/lib/constants";
import { all, one, run } from "@/lib/db";
import { isTimezone } from "@/lib/dates";
import { hashPassword, verifyPassword } from "@/lib/password";
import { pushConfigured, sendPush } from "@/lib/push";
import type { Prefs } from "@/lib/types";

const patchPrefs = (userId: number, patch: Partial<Prefs>) =>
  run("UPDATE users SET prefs = json_patch(prefs, ?) WHERE id = ?", [JSON.stringify(patch), userId]);

const Profile = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(30, "Keep your name under 30 characters."),
});

export async function saveProfile(input: unknown) {
  return action(Profile, input, async ({ name }, me) => {
    await run("UPDATE users SET name = ? WHERE id = ?", [name, me.id]);
    return undefined;
  });
}

const PetName = z.object({ petName: z.string().trim().max(30, "Keep it under 30 characters.") });

export async function savePetName(input: unknown) {
  return action(PetName, input, async (data, me) => {
    if (me.role !== "him") throw new UserError("Only he sets this.");
    await patchPrefs(me.id, data);
    return undefined;
  });
}

const Preferences = z.object({
  accent: z.enum(Object.keys(ACCENTS) as [Accent, ...Accent[]]),
  timezone: z.string().max(64).refine(isTimezone, "That timezone isn't recognised."),
  weekStartsMonday: z.boolean(),
  shareDetails: z.boolean(),
  shareNotes: z.boolean(),
}).partial();

export async function savePreferences(input: unknown) {
  return action(Preferences, input, async (data, me) => {
    await patchPrefs(me.id, data);
    return undefined;
  });
}

const Cycle = z.object({
  defaultCycle: z.number().int().min(18).max(60),
  defaultPeriod: z.number().int().min(1).max(14),
  lutealLength: z.number().int().min(10).max(16),
});

export async function saveCycleSettings(input: unknown) {
  return action(Cycle, input, async (data, me) => {
    if (me.role !== "her") throw new UserError("Only she can change cycle settings.");
    await patchPrefs(me.id, data);
    return undefined;
  });
}

const Password = z.object({
  current: z.string().min(1, "Enter your current password.").max(200),
  next: z.string().min(8, "Use at least 8 characters.").max(200),
});

export async function changePassword(input: unknown) {
  return action(Password, input, async ({ current, next }, me) => {
    const key = `password:${me.id}`;
    const tries = await one<{ n: number }>("SELECT COUNT(*) AS n FROM login_attempts WHERE key = ? AND at > ?", [key, Date.now() - 15 * 60_000]);
    if ((tries?.n ?? 0) >= 8) throw new UserError("Too many attempts. Please wait 15 minutes.");
    const row = await one<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = ?", [me.id]);
    if (!row || !(await verifyPassword(current, row.password_hash))) {
      await run("INSERT INTO login_attempts (key, at) VALUES (?, ?)", [key, Date.now()]);
      throw new UserError("Your current password doesn't match.");
    }
    if (current === next) throw new UserError("Choose a password you aren't using now.");
    await run("UPDATE users SET password_hash = ? WHERE id = ?", [await hashPassword(next), me.id]);
    await run("DELETE FROM login_attempts WHERE key = ?", [key]);
    await revokeOtherSessions(me.id);
    return undefined;
  });
}

/** The server POSTs to this URL, so only public https hosts are accepted. */
const Endpoint = z.url({ protocol: /^https$/, hostname: z.regexes.domain, error: "This device sent an invalid push address." }).max(1000);
const Key = z.string().min(8).max(200).regex(/^[A-Za-z0-9_\-+/=]+$/);

export async function subscribePush(input: unknown) {
  return action(z.object({ endpoint: Endpoint, p256dh: Key, auth: Key }), input, async ({ endpoint, p256dh, auth }, me) => {
    if (!pushConfigured()) throw new UserError("Push notifications aren't set up on the server yet.");
    await run(
      `INSERT INTO push_subscriptions (endpoint, user_id, p256dh, auth) VALUES (?, ?, ?, ?)
       ON CONFLICT(endpoint) DO UPDATE SET user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth`,
      [endpoint, me.id, p256dh, auth]);
    await patchPrefs(me.id, { pushEnabled: true });
    return undefined;
  });
}

export async function unsubscribePush(input: unknown) {
  return action(z.object({ endpoint: Endpoint }), input, async ({ endpoint }, me) => {
    await run("DELETE FROM push_subscriptions WHERE endpoint = ? AND user_id = ?", [endpoint, me.id]);
    const left = await all("SELECT 1 AS x FROM push_subscriptions WHERE user_id = ? LIMIT 1", [me.id]);
    await patchPrefs(me.id, { pushEnabled: left.length > 0 });
    return undefined;
  });
}

/** Is this device's subscription registered to the signed-in user? */
export async function hasPushSubscription(input: unknown) {
  return action(z.object({ endpoint: Endpoint }), input, async ({ endpoint }, me) =>
    !!(await one("SELECT 1 AS x FROM push_subscriptions WHERE endpoint = ? AND user_id = ?", [endpoint, me.id])));
}

export async function sendTestPush() {
  return action(z.object({}), {}, async (_, me) => {
    if (!pushConfigured()) throw new UserError("Push notifications aren't set up on the server yet.");
    if (!(await one("SELECT 1 AS x FROM push_subscriptions WHERE user_id = ?", [me.id]))) throw new UserError("Turn on notifications on a device first.");
    await sendPush(me.id, { title: "Duet says hi", body: "Notifications are working.", url: "/settings" });
    return undefined;
  });
}
