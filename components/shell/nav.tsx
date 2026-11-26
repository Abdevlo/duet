"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { IconBell, IconCalendarHeart, IconChartLine, IconDeviceGamepad2, IconHistory, IconHome, IconMail, IconMenu2, IconPlus, IconSettings } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import { Sheet } from "@/components/ui/sheet";
import { Avatar } from "@/components/ui/display";
import type { PublicUser } from "@/lib/types";

const LINKS = [
  { href: "/", label: "Home", icon: IconHome },
  { href: "/calendar", label: "Calendar", icon: IconCalendarHeart },
  { href: "/checkin", label: "Check-in", icon: IconPlus },
  { href: "/play", label: "Play", icon: IconDeviceGamepad2 },
  { href: "/notes", label: "Love notes", icon: IconMail },
  { href: "/timeline", label: "Timeline", icon: IconHistory },
  { href: "/insights", label: "Insights", icon: IconChartLine },
  { href: "/reminders", label: "Reminders", icon: IconBell },
  { href: "/settings", label: "Settings", icon: IconSettings },
];
const TABS = LINKS.slice(0, 4);
const MORE = LINKS.slice(4);

const isActive = (path: string, href: string) => (href === "/" ? path === "/" : path.startsWith(href));
const Badge = ({ n }: { n: number }) => (n ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[11px] font-semibold text-white">{n > 9 ? "9+" : n}</span> : null);

/** Keeps the two phones roughly in sync without websockets. */
function AutoRefresh() {
  const router = useRouter();
  useEffect(() => {
    const refresh = () => document.visibilityState === "visible" && !document.querySelector('[role="dialog"]') && router.refresh();
    const t = setInterval(refresh, 30_000);
    document.addEventListener("visibilitychange", refresh);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", refresh); };
  }, [router]);
  return null;
}

export function Nav({ me, partner, unread }: { me: PublicUser; partner: PublicUser; unread: number }) {
  const path = usePathname();
  const [more, setMore] = useState(false);
  useEffect(() => setMore(false), [path]);
  return (
    <>
      <AutoRefresh />
      {/* Desktop rail */}
      <aside className="fixed inset-y-4 left-4 z-30 hidden w-56 flex-col rounded-4xl border border-white/80 bg-paper/85 p-4 backdrop-blur lg:flex">
        <Link href="/" className="mb-5 flex justify-center">
          <img src="/icon-logo.png" alt="Home" className="w-24" />
        </Link>
        <nav aria-label="Main" className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={isActive(path, href) ? "page" : undefined}
              className={`relative flex items-center gap-3 rounded-2xl px-3 py-2.5 font-medium transition ${isActive(path, href) ? "text-ink" : "text-muted hover:text-ink"}`}>
              {isActive(path, href) && <motion.span layoutId="rail" className="absolute inset-0 rounded-2xl bg-accent/12" />}
              <Icon size={19} className="relative" />
              <span className="relative flex-1">{label}</span>
              {href === "/notes" && <Badge n={unread} />}
            </Link>
          ))}
        </nav>
        <Link href="/settings" className="mt-3 flex items-center gap-2 rounded-2xl bg-cream p-2.5">
          <span className="flex -space-x-3"><Avatar user={me} size={34} /><Avatar user={partner} size={34} /></span>
          <span className="truncate text-sm font-medium">{me.name}</span>
        </Link>
      </aside>

      {/* Mobile tab bar */}
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-between rounded-full border border-white bg-paper/95 px-2 py-1.5 backdrop-blur">
          {[TABS[0], TABS[1], TABS[2], TABS[3]].map(({ href, label, icon: Icon }) =>
            href === "/checkin" ? (
              <Link key={href} href={href} aria-label={label} className="neu -mt-8 grid size-15 place-items-center rounded-full bg-accent text-white ring-4 ring-cream transition active:scale-90">
                <Icon size={28} />
              </Link>
            ) : (
              <Link key={href} href={href} aria-current={isActive(path, href) ? "page" : undefined}
                className={`flex w-16 flex-col items-center gap-0.5 py-1 text-[11px] font-medium ${isActive(path, href) ? "text-accent" : "text-muted"}`}>
                <Icon size={21} />{label}
              </Link>
            ),
          )}
          <button type="button" onClick={() => setMore(true)} aria-haspopup="dialog"
            className={`relative flex w-16 flex-col items-center gap-0.5 py-1 text-[11px] font-medium ${MORE.some((m) => isActive(path, m.href)) ? "text-accent" : "text-muted"}`}>
            <IconMenu2 size={21} />More
            {unread > 0 && <span className="absolute top-0 right-3"><Badge n={unread} /></span>}
          </button>
        </div>
      </nav>

      <Sheet open={more} onClose={() => setMore(false)} title="More">
        <div className="grid grid-cols-3 gap-3">
          {MORE.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} onClick={() => setMore(false)} className="neu relative flex flex-col items-center gap-2 rounded-3xl bg-cream py-5 text-sm font-medium transition active:scale-95">
              <Icon size={24} className="text-accent" />{label}
              {href === "/notes" && unread > 0 && <span className="absolute top-2 right-2"><Badge n={unread} /></span>}
            </Link>
          ))}
        </div>
      </Sheet>
    </>
  );
}
