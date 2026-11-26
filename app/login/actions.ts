"use server";
import { redirect } from "next/navigation";
import { z } from "zod";
import { signIn, signOut } from "@/lib/auth";
import { one } from "@/lib/db";

const Login = z.object({ role: z.enum(["her", "him"]), secret: z.string().min(1, "Tell me the secret first.").max(200) });

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const parsed = Login.safeParse(Object.fromEntries(form));
  if (!parsed.success) return parsed.error.issues[0].message;
  const row = await one<{ username: string }>("SELECT username FROM users WHERE role = ?", [parsed.data.role]);
  if (!row) return "Accounts aren't set up yet. Run `bun run db:setup`.";
  const error = await signIn(row.username, parsed.data.secret);
  if (error) return error;
  redirect("/");
}

export async function logout() {
  await signOut();
  redirect("/login");
}
