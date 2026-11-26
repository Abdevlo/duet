import { DEFAULT_PREFS, type Prefs, type PublicUser, type User } from "./types";

export type UserRow = { id: number; role: User["role"]; username: string; name: string; prefs: string };

export function parseUser(r: UserRow): User {
  let prefs: Partial<Prefs> = {};
  try { prefs = JSON.parse(r.prefs); } catch { /* fall back to defaults */ }
  return { id: r.id, role: r.role, username: r.username, name: r.name, prefs: { ...DEFAULT_PREFS, ...prefs } };
}
export const publicUser = (u: User): PublicUser => ({ id: u.id, role: u.role, name: u.name });
