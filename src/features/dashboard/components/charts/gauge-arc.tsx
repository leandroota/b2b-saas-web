"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { arcPath, polar } from "./chart-utils";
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

const W = 260;
const H = 150;
const CX = W / 2;
const CY = 132;
const R = 106;
const STROKE = 26;

/** Medidor em semicírculo. O marcador indica o ritmo esperado. */
export function GaugeArc({ value, expected, label, className }: GaugeArcProps) {
    const { ref, active, reduced, transition } = useChartReveal();
    const target = Math.max(0, Math.min(100, value)) / 100;
    const track = arcPath(CX, CY, R, -90, 90);
    const markerAngle = -90 + (Math.max(0, Math.min(100, expected)) / 100) * 180;
    const m1 = polar(CX, CY, R - STROKE / 2 - 5, markerAngle);
    const m2 = polar(CX, CY, R + STROKE / 2 + 5, markerAngle);

    return (
        <div ref={ref} className={cn("relative mx-auto w-full max-w-[300px]", className)}>
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${label}: ${value}% concluído; ritmo esperado hoje ${expected}%`} className="w-full">
                <defs>
                    <linearGradient id="gauge-grad" x1="0" y1="0" x2="1" y2="0" className="text-primary">
                        <stop offset="0%" stopColor="currentColor" stopOpacity="0.5" />
                        <stop offset="100%" stopColor="currentColor" stopOpacity="1" />
                    </linearGradient>
                </defs>
                <path d={track} fill="none" stroke="currentColor" strokeOpacity={0.12} strokeWidth={STROKE} strokeLinecap="round" className="text-foreground" />
                <motion.path
                    d={track}
                    fill="none"
                    stroke="url(#gauge-grad)"
                    strokeWidth={STROKE}
                    strokeLinecap="round"
                    pathLength={1}
                    strokeDasharray={1}
                    initial={{ strokeDashoffset: 1, opacity: 0 }}
                    animate={active ? { strokeDashoffset: 1 - target, opacity: target > 0.005 ? 1 : 0 } : undefined}
                    transition={{ strokeDashoffset: transition(0), opacity: { duration: 0.05 } }}
                />
                <motion.line
                    x1={m1.x} y1={m1.y} x2={m2.x} y2={m2.y}
                    stroke="currentColor" strokeWidth={3} strokeLinecap="round"
                    className="text-foreground"
                    initial={{ opacity: 0 }}
                    animate={active ? { opacity: 0.9 } : undefined}
                    transition={reduced ? { duration: 0 } : { duration: 0.5, delay: 1 }}
                />
            </svg>
            <div className="pointer-events-none absolute inset-x-0 bottom-1 text-center">
                <p className="font-mono text-5xl font-bold tracking-tighter text-foreground">
                    <CountUp value={value} active={active} reduced={reduced} suffix="%" />
                </p>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-foreground/70">{label}</p>
            </div>
        </div>
    );
}
