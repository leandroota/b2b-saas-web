"use client";

import { useMemo } from "react";
import { AlertTriangle, CheckCircle2, Clock } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/use-app-store";
import type { Task, TaskStatus } from "@/features/projects/lib/task-schema";
import { FALLBACK_NAMES } from "@/features/dashboard/lib/dashboard-metrics";
import { DonutChart, type DonutSlice } from "@/features/dashboard/components/charts/donut-chart";
import { WorkloadBars } from "@/features/dashboard/components/charts/workload-bars";
import { CountUp } from "@/features/dashboard/components/charts/count-up";
import { HERO_NUMBER, HERO_UNIT } from "@/features/dashboard/components/charts/chart-utils";
import { useChartReveal } from "@/features/dashboard/components/charts/use-chart-reveal";

const STATUS_META: Array<{ key: TaskStatus; label: string; colorClass: string }> = [
    { key: "BACKLOG", label: "Backlog", colorClass: "text-slate-500 dark:text-slate-400" },
    { key: "TODO", label: "A fazer", colorClass: "text-sky-600 dark:text-sky-400" },
    { key: "IN_PROGRESS", label: "Em progresso", colorClass: "text-amber-600 dark:text-amber-400" },
    { key: "REVIEW", label: "Em revisão", colorClass: "text-primary" },
    { key: "DONE", label: "Concluído", colorClass: "text-emerald-600 dark:text-emerald-400" },
];

const PRIORITY_BADGE: Record<string, { label: string; className: string }> = {
    URGENT: { label: "Urgente", className: "bg-red-500/10 text-red-700 dark:text-red-400" },
    HIGH: { label: "Alta", className: "bg-amber-500/10 text-amber-800 dark:text-amber-400" },
};

function Stat({ label, value, suffix, hint, active, reduced }: { label: string; value: number; suffix?: string; hint: string; active: boolean; reduced: boolean }) {
    return (
        <Card className="gap-1 px-4 py-5 sm:px-6 sm:py-6">
            <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
            <p className="text-[2.75rem] sm:text-[4rem]">
                <CountUp value={value} active={active} reduced={reduced} suffix={suffix} className={HERO_NUMBER} suffixClassName={HERO_UNIT} />
            </p>
            <p className="hidden text-[13px] text-muted-foreground sm:block">{hint}</p>
        </Card>
    );
}

