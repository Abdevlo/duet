"use server";
import { z } from "zod";
import { KIND_IDS, REACTIONS, STICKERS } from "@/components/notes/content";
import { action, UserError } from "@/lib/action";
import { one, run } from "@/lib/db";
import { sendPush } from "@/lib/push";

const id = z.number().int().positive();

const Send = z.object({
  kind: z.enum(KIND_IDS),
  emoji: z.enum(STICKERS),
  body: z.string().trim().min(1, "Write a few words first.").max(500, "Notes can be up to 500 characters."),
});

export async function sendNote(input: unknown) {
  return action(Send, input, async ({ kind, emoji, body }, me) => {
    const partner = await one<{ id: number }>("SELECT id FROM users WHERE id <> ?", [me.id]);
    if (!partner) throw new UserError("Your partner's account isn't set up yet.");
    await run("INSERT INTO messages (from_user, to_user, kind, body, emoji, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      [me.id, partner.id, kind, body, emoji, Date.now()]);
    await sendPush(partner.id, { title: `${me.name} sent you something`, body: body.slice(0, 140), url: "/notes" });
  });
}

export async function markRead(input: unknown) {
  return action(z.object({ ids: z.array(id).min(1).max(1000) }), input, async ({ ids }, me) => {
    await run(`UPDATE messages SET read_at = ? WHERE to_user = ? AND read_at IS NULL AND id IN (${ids.map(() => "?").join(",")})`,
      [Date.now(), me.id, ...ids]);
  });
}

export async function reactToNote(input: unknown) {
  return action(z.object({ id, reaction: z.enum(REACTIONS).nullable() }), input, async ({ id, reaction }, me) => {
    const result = await run("UPDATE messages SET reaction = ? WHERE id = ? AND to_user = ?", [reaction, id, me.id]);
    if (!result.rowsAffected) throw new UserError("That note is no longer here.");
  });
}

export async function deleteNote(input: unknown) {
  return action(z.object({ id }), input, async ({ id }, me) => {
    const result = await run("DELETE FROM messages WHERE id = ? AND from_user = ?", [id, me.id]);
    if (!result.rowsAffected) throw new UserError("That note is already gone.");
  });
}
