"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CHART_STAGGER, HERO_NUMBER, HERO_UNIT, pct } from "./chart-utils";
import { CountUp } from "./count-up";
import { useChartReveal } from "./use-chart-reveal";

export interface RingDatum {
    key: string;
    label: string;
    /** 0..1 */
    ratio: number;
    detail: string;
    /** Classe de cor (text-*) aplicada ao anel; o traço usa currentColor */
    colorClass: string;
}

interface ActivityRingsProps {
    rings: RingDatum[];
    centerValue: number;
    centerLabel: string;
    className?: string;
}

const SIZE = 320;
const C = SIZE / 2;
const STROKE = 20;
const GAP = 5;
const OUTER_R = C - STROKE / 2 - 8;

/** Anéis concêntricos no estilo Fitness. O primeiro anel é o mais externo. */
export function ActivityRings({ rings, centerValue, centerLabel, className }: ActivityRingsProps) {
    const { ref, active, reduced, transition } = useChartReveal();
    const summary = rings.map((r) => `${r.label}: ${pct(r.ratio)}% (${r.detail})`).join("; ");

    return (
        <div ref={ref} className={cn("flex flex-1 flex-col items-center justify-center gap-6", className)}>
            <div className="relative aspect-square w-full max-w-[340px]">
                <svg
                    viewBox={`0 0 ${SIZE} ${SIZE}`}
                    role="img"
                    aria-label={`Anéis de atividade. ${summary}`}
                    className="size-full"
                >
                    <defs>
                        {rings.map((r) => (
                            <linearGradient key={r.key} id={`ring-grad-${r.key}`} x1="0" y1="0" x2="1" y2="1" className={r.colorClass}>
                                <stop offset="0%" stopColor="currentColor" stopOpacity="0.55" />
                                <stop offset="100%" stopColor="currentColor" stopOpacity="1" />
                            </linearGradient>
                        ))}
                    </defs>
                    {rings.map((r, i) => {
                        const radius = OUTER_R - i * (STROKE + GAP);
                        const target = Math.max(0, Math.min(1, r.ratio));
                        return (
                            <g key={r.key} className={r.colorClass}>
                                <circle cx={C} cy={C} r={radius} fill="none" stroke="currentColor" strokeOpacity={0.16} strokeWidth={STROKE} />
                                <motion.circle
                                    cx={C} cy={C} r={radius}
                                    fill="none"
                                    stroke={`url(#ring-grad-${r.key})`}
                                    strokeWidth={STROKE}
                                    strokeLinecap="round"
                                    style={{ filter: "drop-shadow(0 4px 10px color-mix(in oklab, currentColor 40%, transparent))" }}
                                    pathLength={1}
                                    strokeDasharray={1}
                                    transform={`rotate(-90 ${C} ${C})`}
                                    initial={{ strokeDashoffset: 1, opacity: 0 }}
                                    animate={active ? { strokeDashoffset: 1 - target, opacity: target > 0.005 ? 1 : 0 } : undefined}
                                    transition={{ strokeDashoffset: transition(i * CHART_STAGGER * 1.5), opacity: { duration: 0.05, delay: reduced ? 0 : i * CHART_STAGGER * 1.5 } }}
                                />
                            </g>
                        );
                    })}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                    <p className="text-[4.5rem] sm:text-[5.5rem]">
                        <CountUp value={centerValue} active={active} reduced={reduced} suffix="%" className={HERO_NUMBER} suffixClassName={HERO_UNIT} />
                    </p>
                    <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-foreground/75">{centerLabel}</p>
                </div>
            </div>

            <ul className="grid w-full gap-3">
                {rings.map((r) => (
                    <li key={r.key} className="flex items-center gap-3">
                        <span className={cn("size-3 shrink-0 rounded-full bg-current", r.colorClass)} aria-hidden />
                        <span className="text-sm font-semibold text-foreground">{r.label}</span>
                        <span className="ml-auto text-right text-sm text-foreground/75">
                            <span className="font-mono font-bold text-foreground">{pct(r.ratio)}%</span>
                            <span className="ml-2 hidden sm:inline">{r.detail}</span>
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
