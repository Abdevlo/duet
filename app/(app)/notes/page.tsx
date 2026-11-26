import type { Metadata } from "next";
import { NotesBoard, type NoteDay } from "@/components/notes/notes-board";
import { getContext, getMessages } from "@/lib/data";
import { formatDate, relativeDay, timeIn, todayIn } from "@/lib/dates";
import { all } from "@/lib/db";
import type { Message } from "@/lib/types";

export const metadata: Metadata = { title: "Love notes" };

const PAGE = 40;

export default async function NotesPage({ searchParams }: { searchParams: Promise<{ compose?: string; show?: string }> }) {
  const { me, partner, today } = await getContext();
  const params = await searchParams;
  const show = Math.max(PAGE, Math.min(2000, Math.floor(Number(params.show)) || PAGE));
  const timezone = me.prefs.timezone;
  const dateOf = (ms: number) => todayIn(timezone, new Date(ms));

  const messages = await getMessages(show + 1);
  const appreciation = await all<Message>(
    "SELECT * FROM messages WHERE kind = 'appreciation' AND (from_user = ? OR to_user = ?) ORDER BY created_at DESC LIMIT 500", [me.id, me.id]);

  const days: NoteDay[] = [];
  for (const m of messages.slice(0, show)) {
    const label = relativeDay(dateOf(m.created_at), today);
    if (days.at(-1)?.label !== label) days.push({ label, notes: [] });
    days.at(-1)!.notes.push({ ...m, mine: m.from_user === me.id, time: timeIn(timezone, new Date(m.created_at)) });
  }

  return (
    <NotesBoard
      days={days}
      jar={appreciation.map((m) => ({
        id: m.id, body: m.body, emoji: m.emoji,
        from: m.from_user === me.id ? `You to ${partner.name}` : `From ${partner.name}`,
        when: formatDate(dateOf(m.created_at), { day: "numeric", month: "short", year: "numeric" }),
      }))}
      partner={partner.name}
      compose={params.compose === "1"}
      moreHref={messages.length > show ? `/notes?show=${show + PAGE}` : null}
      unread={messages.slice(0, show).filter((m) => m.to_user === me.id && !m.read_at).map((m) => m.id)}
    />
  );
}
