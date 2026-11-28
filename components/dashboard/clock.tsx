"use client";
import { IconMoonStars, IconSunHigh } from "@tabler/icons-react";
import { useEffect, useState } from "react";

/** A small digital clock with a sun or moon, on the visitor's own time. */
export function Clock() {
  // Empty until mounted: the server doesn't know the visitor's time.
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const h = now?.getHours() ?? 0;
  const PartIcon = h >= 17 || h < 5 ? IconMoonStars : IconSunHigh;

  return (
    <time dateTime={now?.toTimeString().slice(0, 5)}
      className={`font-display flex items-center gap-1.5 rounded-full border border-line bg-paper/80 py-1 pr-3 pl-2.5 text-sm whitespace-nowrap tabular-nums backdrop-blur transition-opacity duration-700 ${now ? "opacity-100" : "opacity-0"}`}>
      <PartIcon size={16} aria-hidden className="text-accent" />
      <span>
        {String(h % 12 || 12)}
        {/* The colon breathes once a second. */}
        <span className={`transition-opacity duration-500 ${(now?.getSeconds() ?? 0) % 2 ? "opacity-30" : "opacity-100"}`}>:</span>
        {String(now?.getMinutes() ?? 0).padStart(2, "0")}
      </span>
      <span className="text-[10px] text-muted">{h < 12 ? "am" : "pm"}</span>
    </time>
  );
}
