import Link from "next/link";
import { IconCheck } from "@tabler/icons-react";
import { Avatar, Ring } from "@/components/ui/display";
import type { PublicUser } from "@/lib/types";

export type Activity = { user: PublicUser; checkin: boolean; question: boolean; challenge: boolean };

const TASKS = [
  { key: "checkin", label: "Check-in", href: "/checkin" },
  { key: "question", label: "Question", href: "/play" },
  { key: "challenge", label: "Challenge", href: "/play" },
] as const;

export function DailyActivity({ people, meId }: { people: Activity[]; meId: number }) {
  return (
    <section aria-labelledby="activity-title" className="panel">
      <h2 id="activity-title" className="mb-4 text-sm">Today together</h2>
      <div className="grid grid-cols-2 gap-3">
        {people.map((p) => {
          const done = TASKS.filter((t) => p[t.key]).length;
          const mine = p.user.id === meId;
          return (
            <div key={p.user.id} className="flex flex-col items-center rounded-3xl bg-white p-3">
              <Ring value={done / TASKS.length} size={84} stroke={7} label={`${p.user.name}: ${done} of ${TASKS.length} done today`}>
                <Avatar user={p.user} size={54} />
              </Ring>
              <p className="mt-2 max-w-full truncate text-sm font-semibold">{mine ? "You" : p.user.name}</p>
              <ul className="mt-2 w-full space-y-1">
                {TASKS.map((t) => {
                  const row = (
                    <>
                      <span aria-hidden className={`grid size-5 shrink-0 place-items-center rounded-full ${p[t.key] ? "bg-emerald-500 text-white" : "border-2 border-line"}`}>
                        {p[t.key] && <IconCheck size={12} stroke={3} />}
                      </span>
                      <span className={p[t.key] ? "" : "text-muted"}>{t.label}</span>
                      <span className="sr-only">{p[t.key] ? "done" : "not done yet"}</span>
                    </>
                  );
                  const cls = "flex items-center gap-2 rounded-full px-1.5 py-1 text-xs font-medium";
                  return (
                    <li key={t.key}>
                      {mine ? <Link href={t.href} className={`${cls} transition hover:bg-ink/5`}>{row}</Link> : <span className={cls}>{row}</span>}
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
