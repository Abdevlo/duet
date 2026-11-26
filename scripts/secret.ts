/** Sets one shared secret for both accounts and signs everyone out. Run: bun run db:secret */
import { makeClient } from "../lib/db-client";
import { hashPassword } from "../lib/password";

const secret = prompt("Your shared secret (at least 8 characters):") ?? "";
if (secret.length < 8 || secret.length > 200) {
  console.error("Nothing changed: the secret must be 8 to 200 characters.");
  process.exit(1);
}
if (prompt("Type it once more:") !== secret) {
  console.error("Nothing changed: those didn't match.");
  process.exit(1);
}
const client = makeClient();
// Hashed separately so the two accounts don't store an identical value.
for (const role of ["her", "him"]) {
  await client.execute({ sql: "UPDATE users SET password_hash = ? WHERE role = ?", args: [await hashPassword(secret), role] });
}
await client.batch(["DELETE FROM sessions", "DELETE FROM login_attempts"], "write");
console.log("Done. You both sign in with the new secret.");
