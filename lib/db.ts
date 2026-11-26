import "server-only";
import { makeClient, type Client, type InArgs } from "./db-client";

const store = globalThis as unknown as { __duetDb?: Client };

export function db(): Client {
  return (store.__duetDb ??= makeClient());
}

export async function all<T>(sql: string, args: InArgs = []): Promise<T[]> {
  const r = await db().execute({ sql, args });
  return r.rows.map((row) => Object.fromEntries(r.columns.map((c, i) => [c, row[i]])) as T);
}

export async function one<T>(sql: string, args: InArgs = []): Promise<T | null> {
  return (await all<T>(sql, args))[0] ?? null;
}

export async function run(sql: string, args: InArgs = []) {
  return db().execute({ sql, args });
}
