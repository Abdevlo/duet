"use client";
import { AnimatePresence, motion } from "motion/react";
import { IconCalendarCheck, IconChevronLeft, IconChevronRight, IconSparkles } from "@tabler/icons-react";
import { useRef, useState } from "react";
import { dayInfo, type CycleModel, type DayInfo, type Period } from "@/lib/cycle";
import { formatDate, type ISODate } from "@/lib/dates";
import { addMonths, monthOf, monthWeeks, type Month } from "./helpers";

type Band = "logged" | "predicted" | "fertile" | "pms" | null;

const bandOf = (i: DayInfo): Band => (i.period ?? (i.fertile ? "fertile" : i.pms ? "pms" : null));

const BAND_CLASS: Record<Exclude<Band, null>, string> = {
  logged: "bg-coral",
  predicted: "border-y-2 border-dashed border-coral/70 bg-coral/8",
  fertile: "bg-sun",
  pms: "bg-berry/14",
};

type Props = {
  today: ISODate;
  periods: Period[];
  model: CycleModel;
  weekStartsMonday: boolean;
  /** dates on which each partner checked in */
  herDays: Set<ISODate>;
  himDays: Set<ISODate>;
  herName: string;
  himName: string;
  onSelect: (date: ISODate) => void;
};

export function MonthGrid({ today, periods, model, weekStartsMonday, herDays, himDays, herName, himName, onSelect }: Props) {
  const [[month, direction], setView] = useState<[Month, number]>([monthOf(today), 0]);
  const dragged = useRef(false);
  const go = (n: number) => setView(([m]) => [addMonths(m, n), n]);
  const jump = () => setView(([m]) => [monthOf(today), monthOf(today) > m ? 1 : -1]);

  const weeks = monthWeeks(month, weekStartsMonday);
  const infos = weeks.map((week) => week.map((d) => dayInfo(model, periods, d)));
  const title = formatDate(`${month}-01`, { month: "long", year: "numeric" });
  const away = month !== monthOf(today);

  return (
    <section aria-label="Month calendar" className="panel overflow-hidden !px-2 !py-4 sm:!px-5 sm:!py-5">
      <div className="mb-3 flex items-center justify-between gap-2 px-2 sm:px-0">
        <h2 aria-live="polite" className="text-sm sm:text-lg">{title}</h2>
        <div className="flex shrink-0 items-center gap-1">
          <AnimatePresence>
            {away && (
              <motion.button type="button" onClick={jump} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                className="flex h-9 items-center gap-1.5 rounded-full bg-cream px-3 text-sm font-medium transition">
                <IconCalendarCheck size={15} aria-hidden /> Today
              </motion.button>
            )}
          </AnimatePresence>
          <button type="button" onClick={() => go(-1)} aria-label="Previous month" className="grid size-9 place-items-center rounded-full bg-cream transition active:scale-90">
            <IconChevronLeft size={18} />
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Next month" className="grid size-9 place-items-center rounded-full bg-cream transition active:scale-90">
            <IconChevronRight size={18} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center text-xs font-semibold text-muted" aria-hidden>
        {weeks[0].map((d) => <span key={d} className="py-1">{formatDate(d, { weekday: "short" })}</span>)}
      </div>

      <div className="relative overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          <motion.div key={month} custom={direction}
            variants={{
              enter: (d: number) => ({ x: `${d * 60}%`, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: `${d * -60}%`, opacity: 0 }),
            }}
            initial="enter" animate="center" exit="exit" transition={{ type: "spring", damping: 32, stiffness: 300 }}
            drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.35}
            onPointerDownCapture={() => { dragged.current = false; }}
            onDragStart={() => { dragged.current = true; }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60 || info.velocity.x < -500) go(1);
              else if (info.offset.x > 60 || info.velocity.x > 500) go(-1);
            }}>
            {weeks.map((week, w) => (
              <div key={week[0]} className="grid grid-cols-7">
                {week.map((date, d) => {
                  const info = infos[w][d];
                  const band = bandOf(info);
                  const joinsLeft = d > 0 && band !== null && bandOf(infos[w][d - 1]) === band;
                  const joinsRight = d < 6 && band !== null && bandOf(infos[w][d + 1]) === band;
                  const isToday = date === today;
                  const hers = herDays.has(date);
                  const his = himDays.has(date);
                  const label = [
                    formatDate(date, { weekday: "long", day: "numeric", month: "long" }),
                    isToday && "today",
                    info.period === "logged" && "period",
                    info.period === "predicted" && "predicted period",
                    info.fertile && "fertile window",
                    info.ovulation && "estimated ovulation",
                    info.pms && "PMS window",
                    hers && `${herName} checked in`,
                    his && `${himName} checked in`,
                  ].filter(Boolean).join(", ");
                  return (
                    <button key={date} type="button" aria-label={label} aria-current={isToday ? "date" : undefined}
                      onClick={() => { if (!dragged.current) onSelect(date); }}
                      className={`group relative flex h-14 flex-col items-center pt-1.5 sm:h-[4.25rem] ${monthOf(date) === month ? "" : "opacity-35"}`}>
                      {band && (
                        <span aria-hidden className={`absolute top-1.5 h-9 sm:h-11 ${BAND_CLASS[band]} ${joinsLeft ? "left-0" : `left-0.5 rounded-l-full ${band === "predicted" ? "border-l-2" : ""}`} ${joinsRight ? "right-0" : `right-0.5 rounded-r-full ${band === "predicted" ? "border-r-2" : ""}`}`} />
                      )}
                      <span className="relative grid h-9 w-full place-items-center sm:h-11">
                        <span className={`grid size-8 place-items-center rounded-full text-sm font-medium tabular-nums transition group-hover:scale-110 group-active:scale-90 sm:size-9 ${
                          isToday ? "bg-ink font-semibold text-cream" : band === "logged" ? "text-white" : band ? "" : "group-hover:bg-ink/5"
                        } ${info.ovulation ? "border-2 border-[#e69b28]" : ""}`}>
                          {Number(date.slice(8))}
                        </span>
                        {info.ovulation && <IconSparkles aria-hidden size={13} className="absolute top-0 right-0.5 fill-[#e69b28] text-[#e69b28] sm:right-2" />}
                      </span>
                      <span aria-hidden className="mt-1 flex h-1.5 gap-1">
                        {hers && <span className="size-1.5 rounded-full bg-coral" />}
                        {his && <span className="size-1.5 rounded-full bg-[#8f6fd1]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <ul aria-label="Legend" className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-2 border-t border-line px-2 pt-4 text-xs font-medium text-muted">
        <Key label="Period"><span className="h-3 w-5 rounded-full bg-coral" /></Key>
        <Key label="Predicted"><span className="h-3.5 w-5 rounded-full border-2 border-dashed border-coral/70 bg-coral/8" /></Key>
        <Key label="Fertile"><span className="h-3 w-5 rounded-full border border-[#e69b28]/30 bg-sun" /></Key>
        <Key label="Ovulation"><IconSparkles size={13} className="fill-[#e69b28] text-[#e69b28]" /></Key>
        <Key label="PMS"><span className="h-3 w-5 rounded-full bg-berry/14" /></Key>
        <Key label="Today"><span className="size-3 rounded-full bg-ink" /></Key>
        <Key label={`${herName} check-in`}><span className="size-2 rounded-full bg-coral" /></Key>
        <Key label={`${himName} check-in`}><span className="size-2 rounded-full bg-[#8f6fd1]" /></Key>
      </ul>
    </section>
  );
}

function Key({ label, children }: { label: string; children: React.ReactNode }) {
  return <li className="flex items-center gap-1.5"><span aria-hidden className="grid place-items-center">{children}</span>{label}</li>;
}
