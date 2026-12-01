"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CHART_STAGGER } from "./chart-utils";
import { CountUp } from "./count-up";
import { useChartReveal } from "./use-chart-reveal";

export interface WorkloadDatum {
    id: string;
    name: string;
    /** Tarefas abertas (barra sólida, valor no fim) */
    open: number;
    /** Tarefas concluídas (trecho suave depois da barra) */
    done: number;
}

interface WorkloadBarsProps {
    rows: WorkloadDatum[];
    className?: string;
}

/** Barras horizontais de ponta arredondada: carga aberta por pessoa, valor no fim. */
export function WorkloadBars({ rows, className }: WorkloadBarsProps) {
    const { ref, active, reduced, transition } = useChartReveal();
    const max = Math.max(1, ...rows.map((r) => r.open + r.done));
    const summary = rows.map((r) => `${r.name}: ${r.open} abertas, ${r.done} concluídas`).join("; ");

    return (
        <div ref={ref} className={cn("flex flex-col gap-4", className)}>
            <ul role="img" aria-label={`Carga por pessoa. ${summary}`} className="grid gap-4">
                {rows.map((r, i) => {
                    const delay = i * CHART_STAGGER;
                    return (
                        <li key={r.id} className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 sm:grid-cols-[10rem_1fr_auto]">
                            <span className="truncate text-sm font-semibold text-foreground">{r.name}</span>
                            <div className="relative order-last col-span-2 h-6 sm:order-none sm:col-span-1">
                                {/* faixa sem preenchimento (abertas + concluídas) passa por trás da preenchida */}
                                <motion.div
                                    className="absolute inset-y-0 left-0 origin-left rounded-full bg-foreground/15"
                                    style={{ width: `${((r.open + r.done) / max) * 100}%`, minWidth: 24 }}
                                    initial={{ scaleX: 0 }}
                                    animate={active ? { scaleX: 1 } : undefined}
                                    transition={transition(delay)}
                                />
                                <motion.div
                                    className="absolute inset-y-0 left-0 origin-left rounded-full bg-gradient-to-r from-primary/60 to-primary shadow-[0_4px_14px_-4px_var(--primary)]"
                                    style={{ width: `${(r.open / max) * 100}%`, minWidth: r.open > 0 ? 24 : 0 }}
                                    initial={{ scaleX: 0 }}
                                    animate={active ? { scaleX: 1 } : undefined}
                                    transition={transition(delay + 0.1)}
                                />
                            </div>
                            <span className="w-24 text-right text-sm text-foreground/75">
                                <CountUp value={r.open} active={active} reduced={reduced} delay={delay} className="font-mono text-base font-bold text-foreground" />
                                <span className="ml-1">abertas</span>
                            </span>
                        </li>
                    );
                })}
            </ul>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-foreground/75">
                <span className="flex items-center gap-2"><span className="h-2 w-5 rounded-full bg-primary" aria-hidden />Abertas</span>
                <span className="flex items-center gap-2"><span className="h-2 w-5 rounded-full bg-foreground/20" aria-hidden />Concluídas</span>
            </div>
        </div>
    );
}
