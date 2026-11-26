import { createClient, type Client, type InArgs } from "@libsql/client";
import { SCHEMA } from "./schema";

/** Framework-free so scripts can use it too. App code should import from "@/lib/db". */
export function makeClient(): Client {
  const url = process.env.TURSO_DATABASE_URL || "file:local.db";
  if (process.env.VERCEL && url.startsWith("file:")) {
    throw new Error("Set TURSO_DATABASE_URL: file databases do not persist on Vercel.");
  }
  return createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN || undefined });
}

export async function migrate(client: Client) {
  await client.batch(SCHEMA, "write");
}

export type { Client, InArgs };
