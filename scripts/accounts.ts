import type { Client } from "../lib/db-client";
import { hashPassword } from "../lib/password";
import { DEFAULT_PREFS } from "../lib/types";

/** Creates the only two accounts the app will ever have. Existing accounts are left untouched. */
export async function ensureAccounts(client: Client, passwords: { him: string; her: string }) {
  const tz = process.env.APP_TIMEZONE || "Europe/London";
  for (const role of ["him", "her"] as const) {
    const P = role.toUpperCase();
    const name = process.env[`${P}_NAME`] || (role === "her" ? "Nishadi" : "Abdallah");
    const prefs = { ...DEFAULT_PREFS, timezone: tz, accent: role === "her" ? "rose" : "plum" };
    await client.execute({
      sql: "INSERT OR IGNORE INTO users (role, username, name, password_hash, prefs, created_at) VALUES (?,?,?,?,?,?)",
      args: [role, process.env[`${P}_USERNAME`] || role, name, await hashPassword(passwords[role]), JSON.stringify(prefs), Date.now()],
    });
  }
}
