"use client";

import { useEffect, useState } from "react";
import { animate, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CHART_DURATION, CHART_EASE, HERO_NUMBER, HERO_UNIT, arcPath, polar } from "./chart-utils";
import { CountUp } from "./count-up";
import { useChartReveal } from "./use-chart-reveal";

interface GaugeArcProps {
    /** 0..100 */
    value: number;
    /** Ritmo esperado hoje, 0..100 (marcador no arco) */
    expected: number;
    label: string;
    className?: string;
}

const W = 300;
const H = 190;
const CX = W / 2;
const CY = 156;
const R = 116;
const STROKE = 20;
const KNOB = 15;

/** Medidor em semicírculo: régua de marcações, arco em degradê com brilho e botão na ponta. */
export function GaugeArc({ value, expected, label, className }: GaugeArcProps) {
    const { ref, active, reduced, transition } = useChartReveal();
    const target = Math.max(0, Math.min(100, value)) / 100;
    const [prog, setProg] = useState(0);
    useEffect(() => {
        if (!active || reduced) return;
        const c = animate(0, target, { duration: CHART_DURATION, ease: CHART_EASE, onUpdate: setProg });
        return () => c.stop();
    }, [active, reduced, target]);
    const knob = polar(CX, CY, R, -90 + (reduced ? target : prog) * 180);
    const track = arcPath(CX, CY, R, -90, 90);
    const exp = Math.max(0, Math.min(100, expected)) / 100;
    const markerAngle = -90 + exp * 180;
    const m1 = polar(CX, CY, R - STROKE / 2 - 16, markerAngle);
    const m2 = polar(CX, CY, R - STROKE / 2 - 5, markerAngle);
    const ticks = Array.from({ length: 11 }, (_, i) => {
        const major = i % 5 === 0;
        const a = -90 + i * 18;
        return { a, major, p1: polar(CX, CY, R + STROKE / 2 + 7, a), p2: polar(CX, CY, R + STROKE / 2 + (major ? 17 : 12), a) };
    });

    return (
        <div ref={ref} className={cn("relative mx-auto w-full max-w-[320px]", className)}>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label}: ${value}% concluído; ritmo esperado hoje ${expected}%`} className="w-full overflow-visible">
                <defs>
                    <linearGradient id="gauge-grad" gradientUnits="userSpaceOnUse" x1={CX - R} y1={CY} x2={CX + R} y2={CY}>
                        <stop offset="0%" stopColor="currentColor" className="text-sky-500 dark:text-sky-400" />
                        <stop offset="100%" stopColor="currentColor" className="text-primary" />
                    </linearGradient>
                </defs>

                {ticks.map((t, i) => (
                    <line key={i} x1={t.p1.x} y1={t.p1.y} x2={t.p2.x} y2={t.p2.y} stroke="currentColor" strokeOpacity={t.major ? 0.45 : 0.22} strokeWidth={t.major ? 2.5 : 2} strokeLinecap="round" className="text-foreground" />
                ))}

                <path d={track} fill="none" stroke="currentColor" strokeOpacity={0.1} strokeWidth={STROKE} strokeLinecap="round" className="text-foreground" />
                <motion.path
                    d={track}
                    fill="none"
                    stroke="url(#gauge-grad)"
                    strokeWidth={STROKE}
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray={1}
                    style={{ filter: "drop-shadow(0 4px 12px color-mix(in oklab, var(--primary) 45%, transparent))" }}
                    initial={{ strokeDashoffset: 1, opacity: 0 }}
                    animate={active ? { strokeDashoffset: 1 - target, opacity: target > 0.005 ? 1 : 0 } : undefined}
                    transition={{ strokeDashoffset: transition(0), opacity: { duration: 0.05 } }}
                />

                {/* botão na ponta do arco */}
                {active && target > 0.005 && (
                    <g>
                        <circle cx={knob.x} cy={knob.y} r={KNOB + 6} className="fill-primary/15" />
                        <circle cx={knob.x} cy={knob.y} r={KNOB - 3} className="fill-card stroke-primary" strokeWidth={5} />
                    </g>
                )}

                {/* ritmo esperado */}
                <motion.line
                    x1={m1.x} y1={m1.y} x2={m2.x} y2={m2.y}
                    stroke="currentColor" strokeWidth={3} strokeLinecap="round"
                    className="text-foreground"
                    initial={{ opacity: 0 }}
                    animate={active ? { opacity: 0.85 } : undefined}
                    transition={reduced ? { duration: 0 } : { duration: 0.5, delay: 1 }}
                />
                <text x={CX - R} y={CY + 30} textAnchor="middle" className="fill-current text-[11px] font-semibold text-foreground/65">0</text>
                <text x={CX + R} y={CY + 30} textAnchor="middle" className="fill-current text-[11px] font-semibold text-foreground/65">100</text>
            </svg>
            <div className="pointer-events-none absolute inset-x-0 bottom-3 text-center">
                <p className="text-[4.25rem]">
                    <CountUp value={value} active={active} reduced={reduced} suffix="%" className={HERO_NUMBER} suffixClassName={HERO_UNIT} />
                </p>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/70">{label}</p>
            </div>
        </div>
    );
}
