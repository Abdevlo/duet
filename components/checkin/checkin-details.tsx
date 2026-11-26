import { Glyph } from "@/components/ui/glyph";
import { IconLock, IconMessageCircle } from "@tabler/icons-react";
import { CRAVINGS, FLOW, SUPPORT_NEEDS, SUPPORT_OFFERS, SYMPTOMS } from "@/lib/constants";
import type { Checkin } from "@/lib/types";

type Option = { id: string; label: string; emoji: string };

function Chips({ title, options, ids }: { title: string; options: readonly Option[]; ids?: string[] }) {
  const chosen = options.filter((o) => ids?.includes(o.id));
  if (!chosen.length) return null;
  return (
    <div>
      <p className="label">{title}</p>
      <ul className="flex flex-wrap gap-1.5">
        {chosen.map((o) => (
          <li key={o.id} className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-medium">
            <span aria-hidden><Glyph name={o.emoji} /></span>{o.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Everything logged in one check-in. The data is already privacy-filtered by getCheckins. */
export function CheckinDetails({ checkin }: { checkin: Checkin }) {
  const { data, energy, note, privateNote } = checkin;
  const stats = [
    energy != null && { label: "Energy", value: `${energy}/5`, emoji: "⚡" },
    data.wellbeing != null && { label: "Wellbeing", value: `${data.wellbeing}/5`, emoji: "🌼" },
    data.stress != null && { label: "Stress", value: `${data.stress}/5`, emoji: "🌊" },
    data.relationship != null && { label: "Us", value: `${data.relationship}/5`, emoji: "💞" },
    data.flow != null && { label: "Flow", value: FLOW[data.flow] ?? "None", emoji: "🩸" },
    data.pain != null && { label: "Pain", value: `${data.pain}/10`, emoji: "🌡️" },
    data.sleepHours != null && { label: "Sleep", value: `${data.sleepHours} h`, emoji: "🌙" },
    data.sleepQuality != null && { label: "Sleep quality", value: `${data.sleepQuality}/5`, emoji: "🛌" },
  ].filter((s) => !!s);

  return (
    <div className="space-y-4">
      {stats.length > 0 && (
        <dl className="grid grid-cols-2 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-cream px-3 py-2.5">
              <dt className="text-xs font-medium text-muted"><span aria-hidden><Glyph name={s.emoji} /></span> {s.label}</dt>
              <dd className="font-semibold">{s.value}</dd>
            </div>
          ))}
        </dl>
      )}
      <Chips title="Symptoms" options={SYMPTOMS} ids={data.symptoms} />
      <Chips title="Cravings" options={CRAVINGS} ids={data.cravings} />
      <Chips title="Would love" options={SUPPORT_NEEDS} ids={data.needs} />
      <Chips title="Offering" options={SUPPORT_OFFERS} ids={data.offers} />
      {data.supportText && <p className="rounded-2xl bg-lilac px-4 py-3 text-sm font-medium break-words">{data.supportText}</p>}
      {note && (
        <p className="flex gap-2.5 rounded-2xl bg-sun px-4 py-3 text-sm">
          <IconMessageCircle size={16} className="mt-0.5 shrink-0" aria-label="Shared note" />
          <span className="min-w-0 break-words whitespace-pre-wrap">{note}</span>
        </p>
      )}
      {privateNote && (
        <p className="flex gap-2.5 rounded-2xl border border-dashed border-muted/40 px-4 py-3 text-sm">
          <IconLock size={16} className="mt-0.5 shrink-0 text-muted" aria-label="Private note, only you can see this" />
          <span className="min-w-0 break-words whitespace-pre-wrap">{privateNote}</span>
        </p>
      )}
    </div>
  );
}
