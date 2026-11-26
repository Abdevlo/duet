import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/auth";
import { all } from "@/lib/db";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getUser()) redirect("/");
  const users = await all<{ role: "her" | "him"; name: string }>("SELECT role, name FROM users");
  const names = { her: "Her", him: "Him", ...Object.fromEntries(users.map((u) => [u.role, u.name])) };
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center px-5 py-10">
      <LoginForm names={names} />
    </main>
  );
}
