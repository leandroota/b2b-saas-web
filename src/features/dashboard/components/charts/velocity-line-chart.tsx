"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { HERO_NUMBER, smoothPath } from "./chart-utils";
import { CountUp } from "./count-up";
import { useChartReveal } from "./use-chart-reveal";

export interface VelocityPoint {
    label: string;
    longLabel: string;
    done: number;
}

interface VelocityLineChartProps {
    points: VelocityPoint[];
    className?: string;
}

const HEIGHT = 240;
const PAD = { top: 20, right: 18, bottom: 34, left: 18 };

/** Linha suave com área em degradê; um ponto acompanha o ponteiro e mostra o valor da semana. */
export function VelocityLineChart({ points, className }: VelocityLineChartProps) {
    const { ref, active, reduced, transition } = useChartReveal();
    const boxRef = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(560);
    const [hover, setHover] = useState<number | null>(null);

    useEffect(() => {
        const el = boxRef.current;
        if (!el) return;
        const ro = new ResizeObserver(([entry]) => setWidth(Math.max(240, entry.contentRect.width)));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);

    const n = points.length;
    const max = Math.max(4, ...points.map((p) => p.done));
    const top = Math.ceil(max / 4) * 4;
    const innerW = width - PAD.left - PAD.right;
    const innerH = HEIGHT - PAD.top - PAD.bottom;
    const xs = points.map((_, i) => PAD.left + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW));
    const ys = points.map((p) => PAD.top + innerH - (p.done / top) * innerH);
    const pts = xs.map((x, i) => ({ x, y: ys[i] }));
    const line = smoothPath(pts);
    const baseY = PAD.top + innerH;
    const area = `${line} L ${xs[n - 1]} ${baseY} L ${xs[0]} ${baseY} Z`;

    const idx = hover ?? n - 1;
    const cur = points[idx];
    const avg = Math.round(points.reduce((s, p) => s + p.done, 0) / n);
    const grid = [0, 0.5, 1].map((f) => PAD.top + innerH - f * innerH);

    function onMove(e: React.PointerEvent<SVGSVGElement>) {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = e.clientX - rect.left;
        let best = 0;
        xs.forEach((px, i) => { if (Math.abs(px - x) < Math.abs(xs[best] - x)) best = i; });
        setHover(best);
    }

    const summary = points.map((p) => `${p.longLabel}: ${p.done}`).join("; ");

    return (
        <div ref={ref} className={cn("flex flex-col gap-4", className)}>
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                <div>
                    <p className="text-[4.5rem] sm:text-[5.5rem]">
                        {hover === null
                            ? <CountUp value={cur.done} active={active} reduced={reduced} className={HERO_NUMBER} />
                            : <span className={HERO_NUMBER}>{cur.done}</span>}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-foreground/80">tarefas concluídas · {cur.longLabel}</p>
                </div>
                <p className="text-sm text-foreground/75">Média das semanas <span className="font-mono font-bold text-foreground">{avg}</span></p>
            </div>

            <div ref={boxRef} className="relative w-full">
                <svg
                    width={width}
                    height={HEIGHT}
                    role="img"
                    aria-label={`Velocidade semanal, tarefas concluídas por semana. ${summary}`}
                    className="block touch-pan-y"
                    onPointerMove={onMove}
                    onPointerLeave={() => setHover(null)}
                >
                    <defs>
                        <linearGradient id="velocity-area" x1="0" y1="0" x2="0" y2="1" className="text-primary">
                            <stop offset="0%" stopColor="currentColor" stopOpacity="0.32" />
                            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                        </linearGradient>
                        <clipPath id="velocity-clip">
                            <motion.rect
                                x={0} y={0} height={HEIGHT}
                                initial={{ width: 0 }}
                                animate={active ? { width } : undefined}
                                transition={transition(0)}
                            />
                        </clipPath>
                    </defs>

                    {grid.map((y, i) => (
                        <line key={i} x1={PAD.left} x2={width - PAD.right} y1={y} y2={y} stroke="currentColor" strokeOpacity={0.12} strokeDasharray="3 6" strokeLinecap="round" className="text-foreground" />
                    ))}

                    <path d={area} fill="url(#velocity-area)" clipPath="url(#velocity-clip)" />
                    <motion.path
                        d={line}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        pathLength={1}
                        strokeDasharray={1}
                        className="text-primary"
                        style={{ filter: "drop-shadow(0 6px 10px color-mix(in oklab, currentColor 45%, transparent))" }}
                        initial={{ strokeDashoffset: 1 }}
                        animate={active ? { strokeDashoffset: 0 } : undefined}
                        transition={transition(0)}
                    />

                    {points.map((p, i) => (
                        <text key={p.label} x={xs[i]} y={HEIGHT - 10} textAnchor="middle" className={cn("fill-current text-[11px] font-semibold", i === idx ? "text-foreground" : "text-foreground/65")}>
                            {p.label}
                        </text>
                    ))}

                    {active && (
                        <g style={{ transform: `translate(${xs[idx]}px, ${ys[idx]}px)`, transition: reduced ? "none" : "transform 160ms ease-out" }}>
                            <line x1={0} x2={0} y1={0} y2={baseY - ys[idx]} stroke="currentColor" strokeOpacity={0.25} strokeWidth={1.5} strokeLinecap="round" className="text-foreground" />
                            <circle r={11} className="fill-primary/20" />
                            <circle r={6} className="fill-card stroke-primary" strokeWidth={3.5} />
                        </g>
                    )}
                </svg>
                {active && (
                    <div
                        className="pointer-events-none absolute top-0 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full bg-foreground px-3 py-1 text-xs font-bold text-background shadow-lg"
                        style={{
                            left: Math.min(Math.max(xs[idx], 28), width - 28),
                            top: Math.max(ys[idx] - 14, 24),
                            transition: reduced ? "none" : "left 160ms ease-out, top 160ms ease-out",
                        }}
                    >
                        {cur.done} tarefas
                    </div>
                )}
            </div>

            <table className="sr-only">
                <caption>Tarefas concluídas por semana</caption>
                <thead><tr><th>Semana</th><th>Concluídas</th></tr></thead>
                <tbody>{points.map((p) => <tr key={p.label}><td>{p.longLabel}</td><td>{p.done}</td></tr>)}</tbody>
            </table>
        </div>
    );
}
