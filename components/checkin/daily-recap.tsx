import Link from "next/link";
import { IconSend } from "@tabler/icons-react";
import { Avatar } from "@/components/ui/display";
import { MoodFace, MoodTimes } from "@/components/ui/mood-face";
import { MOODS } from "@/lib/constants";
import type { Checkin, PublicUser } from "@/lib/types";
import { CheckinDetails } from "./checkin-details";

type Side = { user: PublicUser; checkin: Checkin | null };

function Card({ side, name }: { side: Side; name: string }) {
  const { user, checkin } = side;
  const mood = MOODS.find((m) => m.value === checkin?.mood);
  return (
    <article className="panel space-y-4">
      <header className="flex items-center gap-3">
        <Avatar user={user} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm">{name}</h3>
          <p className="text-sm text-muted">{checkin ? (mood ? `Feeling ${mood.label.toLowerCase()}` : "No mood logged") : "Not checked in yet"}</p>
        </div>
        <MoodFace who={user.role} value={checkin?.mood} size={52} />
      </header>
      <MoodTimes who={user.role} moods={checkin?.data.moods} />
      {checkin && <CheckinDetails checkin={checkin} />}
    </article>
  );
}

/** Both partners' check-ins for one day, side by side. */
export function DailyRecap({ mine, theirs }: { mine: Side; theirs: Side }) {
  return (
    <div className="grid items-start gap-4 md:grid-cols-2">
      <Card side={mine} name="You" />
      <div className="space-y-3">
        <Card side={theirs} name={theirs.user.name} />
        {!theirs.checkin && (
          <Link href="/notes?compose=1" className="neu flex items-center justify-center gap-2 rounded-full bg-cream px-5 py-3 text-sm font-medium transition active:scale-95">
            <IconSend size={16} aria-hidden /> Send {theirs.user.name} a little note
          </Link>
        )}
      </div>
    </div>
  );
}
