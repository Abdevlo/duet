import { Glyph } from "@/components/ui/glyph";
import Link from "next/link";
import { IconChevronLeft } from "@tabler/icons-react";

/** Shared frame for the hub widgets. */
export function PlayCard({ emoji, title, hint, aside, className = "", tint = "bg-peach", children }: {
  emoji: string; title: string; hint?: string; aside?: React.ReactNode; className?: string; tint?: string; children: React.ReactNode;
}) {
  return (
    <section className={`panel animate-rise flex flex-col ${className}`}>
      <header className="mb-4 flex items-center gap-3">
        <span aria-hidden className={`grid size-11 shrink-0 place-items-center rounded-2xl text-2xl ${tint}`}><Glyph name={emoji} /></span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm">{title}</h2>
          {hint && <p className="text-sm text-muted">{hint}</p>}
        </div>
        {aside}
      </header>
      {children}
    </section>
  );
}

export function BackLink() {
  return (
    <Link href="/play" className="neu mb-3 inline-flex items-center gap-1 rounded-full bg-cream py-1.5 pr-4 pl-2 text-sm font-medium text-muted transition hover:text-ink active:scale-95">
      <IconChevronLeft size={16} />Play
    </Link>
  );
}
