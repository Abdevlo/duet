import { IconLock } from "@tabler/icons-react";

/** Marks an answer the partner will not see. */
export function PrivateBadge() {
  return (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ink/5 px-2.5 py-1 text-xs font-medium text-muted">
      <IconLock size={12} aria-hidden />
      Only you
    </span>
  );
}
