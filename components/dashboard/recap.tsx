import { Glyph } from "@/components/ui/glyph";
import Link from "next/link";
import { IconLock } from "@tabler/icons-react";
import { Avatar, EmptyState } from "@/components/ui/display";
import { MoodFace } from "@/components/ui/mood-face";
import { CRAVINGS, FLOW, SUPPORT_NEEDS, SUPPORT_OFFERS, SYMPTOMS } from "@/lib/constants";
import type { Checkin, PublicUser } from "@/lib/types";

type Option = { id: string; label: string; emoji: string };
const pick = (options: readonly Option[], ids: string[] = []) => options.filter((o) => ids.includes(o.id));

function Chips({ title, items, tone = "bg-cream" }: { title: string; items: Option[]; tone?: string }) {
  if (!items.length) return null;
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-muted">{title}</p>
      <ul className="flex flex-wrap gap-1.5">
        {items.map((o) => <li key={o.id} className={`rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}><span aria-hidden><Glyph name={o.emoji} /> </span>{o.label}</li>)}
      </ul>
    </div>
  );
}

function Column({ user, checkin, mine, hidden }: { user: PublicUser; checkin?: Checkin; mine: boolean; hidden: boolean }) {
  const d = checkin?.data ?? {};
  const facts = [
    checkin?.energy ? `Energy ${checkin.energy}/5` : null,
    d.sleepHours !== undefined ? `Slept ${d.sleepHours}h` : null,
    d.pain ? `Pain ${d.pain}/10` : null,
    d.flow ? `${FLOW[d.flow]} flow` : null,
    d.stress ? `Stress ${d.stress}/5` : null,
  ].filter(Boolean);
  return (
    <article className="min-w-0 space-y-3 rounded-3xl bg-white p-4">
      <header className="flex items-center gap-3">
        <Avatar user={user} size={38} />
        <h3 className="min-w-0 flex-1 truncate font-sans! font-semibold">{mine ? "You" : user.name}</h3>
        {checkin && <MoodFace who={user.role} value={checkin.mood} size={38} />}
      </header>
      {!checkin ? (
        <div className="rounded-2xl bg-cream px-4 py-5 text-center text-sm text-muted">
          {mine ? <>Nothing shared yet. <Link href="/checkin" className="font-semibold text-accent">Check in now</Link></> : "Hasn't checked in yet."}
        </div>
      ) : (
        <>
          {facts.length > 0 && <p className="text-sm text-muted">{facts.join(" · ")}</p>}
          <Chips title="Feeling" items={pick(SYMPTOMS, d.symptoms)} />
          <Chips title="Craving" items={pick(CRAVINGS, d.cravings)} />
          <Chips title={mine ? "You need" : `${user.name} needs`} items={pick(SUPPORT_NEEDS, d.needs)} tone="bg-peach/70" />
          <Chips title={mine ? "You're offering" : `${user.name} is offering`} items={pick(SUPPORT_OFFERS, d.offers)} tone="bg-lilac" />
          {d.supportText && <p className="rounded-2xl bg-lilac/60 px-3 py-2 text-sm break-words">{d.supportText}</p>}
          {checkin.note && <p className="text-sm break-words">&ldquo;{checkin.note}&rdquo;</p>}
          {hidden && <p className="flex items-center gap-1.5 text-xs text-muted"><IconLock size={12} />Some details are kept private.</p>}
        </>
      )}
    </article>
  );
}

export function Recap({ people, checkins, meId, partnerHides }: { people: PublicUser[]; checkins: Checkin[]; meId: number; partnerHides: boolean }) {
  return (
    <section aria-labelledby="recap-title" className="panel">
      <h2 id="recap-title" className="mb-4 text-sm">Daily recap</h2>
      {checkins.length === 0 ? (
        <EmptyState emoji="🌤️" title="A quiet start" action={<Link href="/checkin" className="neu inline-flex h-11 items-center rounded-full bg-accent px-6 font-medium text-white">Check in</Link>}>
          Neither of you has checked in today. Go first.
        </EmptyState>
      ) : (
        <div className="grid items-start gap-3 sm:grid-cols-2">
          {people.map((u) => (
            <Column key={u.id} user={u} mine={u.id === meId} hidden={u.id !== meId && partnerHides} checkin={checkins.find((c) => c.userId === u.id)} />
          ))}
        </div>
      )}
    </section>
  );
}
