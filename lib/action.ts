import "server-only";
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { requireUser } from "./auth";
import type { User } from "./types";
import type { ActionResult } from "./result";

/** Thrown inside a handler to show a friendly message. */
export class UserError extends Error {}

/**
 * Wraps every mutation: authenticates, validates, handles errors and revalidates.
 * Use inside a "use server" file:  export async function save(input: unknown) { return action(Schema, input, async (data, user) => {...}) }
 */
export async function action<S extends z.ZodType, R = undefined>(
  schema: S,
  input: unknown,
  handler: (data: z.output<S>, user: User) => Promise<R>,
): Promise<ActionResult<R>> {
  const user = await requireUser();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check your input." };
  try {
    const data = await handler(parsed.data, user);
    revalidatePath("/", "layout");
    return { ok: true, data };
  } catch (e) {
    if (e instanceof UserError) return { ok: false, error: e.message };
    console.error(e);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
