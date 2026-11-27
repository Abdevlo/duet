"use client";
import { IconMoonStars, IconSunHigh } from "@tabler/icons-react";
import { useEffect, useState } from "react";

const HOURS = Array.from({ length: 12 }, (_, i) => i);

function Hand({ turn, from, to, width, color }: { turn: number; from: number; to: number; width: number; color: string }) {
  return <line x1="100" y1={100 + from} x2="100" y2={100 - to} stroke={color} strokeWidth={width} strokeLinecap="round" transform={`rotate(${turn * 360} 100 100)`} />;
}

/** An analog face with the digital time under it, on the visitor's own clock. */
export function Clock() {
  // Empty until mounted: the server doesn't know the visitor's time.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const h = now?.getHours() ?? 0, m = now?.getMinutes() ?? 0, s = now?.getSeconds() ?? 0;
  const night = h >= 17 || h < 5;
  const PartIcon = night ? IconMoonStars : IconSunHigh;
  const time = now?.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

  return (
    <div className={`flex min-h-72 flex-col items-center gap-3 transition-opacity duration-700 ${now ? "opacity-100" : "opacity-0"}`}>
      <svg viewBox="0 0 200 200" aria-hidden className="size-52 drop-shadow-[0_0_28px_rgb(255_190_110/0.35)] sm:size-60">
        <circle cx="100" cy="100" r="97" fill="var(--color-paper)" stroke="var(--color-line)" strokeWidth="3" />
        {/* Seconds sweep around the rim. */}
        <circle cx="100" cy="100" r="90" fill="none" stroke="var(--color-accent)" strokeWidth="4" strokeLinecap="round" pathLength={60}
          strokeDasharray={`${s} 60`} transform="rotate(-90 100 100)" opacity={s ? 0.75 : 0} />
        {HOURS.map((i) => (
          <line key={i} x1="100" y1="20" x2="100" y2={i % 3 ? 25 : 31} stroke="var(--color-muted)" strokeWidth={i % 3 ? 2 : 4} strokeLinecap="round" transform={`rotate(${i * 30} 100 100)`} />
        ))}
        {night ? (
          <path d="M104 45a14 14 0 1 0 10 21 12 12 0 0 1-10-21z" fill="#fbe9a6" />
        ) : (
          <circle cx="100" cy="56" r="11" fill="#ffcc4d" />
        )}
        <Hand turn={((h % 12) + m / 60) / 12} from={10} to={46} width={8} color="var(--color-ink)" />
        <Hand turn={(m + s / 60) / 60} from={12} to={68} width={5} color="var(--color-ink)" />
        <Hand turn={s / 60} from={18} to={74} width={2} color="var(--color-accent)" />
        <circle cx="100" cy="100" r="7" fill="var(--color-accent)" />
        <circle cx="100" cy="100" r="2.5" fill="var(--color-paper)" />
      </svg>
      <p className="font-display flex items-center gap-2 text-3xl tabular-nums">
        <PartIcon size={26} aria-hidden className="text-accent" />
        <time dateTime={now?.toTimeString().slice(0, 5)}>{time}</time>
      </p>
    </div>
  );
}
