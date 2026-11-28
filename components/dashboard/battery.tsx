import { useId } from "react";

const INK = "#2d1b36";
/** Inside of the battery, in viewBox units. */
const TOP = 17, BOTTOM = 141;

const colorFor = (level: number) => (level < 35 ? "#f0707f" : level < 65 ? "#f7bd55" : "#55c8a6");

/** Two wavelengths wider than the battery, so sliding it by one wavelength loops without a seam. */
const wave = (height: number) => `M-74 0q18.5 ${-height} 37 0t37 0t37 0t37 0t37 0t37 0V140H-74Z`;

type Mood = "asleep" | "tired" | "calm" | "happy";
const moodFor = (level: number | null): Mood => (level === null ? "asleep" : level < 35 ? "tired" : level < 65 ? "calm" : "happy");

function Face({ mood }: { mood: Mood }) {
  const line = { fill: "none", stroke: INK, strokeWidth: 3.5, strokeLinecap: "round" as const };
  return (
    <g>
      {mood === "asleep" ? (
        <>
          <path d="M24 62q10 9 20 0M56 62q10 9 20 0" {...line} />
          <text x="70" y="42" fontSize="17" fontWeight="700" fill="#7d6b85" className="batt-zz">z</text>
        </>
      ) : (
        <g className="batt-blink">
          {[34, 66].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="60" rx="11" ry="13" fill="#fff" stroke={INK} strokeWidth="2.5" />
              <circle cx={x} cy={mood === "tired" ? 66 : 62} r={mood === "happy" ? 7 : 6} fill={INK} />
              <circle cx={x + 2.5} cy={mood === "tired" ? 63.5 : 59} r="2.6" fill="#fff" />
              {mood === "happy" && <circle cx={x - 2.5} cy="65" r="1.3" fill="#fff" />}
            </g>
          ))}
        </g>
      )}
      {/* Heavy lids slope outwards when she is running low. */}
      {mood === "tired" && <path d="M22 57l23-8M78 57l-23-8" {...line} />}
      {mood === "happy" && (
        <>
          <ellipse cx="22" cy="80" rx="6" ry="4" fill="#ff8fab" opacity="0.8" />
          <ellipse cx="78" cy="80" rx="6" ry="4" fill="#ff8fab" opacity="0.8" />
          <path d="M37 79q13 20 26 0z" fill={INK} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
          <path d="M44 87q6-4 12 0-6 5-12 0z" fill="#ff8fab" />
        </>
      )}
      {mood === "calm" && <path d="M41 83q9 7 18 0" {...line} />}
      {mood === "tired" && (
        <>
          <path d="M40 88q10-9 20 0" {...line} />
          <path d="M83 36q7 10 0 14-7-4 0-14z" fill="#8ed3ff" stroke={INK} strokeWidth="1.5" />
        </>
      )}
      {mood === "asleep" && <ellipse cx="50" cy="83" rx="5" ry="4" fill={INK} />}
    </g>
  );
}

/** Her battery as a little character. `level` is 0-100, or null before she has checked in. */
export function Battery({ level, name }: { level: number | null; name: string }) {
  const clip = useId();
  const surface = level === null ? BOTTOM : BOTTOM - ((BOTTOM - TOP) * level) / 100;
  return (
    <svg viewBox="0 0 100 150" role="img" aria-label={level === null ? `${name} hasn't checked in yet` : `${name}'s battery: ${level}%`}
      className="batt-bob h-28 w-[4.7rem] overflow-visible sm:h-32 sm:w-[5.35rem]">
      <clipPath id={clip}><rect x="12" y={TOP - 1} width="76" height={BOTTOM - TOP + 2} rx="20" /></clipPath>
      <rect x="35" y="2" width="30" height="14" rx="5" fill="var(--color-ink)" />
      <rect x="8" y="12" width="84" height="134" rx="25" fill="#fbf8f9" />

      {level !== null && (
        <g clipPath={`url(#${clip})`}>
          <g transform={`translate(0 ${surface})`}>
            <g className="batt-rise">
              <path d={wave(9)} fill={colorFor(level)} opacity="0.55" className="batt-wave-slow" />
              <path d={wave(7)} transform="translate(0 3)" fill={colorFor(level)} className="batt-wave" />
            </g>
          </g>
          {[[26, 0], [52, 1.1], [74, 2.3]].map(([x, delay]) => (
            <circle key={x} cx={x} cy={BOTTOM - 4} r="2.4" fill="#fff" className="batt-bubble" style={{ animationDelay: `${delay}s`, ["--rise" as string]: `${surface - BOTTOM + 12}px` }} />
          ))}
        </g>
      )}

      <rect x="8" y="12" width="84" height="134" rx="25" fill="none" stroke="var(--color-ink)" strokeWidth="5" />
      <Face mood={moodFor(level)} />
      <text x="50" y="124" textAnchor="middle" fontSize="23" fontWeight="700" fill={INK} stroke="#fff" strokeWidth="4.5" strokeLinejoin="round" paintOrder="stroke" className="font-display">
        {level === null ? "?" : `${level}%`}
      </text>
    </svg>
  );
}
