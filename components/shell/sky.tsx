"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

// Fixed positions (percentages), so the sky looks the same on every render.
const STARS = [[6, 12, 3], [18, 30, 2], [29, 8, 2], [41, 22, 3], [53, 6, 2], [64, 34, 2], [73, 18, 3], [88, 40, 2], [95, 14, 2], [11, 58, 2], [35, 70, 3], [57, 62, 2], [82, 74, 3], [22, 86, 2], [68, 90, 2], [93, 60, 3]];
const SHOOTING = [{ top: 8, left: 70, delay: 1 }, { top: 22, left: 95, delay: 4.5 }, { top: 48, left: 60, delay: 7.5 }];
const WIND = [{ top: 17, delay: 0, time: 9 }, { top: 44, delay: 3.5, time: 11 }, { top: 72, delay: 6, time: 10 }];
const CLOUDS = [{ top: 11, delay: -8, time: 55, scale: 1 }, { top: 33, delay: -34, time: 70, scale: 0.7 }, { top: 66, delay: -20, time: 62, scale: 0.85 }];

/** Decorative sky behind every screen: sun and clouds by day, moon and shooting stars by night, wind in both. */
export function Sky({ part }: { part: "morning" | "night" }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  // Portalled to <body> so no animated ancestor can trap the fixed positioning.
  return createPortal(
    <div aria-hidden className="sky pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {part === "morning" ? (
        <>
          <div className="sky-sun absolute top-3 right-3 size-28 sm:top-8 sm:right-12 sm:size-40">
            <svg viewBox="0 0 100 100" className="sky-spin size-full" stroke="#ffbe3d" strokeWidth="4" strokeLinecap="round">
              {Array.from({ length: 12 }, (_, i) => <line key={i} x1="50" y1="4" x2="50" y2={i % 2 ? 14 : 18} transform={`rotate(${i * 30} 50 50)`} />)}
            </svg>
            <span className="absolute inset-[24%] rounded-full bg-[#ffcc4d] shadow-[0_0_45px_18px_rgb(255_204_77/0.45)]" />
          </div>
          {CLOUDS.map((c) => (
            <svg key={c.top} viewBox="0 0 120 60" className="sky-drift absolute left-0 w-32 fill-white/80 sm:w-44" style={{ top: `${c.top}%`, animationDelay: `${c.delay}s`, animationDuration: `${c.time}s`, scale: c.scale }}>
              <path d="M28 52a20 20 0 0 1-2-40 26 26 0 0 1 46-2 18 18 0 0 1 24 14 15 15 0 0 1-3 28z" />
            </svg>
          ))}
        </>
      ) : (
        <>
          <svg viewBox="0 0 100 100" className="sky-moon absolute top-4 right-4 size-24 sm:top-8 sm:right-14 sm:size-32">
            <path d="M62 8a42 42 0 1 0 30 62A36 36 0 0 1 62 8z" fill="#fbe9a6" />
            <circle cx="34" cy="48" r="6" fill="#ecd685" /><circle cx="47" cy="72" r="4" fill="#ecd685" /><circle cx="42" cy="28" r="3" fill="#ecd685" />
          </svg>
          {STARS.map(([x, y, size], i) => (
            <span key={i} className="sky-twinkle absolute rounded-full bg-white" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${(i % 7) * 0.4}s` }} />
          ))}
          {SHOOTING.map((s) => (
            <span key={s.delay} className="sky-shoot absolute h-0.5 w-28 rounded-full bg-linear-to-r from-white to-transparent opacity-0" style={{ top: `${s.top}%`, left: `${s.left}%`, animationDelay: `${s.delay}s` }} />
          ))}
        </>
      )}
      {WIND.map((w) => (
        <svg key={w.top} viewBox="0 0 160 40" fill="none" strokeWidth="2.5" strokeLinecap="round"
          className={`sky-wind absolute left-0 w-40 opacity-0 ${part === "morning" ? "stroke-[#e9a46b]" : "stroke-white/50"}`} style={{ top: `${w.top}%`, animationDelay: `${w.delay}s`, animationDuration: `${w.time}s` }}>
          <path d="M4 14h96c14 0 14-12 4-12-5 0-8 3-8 6" />
          <path d="M26 24h112c14 0 14 13 3 13-5 0-8-3-8-6" />
          <path d="M12 32h56" />
        </svg>
      ))}
    </div>,
    document.body,
  );
}
