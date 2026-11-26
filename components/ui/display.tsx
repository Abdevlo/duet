import { Glyph } from "@/components/ui/glyph";
import type { PublicUser } from "@/lib/types";

/** Circular progress. `value` is 0..1. Children are centred. */
export function Ring({ value, size = 96, stroke = 10, color = "var(--accent)", track = "rgb(45 27 54 / 0.08)", children, label }: {
  value: number; size?: number; stroke?: number; color?: string; track?: string; children?: React.ReactNode; label?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value || 0));
  return (
    <div className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} role="img" aria-label={label ?? `${Math.round(v * 100)}%`}>
      <svg width={size} height={size} className="absolute -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v)} opacity={v ? 1 : 0} style={{ transition: "stroke-dashoffset .9s cubic-bezier(.2,.8,.2,1)" }} />
      </svg>
      <div className="relative text-center">{children}</div>
    </div>
  );
}

export function Avatar({ user, size = 44 }: { user: PublicUser; size?: number }) {
  return (
    <span title={user.name} style={{ width: size, height: size }}
      className={`block shrink-0 overflow-hidden rounded-full ring-3 ring-white ${user.role === "her" ? "bg-peach" : "bg-lilac"}`}>
      <img src={`/icon-face-${user.role}.png`} alt={user.name} className="size-full object-contain p-[4%]" />
    </span>
  );
}

export function PageHeader({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: React.ReactNode }) {
  return (
    <header className="mb-6 flex items-end justify-between gap-3">
      <div className="min-w-0">
        {eyebrow && <p className="text-sm font-medium text-muted">{eyebrow}</p>}
        <h1 className="text-[1.6rem] sm:text-3xl">{title}</h1>
      </div>
      {action}
    </header>
  );
}

export function EmptyState({ emoji, title, children, action }: { emoji: string; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-4xl border-2 border-dashed border-line px-6 py-10 text-center">
      <div aria-hidden className="animate-float mb-3 text-5xl"><Glyph name={emoji} /></div>
      <h3 className="text-sm">{title}</h3>
      {children && <p className="mt-1 max-w-xs text-sm text-muted">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
