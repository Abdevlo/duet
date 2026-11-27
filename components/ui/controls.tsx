"use client";
import { Glyph } from "@/components/ui/glyph";
import { motion } from "motion/react";
import { IconLoader2 } from "@tabler/icons-react";
import { useId } from "react";
import { MOODS, type Role } from "@/lib/constants";
import { MoodFace } from "./mood-face";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "soft" | "ghost" | "danger"; size?: "sm" | "md" | "lg"; loading?: boolean };
const VARIANTS = {
  primary: "bg-accent text-white hover:brightness-105",
  soft: "bg-cream text-ink",
  ghost: "bg-cream text-muted hover:text-ink",
  danger: "bg-cream text-coral",
};
const SIZES = { sm: "h-9 px-4 text-sm", md: "h-11 px-5 text-[15px]", lg: "h-13 px-7 text-base" };

export function Button({ variant = "primary", size = "md", loading, className = "", children, disabled, type = "button", ...rest }: ButtonProps) {
  return (
    <button type={type} disabled={disabled || loading} {...rest}
      className={`neu inline-flex items-center justify-center gap-2 rounded-full font-medium transition active:scale-95 disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}>
      {loading && <IconLoader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}

export function Segmented<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-label={label} className="no-scrollbar flex gap-1 overflow-x-auto rounded-full bg-ink/5 p-1.5">
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} onClick={() => onChange(o.value)}
          className={`relative flex-1 rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap transition ${value === o.value ? "text-ink" : "text-muted"}`}>
          {value === o.value && <motion.span layoutId={id} className="neu absolute inset-0 rounded-full bg-cream" transition={{ type: "spring", damping: 28, stiffness: 340 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function MoodPicker({ who, value, onChange, label = "Mood", large }: { who: Role; value: number | null; onChange: (v: number) => void; label?: string; large?: boolean }) {
  return (
    <div role="radiogroup" aria-label={label} className={large ? "-mx-3 flex justify-between gap-0.5 py-4 sm:mx-0 sm:gap-2" : "flex justify-between gap-1"}>
      {MOODS.map((m) => (
        <motion.button key={m.value} type="button" role="radio" aria-checked={value === m.value} aria-label={m.label} onClick={() => onChange(m.value)}
          whileTap={{ scale: 0.85 }} animate={{ scale: value === m.value ? 1.12 : 1, opacity: value && value !== m.value ? 0.45 : 1 }}
          className="flex min-w-0 flex-1 flex-col items-center gap-1.5 py-1">
          <MoodFace who={who} value={m.value} size={56} className={`h-auto! w-full! ${large ? (who === "her" ? "max-w-72 aspect-[22/31]" : "max-w-52 aspect-square") : "max-w-16 aspect-square"}`} />
          <span className={`font-medium text-muted ${large ? "text-xs sm:text-base" : "text-xs"}`}>{m.label}</span>
        </motion.button>
      ))}
    </div>
  );
}

/** Multi-select tiles with emoji icons. */
export function ChipSelect({ options, selected, onChange, label }: { options: readonly { id: string; label: string; emoji: string }[]; selected: string[]; onChange: (ids: string[]) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o.id);
        return (
          <motion.button key={o.id} type="button" aria-pressed={on} whileTap={{ scale: 0.9 }}
            onClick={() => onChange(on ? selected.filter((s) => s !== o.id) : [...selected, o.id])}
            className={`neu flex items-center gap-2 rounded-2xl border-2 px-3.5 py-2.5 text-sm font-medium transition-colors ${on ? "border-accent bg-accent/10" : "border-transparent bg-cream"}`}>
            <span aria-hidden className="text-lg"><Glyph name={o.emoji} /></span>
            {o.label}
          </motion.button>
        );
      })}
    </div>
  );
}

/** 1..n tappable scale rendered as growing bars. */
export function Scale({ value, onChange, labels, label }: { value: number | null; onChange: (v: number) => void; labels: string[]; label: string }) {
  return (
    <div>
      <div role="radiogroup" aria-label={label} className="flex h-16 items-end gap-2">
        {labels.map((l, i) => (
          <button key={l} type="button" role="radio" aria-checked={value === i + 1} aria-label={l} onClick={() => onChange(i + 1)} className="flex h-full flex-1 items-end">
            <span className={`block w-full rounded-xl transition-all ${value && i < value ? "bg-accent" : "bg-ink/8"}`} style={{ height: `${40 + (60 * (i + 1)) / labels.length}%` }} />
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-sm font-medium text-muted">{value ? labels[value - 1] : "Tap to rate"}</p>
    </div>
  );
}

export function Slider({ value, onChange, min = 0, max = 10, step = 1, label, format = String }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label: string; format?: (v: number) => string }) {
  return (
    <label className="block">
      <span className="mb-3 flex items-baseline justify-between">
        <span className="text-sm font-medium text-muted">{label}</span>
        <span className="text-xl font-semibold tabular-nums">{format(value)}</span>
      </span>
      <input type="range" className="slider" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--fill": `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties} />
    </label>
  );
}

export function Switch({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} disabled={disabled} onClick={() => onChange(!checked)} className="flex w-full items-center justify-between gap-4 py-2 text-left disabled:opacity-50">
      <span>
        <span className="block font-medium">{label}</span>
        {hint && <span className="block text-sm text-muted">{hint}</span>}
      </span>
      <span className={`flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition ${checked ? "justify-end bg-accent" : "justify-start bg-ink/15"}`}>
        <motion.span layout className="block size-5 rounded-full bg-[#fff]" />
      </span>
    </button>
  );
}
