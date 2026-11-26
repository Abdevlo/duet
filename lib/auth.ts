import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { one, run } from "./db";
import { hashPassword, verifyPassword } from "./password";
import { parseUser, type UserRow } from "./users";
import type { User } from "./types";

export const SESSION_COOKIE = "duet_session";
const TTL = 1000 * 60 * 60 * 24 * 30;
const WINDOW = 1000 * 60 * 15;
const MAX_ATTEMPTS = 8;
const sha = (s: string) => createHash("sha256").update(s).digest("hex");

export const getUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await one<UserRow>(
    `SELECT u.id, u.role, u.username, u.name, u.prefs FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ?`, [sha(token), Date.now()]);
  return row ? parseUser(row) : null;
});

/** Call at the top of every page, route handler and server action. */
export async function requireUser(): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

async function createSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = Date.now() + TTL;
  await run("DELETE FROM sessions WHERE expires_at <= ?", [Date.now()]);
  await run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)", [sha(token), userId, expires]);
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true, sameSite: "lax", path: "/", expires: new Date(expires),
    secure: process.env.NODE_ENV === "production" && !process.env.INSECURE_COOKIES,
  });
}

let dummyHash: Promise<string> | undefined;

export async function signIn(username: string, password: string): Promise<string | null> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const key = `${ip}:${username}`;
  await run("DELETE FROM login_attempts WHERE at < ?", [Date.now() - WINDOW]);
  const tries = await one<{ n: number }>("SELECT COUNT(*) AS n FROM login_attempts WHERE key = ?", [key]);
  if ((tries?.n ?? 0) >= MAX_ATTEMPTS) return "Too many attempts. Please wait 15 minutes.";
  const row = await one<{ id: number; password_hash: string }>("SELECT id, password_hash FROM users WHERE username = ?", [username]);
  const ok = await verifyPassword(password, row?.password_hash ?? (await (dummyHash ??= hashPassword("not-a-user"))));
  if (!row || !ok) {
    await run("INSERT INTO login_attempts (key, at) VALUES (?, ?)", [key, Date.now()]);
    return "Nope, that's not the secret. Try again.";
  }
  await run("DELETE FROM login_attempts WHERE key = ?", [key]);
  await createSession(row.id);
  return null;
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await run("DELETE FROM sessions WHERE token_hash = ?", [sha(token)]);
  jar.delete(SESSION_COOKIE);
}

/** Signs out every other device after a password change. */
export async function revokeOtherSessions(userId: number) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value ?? "";
  await run("DELETE FROM sessions WHERE user_id = ? AND token_hash <> ?", [userId, sha(token)]);
}
