import { Glyph } from "@/components/ui/glyph";
export function Section({ emoji, title, hint, children }: { emoji: string; title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="panel animate-rise">
      <div className="mb-4 flex items-start gap-3">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-2xl bg-cream text-xl"><Glyph name={emoji} /></span>
        <div className="min-w-0">
          <h2 className="text-sm">{title}</h2>
          {hint && <p className="text-sm text-muted">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}
