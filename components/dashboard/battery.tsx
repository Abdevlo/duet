import { useId } from "react";

// Theme variables, so it follows the day and night palettes like the rest of the app.
const INK = "var(--color-ink)";
/** Inside of the battery, in viewBox units. */
const TOP = 17, BOTTOM = 141;

/** Two wavelengths wider than the battery, so sliding it by one wavelength loops without a seam. */
const wave = (height: number) => `M-74 0q18.5 ${-height} 37 0t37 0t37 0t37 0t37 0t37 0V140H-74Z`;

/** Pastel traffic lights: pink-red when low, butter amber, then mint green. */
const colorFor = (level: number | null) => (level === null ? "var(--color-muted)" : level < 35 ? "#f4949f" : level < 65 ? "#f8cd7a" : "#8bd6b8");

type Mood = "asleep" | "tired" | "calm" | "happy";
const moodFor = (level: number | null): Mood => (level === null ? "asleep" : level < 35 ? "tired" : level < 65 ? "calm" : "happy");

/** Small, soft features: dot eyes with a glint, thin lines, rosy cheeks. */
function Face({ mood }: { mood: Mood }) {
  const line = { fill: "none", stroke: INK, strokeWidth: 2.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <g>
      {mood !== "tired" && (
        <g fill="#ff8fab" opacity="0.55">
          <ellipse cx="25" cy="73" rx="6.5" ry="4" />
          <ellipse cx="75" cy="73" rx="6.5" ry="4" />
        </g>
      )}
      {mood === "asleep" ? (
        <>
          <path d="M30 63q6 6 12 0M58 63q6 6 12 0" {...line} />
          <text x="68" y="44" fontSize="15" fill="var(--color-muted)" className="batt-zz font-display">z</text>
        </>
      ) : mood === "happy" ? (
        <path d="M30 66q6-9 12 0M58 66q6-9 12 0" {...line} />
      ) : (
        <g className="batt-blink">
          {[36, 64].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="63" rx="5.5" ry={mood === "tired" ? 5 : 6.5} fill={INK} />
              <circle cx={x + 1.8} cy="60.8" r="1.9" fill="var(--color-paper)" />
            </g>
          ))}
        </g>
      )}
      {mood === "tired" && (
        <>
          <path d="M28 55l13-4M72 55l-13-4" {...line} />
          <path d="M45 80q5-5 10 0" {...line} />
          <path d="M80 43q5 7 0 10-5-3 0-10z" fill="#8ed3ff" />
        </>
      )}
      {mood === "happy" && <path d="M43 73q7 11 14 0z" {...line} fill={INK} />}
      {mood === "calm" && <path d="M44 74q6 6 12 0" {...line} />}
      {mood === "asleep" && <path d="M46 76q4 3 8 0" {...line} />}
    </g>
  );
}

/** Her battery as a little character. `level` is 0-100, or null before she has checked in. */
export function Battery({ level, name }: { level: number | null; name: string }) {
  const clip = useId();
  const color = colorFor(level);
  const surface = level === null ? BOTTOM : BOTTOM - ((BOTTOM - TOP) * level) / 100;
  return (
    <svg viewBox="0 0 100 150" role="img" aria-label={level === null ? `${name} hasn't checked in yet` : `${name}'s battery: ${level}%`}
      className="batt-bob drop-shadow-[0_6px_14px_rgb(112_72_108/0.18)] h-28 w-[4.7rem] overflow-visible sm:h-32 sm:w-[5.35rem]">
      <clipPath id={clip}><rect x="13" y={TOP} width="74" height={BOTTOM - TOP} rx="23" /></clipPath>
      <rect x="37" y="3" width="26" height="14" rx="6" fill={color} opacity="0.8" />
      <rect x="8" y="12" width="84" height="134" rx="28" fill="var(--color-paper)" />

      {level !== null && (
        <g clipPath={`url(#${clip})`}>
          <g transform={`translate(0 ${surface})`}>
            <g className="batt-rise batt-liquid">
              <path d={wave(9)} fill={color} opacity="0.4" className="batt-wave-slow" />
              <path d={wave(7)} transform="translate(0 3)" fill={color} opacity="0.7" className="batt-wave" />
            </g>
          </g>
          {[[26, 0], [52, 1.1], [74, 2.3]].map(([x, delay]) => (
            <circle key={x} cx={x} cy={BOTTOM - 4} r="2.4" fill="#fff" className="batt-bubble" style={{ animationDelay: `${delay}s`, ["--rise" as string]: `${surface - BOTTOM + 12}px` }} />
          ))}
        </g>
      )}

      <rect x="8" y="12" width="84" height="134" rx="28" fill="none" stroke={color} strokeOpacity="0.8" strokeWidth="4" strokeDasharray={level === null ? "7 7" : undefined} />
      {/* A glassy highlight. */}
      <path d="M19 40v52" stroke="#fff" strokeOpacity="0.4" strokeWidth="4" strokeLinecap="round" />
      <Face mood={moodFor(level)} />
      <text x="50" y="119" textAnchor="middle" fontSize="21" fill={INK} stroke="var(--color-paper)" strokeWidth="3.5" strokeLinejoin="round" paintOrder="stroke" className="font-display">
        {level === null ? "?" : `${level}%`}
      </text>
    </svg>
  );
}
