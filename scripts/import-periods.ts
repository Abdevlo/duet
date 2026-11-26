/** Imports past period start dates from a private file (one "YYYY-MM-DD,note" per line). Safe to re-run. */
import { readFileSync } from "node:fs";
import { validatePeriod, type Period } from "../lib/cycle";
import { makeClient } from "../lib/db-client";

const rows = readFileSync(process.argv[2] ?? "periods.private.csv", "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
const client = makeClient();
const existing = (await client.execute("SELECT id, start_date, end_date, note FROM periods")).rows.map((r) => ({ ...r })) as unknown as Period[];
const today = new Date().toISOString().slice(0, 10);
let added = 0;
for (const row of rows) {
  const [start_date, ...rest] = row.split(",");
  const note = rest.join(",");
  const problem = /^\d{4}-\d{2}-\d{2}$/.test(start_date) ? validatePeriod({ start_date, end_date: null }, existing, today) : "Not a date.";
  if (problem) { console.log(`Skipped ${start_date}: ${problem}`); continue; }
  await client.execute({ sql: "INSERT INTO periods (start_date, end_date, note, created_at) VALUES (?, NULL, ?, ?)", args: [start_date, note, Date.now()] });
  existing.push({ id: -1 - added, start_date, end_date: null, note });
  added++;
}
console.log(`Imported ${added} of ${rows.length} into ${process.env.TURSO_DATABASE_URL ? "Turso" : "the LOCAL database"}.`);