/** Visão geral do projeto: números, status das tarefas, carga por pessoa e o que pede atenção. */
export function ProjectOverview({ projectId }: { projectId: string }) {
    const boardTasks = useAppStore((s) => s.boardTasks);
    const project = useAppStore((s) => s.projects.find((p) => p.id === projectId));
    const currentUser = useAppStore((s) => s.currentUser);
    const teamStatus = useAppStore((s) => s.teamStatus);
    const { ref, active, reduced } = useChartReveal();

    const tasks = useMemo(() => boardTasks.filter((t) => t.projectId === projectId), [boardTasks, projectId]);

    const names = useMemo(() => {
        const n: Record<string, string> = { ...FALLBACK_NAMES, [currentUser.id]: currentUser.name };
        for (const m of teamStatus) n[m.userId] = m.userName;
        return n;
    }, [currentUser.id, currentUser.name, teamStatus]);

    const slices: DonutSlice[] = STATUS_META.map((m) => ({ key: m.key, label: m.label, colorClass: m.colorClass, value: tasks.filter((t) => t.status === m.key).length }));
    const done = tasks.filter((t) => t.status === "DONE").length;
    const open = tasks.length - done;
    const percent = tasks.length ? Math.round((done / tasks.length) * 100) : (project?.completionRate ?? 0);

    const workload = useMemo(() => {
        const map = new Map<string, { id: string; name: string; open: number; done: number }>();
        for (const t of tasks) {
            const id = t.assigneeId ?? "none";
            const row = map.get(id) ?? { id, name: id === "none" ? "Sem responsável" : (names[id] ?? id), open: 0, done: 0 };
            if (t.status === "DONE") row.done += 1; else row.open += 1;
            map.set(id, row);
        }
        return [...map.values()].sort((a, b) => b.open - a.open || b.done - a.done);
    }, [tasks, names]);

    const attention: Task[] = tasks
        .filter((t) => t.status !== "DONE" && (t.priority === "URGENT" || t.priority === "HIGH"))
        .sort((a, b) => (a.priority === b.priority ? 0 : a.priority === "URGENT" ? -1 : 1))
        .slice(0, 5);

    if (tasks.length === 0) {
        return (
            <div className="mx-auto w-full max-w-5xl px-4 py-16 text-center sm:px-8">
                <p className="text-[17px] font-semibold">Este projeto ainda não tem tarefas</p>
                <p className="mt-1 text-sm text-muted-foreground">Crie a primeira tarefa no Kanban para ver o andamento aqui</p>
            </div>
        );
    }

    return (
        <div ref={ref} className="h-full overflow-y-auto">
            <div className="mx-auto w-full max-w-5xl space-y-6 px-4 pb-10 pt-2 sm:px-8">
                <div className="grid grid-cols-3 gap-3 sm:gap-6">
                    <Stat label="Progresso" value={percent} suffix="%" hint={`${done} de ${tasks.length} tarefas concluídas`} active={active} reduced={reduced} />
                    <Stat label="Em aberto" value={open} hint={open === 1 ? "tarefa a entregar" : "tarefas a entregar"} active={active} reduced={reduced} />
                    <Stat label="Atenção" value={attention.length} hint="urgentes ou de alta prioridade" active={active} reduced={reduced} />
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card className="px-6">
                        <CardHeader className="px-0"><h3 className="text-[17px] font-semibold tracking-tight">Tarefas por status</h3></CardHeader>
                        <CardContent className="px-0">
                            <DonutChart slices={slices} unitLabel="tarefas" title="Tarefas por status" />
                        </CardContent>
                    </Card>
                    <Card className="px-6">
                        <CardHeader className="px-0"><h3 className="text-[17px] font-semibold tracking-tight">Carga por pessoa</h3></CardHeader>
                        <CardContent className="px-0">
                            <WorkloadBars rows={workload} />
                        </CardContent>
                    </Card>
                </div>

                <Card className="px-6">
                    <CardHeader className="px-0 space-y-1">
                        <h3 className="text-[17px] font-semibold tracking-tight">O que pede atenção</h3>
                        <p className="text-[13px] text-muted-foreground">Tarefas abertas de prioridade urgente ou alta</p>
                    </CardHeader>
                    <CardContent className="px-0">
                        {attention.length === 0 ? (
                            <p className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
                                <CheckCircle2 className="size-4 text-emerald-700 dark:text-emerald-400" aria-hidden /> Nada urgente por aqui
                            </p>
                        ) : (
                            <ul className="divide-y divide-border/50">
                                {attention.map((t) => {
                                    const pr = PRIORITY_BADGE[t.priority];
                                    const status = STATUS_META.find((m) => m.key === t.status)?.label ?? t.status;
                                    return (
                                        <li key={t.id} className="flex items-center gap-3 py-3.5 first:pt-0 last:pb-0">
                                            {t.priority === "URGENT"
                                                ? <AlertTriangle className="size-4 shrink-0 text-red-700 dark:text-red-400" aria-hidden />
                                                : <Clock className="size-4 shrink-0 text-amber-800 dark:text-amber-400" aria-hidden />}
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-medium">{t.title}</p>
                                                <p className="text-xs text-muted-foreground">{t.id} · {status} · {t.assigneeId ? (names[t.assigneeId] ?? t.assigneeId) : "Sem responsável"}</p>
                                            </div>
                                            {pr && <Badge variant="outline" className={cn("border-transparent", pr.className)}>{pr.label}</Badge>}
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
