import type { Task, TaskPriority } from "@/features/projects/lib/task-schema";
import { CURRENT_SPRINT, buildWeeklyVelocity, type WeeklyVelocityPoint } from "./weekly-velocity";

type Health = "on-time" | "ahead" | "delayed";

export interface MetricsInput {
    projects: Array<{ health: Health }>;
    boardTasks: Task[];
    teamNames: Record<string, string>;
}

export interface RingMetric {
    key: "done" | "review" | "onTime";
    label: string;
    /** 0..1 */
    ratio: number;
    detail: string;
}

export interface SliceMetric {
    key: string;
    label: string;
    value: number;
}

export interface WorkloadRow {
    id: string;
    name: string;
    open: number;
    done: number;
}

export interface DashboardMetrics {
    rings: RingMetric[];
    donePercent: number;
    health: SliceMetric[];
    priority: SliceMetric[];
    velocity: WeeklyVelocityPoint[];
    workload: WorkloadRow[];
    sprint: { name: string; percent: number; expectedPercent: number; day: number; totalDays: number; doneCount: number; total: number };
}

const ratio = (a: number, b: number) => (b === 0 ? 0 : a / b);

/** Nomes fictícios para ids que o store não resolve. */
export const FALLBACK_NAMES: Record<string, string> = {
    user_1: "Felipe Designer",
    user_2: "Alex Rivera",
    user_3: "Sarah Chen",
    user_4: "Ana Clara",
};

const PRIORITIES: Array<{ key: TaskPriority; label: string }> = [
    { key: "URGENT", label: "Urgente" },
    { key: "HIGH", label: "Alta" },
    { key: "MEDIUM", label: "Média" },
    { key: "LOW", label: "Baixa" },
];

export function computeDashboardMetrics({ projects, boardTasks, teamNames }: MetricsInput): DashboardMetrics {
    const total = boardTasks.length;
    const done = boardTasks.filter((t) => t.status === "DONE");
    const open = boardTasks.filter((t) => t.status !== "DONE");
    const review = boardTasks.filter((t) => t.status === "REVIEW");
    const onTimeProjects = projects.filter((p) => p.health !== "delayed").length;

    const rings: RingMetric[] = [
        { key: "done", label: "Concluídas", ratio: ratio(done.length, total), detail: `${done.length} de ${total} tarefas` },
        { key: "review", label: "Em revisão", ratio: ratio(review.length, open.length), detail: `${review.length} de ${open.length} abertas` },
        { key: "onTime", label: "No prazo", ratio: ratio(onTimeProjects, projects.length), detail: `${onTimeProjects} de ${projects.length} projetos` },
    ];

    const health: SliceMetric[] = [
        { key: "on-time", label: "No prazo", value: projects.filter((p) => p.health === "on-time").length },
        { key: "ahead", label: "Adiantado", value: projects.filter((p) => p.health === "ahead").length },
        { key: "delayed", label: "Atrasado", value: projects.filter((p) => p.health === "delayed").length },
    ];

    const priority: SliceMetric[] = PRIORITIES.map(({ key, label }) => ({
        key,
        label,
        value: open.filter((t) => t.priority === key).length,
    }));

    const byPerson = new Map<string, WorkloadRow>();
    for (const t of boardTasks) {
        const id = t.assigneeId ?? "none";
        const row = byPerson.get(id) ?? { id, name: id === "none" ? "Sem responsável" : (teamNames[id] ?? id), open: 0, done: 0 };
        if (t.status === "DONE") row.done += 1; else row.open += 1;
        byPerson.set(id, row);
    }
    const workload = [...byPerson.values()].sort((a, b) => b.open - a.open || b.done - a.done);

    const percent = Math.round(ratio(done.length, total) * 100);
    const expectedPercent = Math.round((CURRENT_SPRINT.currentDay / CURRENT_SPRINT.totalDays) * 100);

    return {
        rings,
        donePercent: percent,
        health,
        priority,
        velocity: buildWeeklyVelocity(done.length),
        workload,
        sprint: {
            name: CURRENT_SPRINT.name,
            percent,
            expectedPercent,
            day: CURRENT_SPRINT.currentDay,
            totalDays: CURRENT_SPRINT.totalDays,
            doneCount: done.length,
            total,
        },
    };
}
