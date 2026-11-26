/** Production-safe: creates tables and the two accounts, no sample data. `--reset-passwords` updates passwords. */
import { makeClient, migrate } from "../lib/db-client";
import { hashPassword } from "../lib/password";
import { ensureAccounts } from "./accounts";

const him = process.env.HIM_PASSWORD, her = process.env.HER_PASSWORD;
if (!him || !her || him.length < 8 || her.length < 8) {
  console.error("Set HIM_PASSWORD and HER_PASSWORD (at least 8 characters) before running setup.");
  process.exit(1);
}
const client = makeClient();
await migrate(client);
await ensureAccounts(client, { him, her });
if (process.argv.includes("--reset-passwords")) {
  for (const [role, pw] of [["him", him], ["her", her]] as const) {
    await client.execute({ sql: "UPDATE users SET password_hash = ? WHERE role = ?", args: [await hashPassword(pw), role] });
  }
  await client.execute("DELETE FROM sessions");
}
console.log("Duet is ready: tables created and both accounts exist.");
