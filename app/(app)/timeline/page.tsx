import type { Metadata } from "next";
import Link from "next/link";
import { TimelineFeed, type Day } from "@/components/timeline/timeline-feed";
import { EmptyState, PageHeader } from "@/components/ui/display";
import { getCheckins, getContext } from "@/lib/data";
import { addDays, diffDays, relativeDay } from "@/lib/dates";
import type { Checkin } from "@/lib/types";
import { publicUser } from "@/lib/users";

export const metadata: Metadata = { title: "Timeline" };

const PAGE = 14;

const hasContent = (c: Checkin) =>
  c.mood != null || c.energy != null || !!c.note || Object.values(c.data).some((v) => v !== undefined && v !== "" && !(Array.isArray(v) && !v.length));

export default async function TimelinePage({ searchParams }: { searchParams: Promise<{ who?: string; show?: string }> }) {
  const { me, partner, today } = await getContext();
  const params = await searchParams;
  const who = params.who === "me" || params.who === "partner" ? params.who : "both";
  const show = Math.max(PAGE, Math.min(3650, Math.floor(Number(params.show)) || PAGE));

  // A day of slack for a partner whose timezone is ahead of the viewer's.
  const all = await getCheckins("0000-01-01", addDays(today, 1));
  const visible = all.filter((c) => {
    if (who === "me" && c.userId !== me.id) return false;
    if (who === "partner" && c.userId !== partner.id) return false;
    // Entries with nothing the viewer may see are left out.
    return c.userId === me.id || hasContent(c);
  });
  const dates = [...new Set(visible.map((c) => c.date))];
  const days: Day[] = dates.slice(0, show).map((date) => ({
    date,
    label: relativeDay(date, today),
    editable: date <= today && diffDays(date, today) <= 14,
    entries: visible.filter((c) => c.date === date).sort((a) => (a.userId === me.id ? -1 : 1)),
  }));

  const filters = [
    { value: "both", label: "Both" },
    { value: "me", label: "Me" },
    { value: "partner", label: partner.name },
  ];

  return (
    <>
      <PageHeader eyebrow="Day by day" title="Timeline" />
      <nav aria-label="Filter timeline" className="mb-6 flex w-full gap-1 rounded-full bg-ink/5 p-1">
        {filters.map((f) => (
          <Link key={f.value} href={f.value === "both" ? "/timeline" : `/timeline?who=${f.value}`} aria-current={who === f.value ? "true" : undefined}
            className={`min-w-0 flex-1 truncate rounded-full px-3 py-2 text-center text-sm font-medium transition ${who === f.value ? "bg-white text-ink" : "text-muted hover:text-ink"}`}>
            {f.label}
          </Link>
        ))}
      </nav>

      {days.length ? (
        <TimelineFeed days={days} me={publicUser(me)} partner={publicUser(partner)} />
      ) : (
        <EmptyState emoji="🗓️" title="Nothing here yet"
          action={who !== "partner" && <Link href="/checkin" className="neu inline-flex h-11 items-center rounded-full bg-accent px-5 font-medium text-white">Check in now</Link>}>
          {who === "partner" ? `${partner.name}'s check-ins will appear here.` : "Your check-ins will build a story here, one day at a time."}
        </EmptyState>
      )}

      {dates.length > days.length && (
        <div className="mt-6 flex justify-center">
          <Link href={`/timeline?who=${who}&show=${show + PAGE}`} scroll={false} className="neu inline-flex h-11 items-center rounded-full bg-cream px-6 font-medium transition active:scale-95">
            Load more
          </Link>
        </div>
      )}
    </>
  );
}
