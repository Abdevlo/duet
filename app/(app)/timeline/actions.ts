"use server";
import { z } from "zod";
import { action, UserError } from "@/lib/action";
import { isISODate } from "@/lib/dates";
import { run } from "@/lib/db";

const Delete = z.object({ date: z.string().refine(isISODate, "That date isn't valid.") });

export async function deleteCheckin(input: unknown) {
  return action(Delete, input, async ({ date }, me) => {
    const result = await run("DELETE FROM checkins WHERE user_id = ? AND date = ?", [me.id, date]);
    if (!result.rowsAffected) throw new UserError("That check-in is already gone.");
  });
}
