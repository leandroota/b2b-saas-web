"use client";

import { useMemo } from "react";
import { useAppStore } from "@/store/use-app-store";
import { computeDashboardMetrics, FALLBACK_NAMES } from "../lib/dashboard-metrics";
import { ActivityRings, type RingDatum } from "./charts/activity-rings";
import { ChartCard } from "./charts/chart-card";
import { DonutChart, type DonutSlice } from "./charts/donut-chart";
import { GaugeArc } from "./charts/gauge-arc";
import { VelocityLineChart } from "./charts/velocity-line-chart";
import { WorkloadBars } from "./charts/workload-bars";

/** Cores dos gráficos: tons mais escuros no tema claro, mais luminosos no escuro. */
const RING_COLORS: Record<string, string> = {
    done: "text-emerald-600 dark:text-emerald-400",
    review: "text-amber-600 dark:text-amber-400",
    onTime: "text-sky-600 dark:text-sky-400",
};
const HEALTH_COLORS: Record<string, string> = {
    "on-time": "text-emerald-600 dark:text-emerald-400",
    ahead: "text-sky-600 dark:text-sky-400",
    delayed: "text-rose-600 dark:text-rose-400",
};
const PRIORITY_COLORS: Record<string, string> = {
    URGENT: "text-rose-600 dark:text-rose-400",
    HIGH: "text-amber-600 dark:text-amber-400",
    MEDIUM: "text-sky-600 dark:text-sky-400",
    LOW: "text-slate-500 dark:text-slate-400",
};

/** Seção de gráficos do dashboard executivo. Tudo derivado do store: reage ao kanban. */
export function ExecutiveCharts() {
    const projects = useAppStore((s) => s.projects);
    const boardTasks = useAppStore((s) => s.boardTasks);
    const teamStatus = useAppStore((s) => s.teamStatus);
    const currentUser = useAppStore((s) => s.currentUser);

    const metrics = useMemo(() => {
        const teamNames: Record<string, string> = { ...FALLBACK_NAMES, [currentUser.id]: currentUser.name };
        for (const m of teamStatus) teamNames[m.userId] = m.userName;
        return computeDashboardMetrics({ projects, boardTasks, teamNames });
    }, [projects, boardTasks, teamStatus, currentUser.id, currentUser.name]);

    const rings: RingDatum[] = metrics.rings.map((r) => ({ ...r, colorClass: RING_COLORS[r.key] }));
    const health: DonutSlice[] = metrics.health.map((s) => ({ ...s, colorClass: HEALTH_COLORS[s.key] }));
    const priority: DonutSlice[] = metrics.priority.map((s) => ({ ...s, colorClass: PRIORITY_COLORS[s.key] }));
    const { sprint } = metrics;
    const pace = sprint.percent - sprint.expectedPercent;

    return (
        <section aria-label="Gráficos executivos" className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <ChartCard eyebrow="Atividade" title="Anéis da semana" className="xl:col-span-5 xl:row-span-2 justify-center">
                <ActivityRings rings={rings} centerValue={metrics.donePercent} centerLabel="concluído" />
            </ChartCard>

            <div className="grid grid-cols-1 gap-6 xl:col-span-7 2xl:grid-cols-2">
                <ChartCard eyebrow="Portfólio" title="Saúde dos projetos">
                    <DonutChart slices={health} unitLabel="projetos" title="Saúde dos projetos" />
                </ChartCard>
                <ChartCard eyebrow="Fila aberta" title="Tarefas por prioridade">
                    <DonutChart slices={priority} unitLabel="abertas" title="Tarefas abertas por prioridade" />
                </ChartCard>
            </div>

            <ChartCard eyebrow={sprint.name} title="Progresso da sprint" className="xl:col-span-7 xl:col-start-6">
                <div className="grid items-center gap-6 sm:grid-cols-2">
                    <GaugeArc value={sprint.percent} expected={sprint.expectedPercent} label="da sprint" />
                    <dl className="grid gap-3 text-sm">
                        <div className="flex justify-between gap-4"><dt className="text-foreground/75">Entregue</dt><dd className="font-mono font-bold">{sprint.doneCount} de {sprint.total} tarefas</dd></div>
                        <div className="flex justify-between gap-4"><dt className="text-foreground/75">Dia da sprint</dt><dd className="font-mono font-bold">{sprint.day} de {sprint.totalDays}</dd></div>
                        <div className="flex justify-between gap-4"><dt className="text-foreground/75">Ritmo esperado</dt><dd className="font-mono font-bold">{sprint.expectedPercent}%</dd></div>
                        <div className="flex justify-between gap-4"><dt className="text-foreground/75">Situação</dt><dd className="font-bold">{pace >= 0 ? `${pace} p.p. acima do ritmo` : `${Math.abs(pace)} p.p. abaixo do ritmo`}</dd></div>
                    </dl>
                </div>
            </ChartCard>

            <ChartCard eyebrow="Entrega" title="Velocidade semanal" className="xl:col-span-7">
                <VelocityLineChart points={metrics.velocity} />
            </ChartCard>
            <ChartCard eyebrow="Time" title="Carga por pessoa" className="xl:col-span-5">
                <WorkloadBars rows={metrics.workload} />
            </ChartCard>
        </section>
    );
}
