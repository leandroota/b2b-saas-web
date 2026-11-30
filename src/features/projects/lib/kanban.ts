import type { Task, TaskPriority, TaskStatus } from "./task-schema";

export const COLUMNS: { id: TaskStatus; label: string }[] = [
    { id: "BACKLOG", label: "Backlog" },
    { id: "TODO", label: "A fazer" },
    { id: "IN_PROGRESS", label: "Em progresso" },
    { id: "REVIEW", label: "Revisão" },
    { id: "DONE", label: "Concluído" },
];

export const PRIORITIES: { id: TaskPriority; label: string; className: string }[] = [
    { id: "URGENT", label: "Urgente", className: "bg-destructive/10 text-destructive border-destructive/20" },
    { id: "HIGH", label: "Alta", className: "bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20" },
    { id: "MEDIUM", label: "Média", className: "bg-primary/10 text-primary border-primary/20" },
    { id: "LOW", label: "Baixa", className: "bg-muted text-muted-foreground border-muted-foreground/20" },
];

// Pessoas fictícias do workspace de exemplo
export const PEOPLE = [
    { id: "u1", name: "Luiz Augusto" },
    { id: "user_1", name: "Felipe Designer" },
    { id: "user_2", name: "Alex Rivera" },
    { id: "user_3", name: "Sarah Chen" },
    { id: "user_4", name: "Ana Clara" },
] as const;

export const columnLabel = (status: TaskStatus) => COLUMNS.find((c) => c.id === status)?.label ?? status;
export const priorityMeta = (p: TaskPriority) => PRIORITIES.find((x) => x.id === p) ?? PRIORITIES[3];
export const personName = (id?: string) => PEOPLE.find((p) => p.id === id)?.name ?? "Sem responsável";
export const avatarUrl = (id?: string) => `https://avatar.vercel.sh/${id || "guest"}`;

export function getProgress(tasks: Task[]) {
    const total = tasks.length;
    const done = tasks.filter((t) => t.status === "DONE").length;
    return { total, done, open: total - done, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

const now = new Date().toISOString();
const mk = (
    n: number,
    title: string,
    status: TaskStatus,
    priority: TaskPriority,
    assigneeId: string,
    label: string,
    projectId = "proj_01",
    checklist: string[] = [],
): Task => ({
    id: `T-${String(n).padStart(2, "0")}`,
    title,
    description: "",
    status,
    priority,
    assigneeId,
    projectId,
    workspaceId: "wksp_01",
    createdAt: now,
    updatedAt: now,
    labels: [label],
    checklist: checklist.map((text, i) => ({ id: `c${n}-${i}`, text, done: status === "DONE" || i === 0 })),
});

// 19 tarefas (ids com lacunas de propósito) no Projeto Alpha: 14 concluídas = 74%
export const SEED_BOARD_TASKS: Task[] = [
    mk(1, "Definir paleta de cores primária para Light Mode", "TODO", "HIGH", "user_1", "UI/UX", "proj_01", ["Auditar contraste", "Validar com o time", "Publicar tokens"]),
    mk(2, "Refatorar componentes de formulário para Zod 3.0", "IN_PROGRESS", "MEDIUM", "user_2", "Refactor", "proj_01", ["Mapear formulários", "Migrar schemas"]),
    mk(3, "Implementar testes de acessibilidade no Header", "REVIEW", "URGENT", "user_3", "QA"),
    mk(4, "Documentação inicial da arquitetura FSD", "DONE", "LOW", "u1", "Docs"),
    mk(5, "Mapear fluxos de navegação do dashboard", "BACKLOG", "MEDIUM", "user_4", "Pesquisa"),
    mk(7, "Otimizar carregamento da tela de projetos", "IN_PROGRESS", "HIGH", "user_2", "Performance"),
    mk(10, "Criar componente de avatar em grupo", "DONE", "MEDIUM", "user_1", "UI/UX"),
    mk(11, "Padronizar tokens de espaçamento", "DONE", "MEDIUM", "user_1", "UI/UX"),
    mk(12, "Configurar ESLint e regras do projeto", "DONE", "LOW", "user_2", "DevOps"),
    mk(13, "Montar biblioteca de ícones", "DONE", "LOW", "user_1", "UI/UX"),
    mk(14, "Implementar tema escuro base", "DONE", "HIGH", "user_2", "UI/UX"),
    mk(15, "Criar layout responsivo da sidebar", "DONE", "HIGH", "user_2", "Frontend"),
    mk(16, "Definir hierarquia tipográfica", "DONE", "MEDIUM", "user_1", "UI/UX"),
    mk(17, "Escrever guia de contribuição", "DONE", "LOW", "u1", "Docs"),
    mk(18, "Integrar store global com Zustand", "DONE", "HIGH", "u1", "Frontend"),
    mk(19, "Prototipar chat unificado", "DONE", "MEDIUM", "user_3", "Pesquisa"),
    mk(20, "Levantar requisitos de permissões", "DONE", "MEDIUM", "user_4", "Pesquisa"),
    mk(21, "Publicar protótipo navegável", "DONE", "HIGH", "u1", "Frontend"),
    mk(22, "Criar página de login", "DONE", "MEDIUM", "user_2", "Frontend"),
];

export const SEED_WIP_LIMITS: Record<string, Partial<Record<TaskStatus, number>>> = {
    proj_01: { IN_PROGRESS: 2, REVIEW: 2 },
};
