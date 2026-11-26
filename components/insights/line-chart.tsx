"use client";
import { motion } from "motion/react";
import { useState } from "react";
import { useWidth } from "./use-width";

export type Series = { name: string; color: string; values: (number | null)[] };

const H = 190;
const PAD = { top: 12, right: 12, bottom: 24, left: 28 };

/** Interactive line chart. Hover, tap or use arrow keys to read a point. */
export function LineChart({ labels, series, min, max, ticks, format, label }: {
  labels: string[]; series: Series[]; min: number; max: number; ticks: number[]; format: (v: number) => string; label: string;
}) {
  const [ref, width] = useWidth();
  const [picked, setPicked] = useState<number | null>(null);
  const n = labels.length;
  const lastWithData = labels.reduce((last, _, i) => (series.some((s) => s.values[i] !== null) ? i : last), 0);
  const active = picked !== null && picked < n ? picked : lastWithData;
  const innerW = Math.max(0, width - PAD.left - PAD.right);
  const x = (i: number) => PAD.left + (n > 1 ? (i / (n - 1)) * innerW : innerW / 2);
  const y = (v: number) => PAD.top + (1 - (v - min) / (max - min || 1)) * (H - PAD.top - PAD.bottom);

  /** Connect points, breaking the line when more than 3 entries are missing. */
  const path = (values: (number | null)[]) => {
    let d = "", prev = -99;
    values.forEach((v, i) => {
      if (v === null) return;
      d += `${i - prev > 4 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
      prev = i;
    });
    return d;
  };
  const move = (e: React.PointerEvent<SVGSVGElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    setPicked(Math.max(0, Math.min(n - 1, Math.round(((px - PAD.left) / (innerW || 1)) * (n - 1)))));
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setPicked(Math.max(0, Math.min(n - 1, active + (e.key === "ArrowRight" ? 1 : -1))));
  };
  const xTicks = [...new Set([0, Math.floor((n - 1) / 2), n - 1])];

  return (
    <div>
      <div aria-live="polite" className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="font-semibold">{labels[active]}</span>
        {series.map((s) => (
          <span key={s.name} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ background: s.color }} />
            <span className="text-muted">{s.name}</span>
            <span className="font-semibold tabular-nums">{s.values[active] === null ? "–" : format(s.values[active]!)}</span>
          </span>
        ))}
      </div>
      <div ref={ref} style={{ height: H }}>
        {width > 0 && (
          <svg width={width} height={H} role="group" aria-label={`${label}. Use left and right arrow keys to read values.`} tabIndex={0} onKeyDown={onKey}
            onPointerMove={move} onPointerDown={move} className="touch-pan-y rounded-xl select-none">
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--color-line)" />
                <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--color-muted)">{t}</text>
              </g>
            ))}
            {xTicks.map((i) => (
              <text key={i} x={x(i)} y={H - 6} fontSize="11" fill="var(--color-muted)" textAnchor={n === 1 ? "middle" : i === 0 ? "start" : i === n - 1 ? "end" : "middle"}>{labels[i]}</text>
            ))}
            <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={H - PAD.bottom} stroke="var(--color-muted)" strokeDasharray="3 4" />
            {series.map((s) => (
              <g key={s.name}>
                <motion.path key={`${n}-${width}`} d={path(s.values)} fill="none" stroke={s.color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"
                  initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
                {s.values.map((v, i) => v !== null && (n <= 31 || i === active) && (
                  <circle key={i} cx={x(i)} cy={y(v)} r={i === active ? 6 : 3.5} fill={s.color} stroke="var(--color-paper)" strokeWidth={2} />
                ))}
              </g>
            ))}
          </svg>
        )}
      </div>
    </div>
  );
}
