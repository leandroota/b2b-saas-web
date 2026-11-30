"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CHART_STAGGER, HERO_NUMBER, arcPath } from "./chart-utils";
import { CountUp } from "./count-up";
import { useChartReveal } from "./use-chart-reveal";

export interface DonutSlice {
  key: string;
  label: string;
  value: number;
  colorClass: string;
}

interface DonutChartProps {
  slices: DonutSlice[];
  /** Texto abaixo do total no centro (ex.: "projetos") */
  unitLabel: string;
  /** Nome do gráfico, usado no aria-label */
  title: string;
  className?: string;
}

const SIZE = 200;
const C = SIZE / 2;
const STROKE = 22;
const R = C - STROKE / 2 - 6;
const GAP_DEG = 3; // vão visível entre segmentos
const CAP_DEG = (STROKE / 2 / R) * (180 / Math.PI); // meia largura da ponta arredondada

/** Donut com segmentos de pontas arredondadas, vãos pequenos e destaque por hover/foco. */
export function DonutChart({
  slices,
  unitLabel,
  title,
  className,
}: DonutChartProps) {
  const { ref, active, reduced, transition } = useChartReveal();
  const [hovered, setHovered] = useState<string | null>(null);
  const total = slices.reduce((s, x) => s + x.value, 0);
  const visible = slices.filter((s) => s.value > 0);
  const hot = slices.find((s) => s.key === hovered);

  let cursor = 0;
  const segments = visible.map((s) => {
    const span = (s.value / total) * 360;
    const seg = { ...s, from: cursor, to: cursor + span, span };
    cursor += span;
    return seg;
  });

  const summary = slices.map((s) => `${s.label}: ${s.value}`).join("; ");
  const single = visible.length === 1;

  return (
    <div ref={ref} className={cn("@container", className)}>
      <div className="flex flex-col items-center gap-5 @md:flex-row">
        <div className="relative aspect-square w-full max-w-[180px] shrink-0">
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            role="img"
            aria-label={`${title}. Total ${total} ${unitLabel}. ${summary}`}
            className="size-full"
          >
            <circle
              cx={C}
              cy={C}
              r={R}
              fill="none"
              stroke="currentColor"
              strokeOpacity={0.1}
              strokeWidth={STROKE}
              className="text-foreground"
            />
            {total > 0 &&
              segments.map((s, i) => {
                const pad = single ? 0 : GAP_DEG / 2 + CAP_DEG;
                const from = s.from + pad;
                const to = Math.max(s.to - pad, from + 0.01);
                const dimmed = hovered !== null && hovered !== s.key;
                const props = {
                  fill: "none" as const,
                  stroke: "currentColor",
                  strokeWidth: hovered === s.key ? STROKE + 4 : STROKE,
                  strokeLinecap: "round" as const,
                  pathLength: 1,
                  strokeDasharray: 1,
                  initial: { strokeDashoffset: 1, opacity: 0 },
                  animate: active
                    ? { strokeDashoffset: 0, opacity: 1 }
                    : undefined,
                  transition: {
                    strokeDashoffset: transition(i * CHART_STAGGER),
                    opacity: {
                      duration: 0.05,
                      delay: reduced ? 0 : i * CHART_STAGGER,
                    },
                  },
                  onMouseEnter: () => setHovered(s.key),
                  onMouseLeave: () => setHovered(null),
                  style: { transition: "stroke-width 200ms ease-out", filter: "drop-shadow(0 3px 8px color-mix(in oklab, currentColor 35%, transparent))" },
                };
                return (
                  <g
                    key={s.key}
                    className={s.colorClass}
                    style={{
                      opacity: dimmed ? 0.3 : 1,
                      transition: "opacity 200ms ease-out",
                    }}
                  >
                    {single ? (
                      <motion.circle
                        cx={C}
                        cy={C}
                        r={R}
                        transform={`rotate(-90 ${C} ${C})`}
                        {...props}
                      />
                    ) : (
                      <motion.path d={arcPath(C, C, R, from, to)} {...props} />
                    )}
                  </g>
                );
              })}
          </svg>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            <p className="text-[3.5rem]">
              {hot ? (
                <span className={HERO_NUMBER}>{hot.value}</span>
              ) : (
                <CountUp value={total} active={active} reduced={reduced} className={HERO_NUMBER} />
              )}
            </p>
            <p className="mt-0.5 max-w-[90px] text-[10px] font-bold uppercase tracking-[0.12em] text-foreground/70">
              {hot ? hot.label : unitLabel}
            </p>
          </div>
        </div>

        <ul className="grid w-full gap-1" onMouseLeave={() => setHovered(null)}>
          {slices.map((s) => (
            <li key={s.key}>
              <button
                type="button"
                onMouseEnter={() => setHovered(s.key)}
                onFocus={() => setHovered(s.key)}
                onBlur={() => setHovered(null)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary",
                  hovered === s.key
                    ? "bg-foreground/[0.07]"
                    : "hover:bg-foreground/[0.05]",
                )}
              >
                <span
                  className={cn(
                    "size-3 shrink-0 rounded-full bg-current",
                    s.colorClass,
                  )}
                  aria-hidden
                />
                <span className="text-sm font-semibold text-foreground">
                  {s.label}
                </span>
                <span className="ml-auto font-mono text-sm font-bold text-foreground">
                  {s.value}
                </span>
                <span className="w-10 text-right text-xs text-foreground/70">
                  {total ? Math.round((s.value / total) * 100) : 0}%
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
