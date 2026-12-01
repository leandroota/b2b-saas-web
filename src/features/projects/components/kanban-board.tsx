"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
    DndContext,
    DragOverlay,
    KeyboardSensor,
    MouseSensor,
    TouchSensor,
    closestCorners,
    useSensor,
    useSensors,
    type Announcements,
    type DragEndEvent,
    type DragOverEvent,
    type DragStartEvent,
    type KeyboardCoordinateGetter,
    type ScreenReaderInstructions,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { AlertTriangle, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { KanbanSkeleton } from "@/components/layout/skeletons";
import { useAppStore } from "@/store/use-app-store";
import { COLUMNS, PEOPLE, PRIORITIES, avatarUrl, columnLabel } from "../lib/kanban";
import type { Task, TaskPriority, TaskStatus } from "../lib/task-schema";
import { TaskCardView } from "./kanban-card";
import { KanbanColumn } from "./kanban-column";
import { CreateTaskSheet } from "./create-task-sheet";
import { TaskDetailSheet } from "./task-detail-sheet";

type Items = Record<TaskStatus, string[]>;

const instructions: ScreenReaderInstructions = {
    draggable:
        "Para mover a tarefa, pressione espaço. Use as setas para escolher a coluna e a posição, espaço para soltar e Esc para cancelar. Enter abre os detalhes.",
};

export function KanbanBoard({ projectId }: { projectId: string }) {
    const [ready, setReady] = useState(false);
    const boardTasks = useAppStore((s) => s.boardTasks);
    const wipLimits = useAppStore((s) => s.wipLimits[projectId]);
    const moveBoardTask = useAppStore((s) => s.moveBoardTask);
    const setWipLimit = useAppStore((s) => s.setWipLimit);
    const setProjectContext = useAppStore((s) => s.setProjectContext);

    const [people, setPeople] = useState<string[]>([]);
    const [priorities, setPriorities] = useState<TaskPriority[]>([]);
    const [openId, setOpenId] = useState<string | null>(null);
    const [createOpen, setCreateOpen] = useState(false);
    const [createStatus, setCreateStatus] = useState<TaskStatus>("TODO");
    const [activeId, setActiveId] = useState<string | null>(null);
    const [override, setOverride] = useState<Items | null>(null);
    const [message, setMessage] = useState("");
    const [wipAlert, setWipAlert] = useState<string | null>(null);
    const ignoreClickUntil = useRef(0);

    useEffect(() => {
        const t = setTimeout(() => setReady(true), 400);
        return () => clearTimeout(t);
    }, []);

    const projectTasks = useMemo(() => boardTasks.filter((t) => t.projectId === projectId), [boardTasks, projectId]);
    const tasksById = useMemo(() => new Map(projectTasks.map((t) => [t.id, t])), [projectTasks]);
    const filtered = people.length > 0 || priorities.length > 0;

    const baseItems = useMemo<Items>(() => {
        const items = Object.fromEntries(COLUMNS.map((c) => [c.id, [] as string[]])) as Items;
        for (const t of projectTasks) {
            if (people.length && !people.includes(t.assigneeId ?? "")) continue;
            if (priorities.length && !priorities.includes(t.priority)) continue;
            items[t.status].push(t.id);
        }
        return items;
    }, [projectTasks, people, priorities]);
    const items = override ?? baseItems;

    const totals = useMemo(() => {
        const c = Object.fromEntries(COLUMNS.map((col) => [col.id, 0])) as Record<TaskStatus, number>;
        projectTasks.forEach((t) => c[t.status]++);
        return c;
    }, [projectTasks]);

    // Contexto para a IA
    useEffect(() => {
        setProjectContext({
            id: projectId,
            name: "Projeto atual",
            taskCount: projectTasks.length,
            inProgressCount: totals.IN_PROGRESS,
            blockedCount: projectTasks.filter((t) => t.priority === "URGENT" && t.status !== "DONE").length,
        });
    }, [projectId, projectTasks, totals, setProjectContext]);

    // Aviso de WIP: dispara quando uma coluna passa a ter mais tarefas do que o limite
    const [prevTotals, setPrevTotals] = useState(totals);
    if (totals !== prevTotals) {
        setPrevTotals(totals);
        const col = wipLimits && COLUMNS.find((c) => wipLimits[c.id] !== undefined && totals[c.id] > wipLimits[c.id]! && totals[c.id] > prevTotals[c.id]);
        if (col && wipLimits) {
            const text = `${col.label} passou do limite: ${totals[col.id]} tarefas para um limite de ${wipLimits[col.id]}.`;
            setWipAlert(text);
            setMessage(text);
        }
    }
    useEffect(() => {
        if (!wipAlert) return;
        const t = setTimeout(() => setWipAlert(null), 8000);
        return () => clearTimeout(t);
    }, [wipAlert]);

    // Setas esquerda/direita pulam de coluna; cima/baixo reordenam dentro da coluna
    const itemsRef = useRef(items);
    useEffect(() => {
        itemsRef.current = items;
    });
    const coordinateGetter: KeyboardCoordinateGetter = (event, args) => {
        if (event.code === "ArrowRight" || event.code === "ArrowLeft") {
            const { active, droppableRects } = args.context;
            if (!active) return undefined;
            const current = COLUMNS.findIndex((c) => itemsRef.current[c.id].includes(String(active.id)));
            const next = COLUMNS[current + (event.code === "ArrowRight" ? 1 : -1)];
            const rect = next && droppableRects.get(next.id);
            if (!rect) return undefined;
            event.preventDefault();
            return { x: rect.left + 8, y: rect.top + 8 };
        }
        return sortableKeyboardCoordinates(event, args);
    };

    const sensors = useSensors(
        useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
        useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter, keyboardCodes: { start: ["Space"], cancel: ["Escape"], end: ["Space"] } }),
    );

    const findContainer = (list: Items, id: string): TaskStatus | undefined =>
        (COLUMNS.find((c) => c.id === id)?.id) ?? COLUMNS.find((c) => list[c.id].includes(id))?.id;
    const title = (id: string | number) => tasksById.get(String(id))?.title ?? String(id);

    const announcements: Announcements = {
        onDragStart: ({ active }) => `Tarefa ${title(active.id)} levantada.`,
        // Posição ao passar por outra coluna é anunciada em handleDragOver (estado já atualizado)
        onDragOver: () => undefined,
        // O resultado final é anunciado em handleDragEnd, com a posição na coluna
        onDragEnd: () => undefined,
        onDragCancel: ({ active }) => `Movimento cancelado. Tarefa ${title(active.id)} voltou ao lugar original.`,
    };

    const handleDragStart = ({ active }: DragStartEvent) => {
        setActiveId(String(active.id));
        setOverride(baseItems);
    };

    const handleDragOver = ({ active, over }: DragOverEvent) => {
        if (!over) return;
        const cur = override ?? baseItems;
        const from = findContainer(cur, String(active.id));
        const to = findContainer(cur, String(over.id));
        if (!from || !to || from === to) return;
        const overItems = cur[to];
        let index = overItems.length;
        if (!COLUMNS.some((c) => c.id === over.id)) {
            const overIndex = overItems.indexOf(String(over.id));
            const translated = active.rect.current.translated;
            const below = translated && translated.top > over.rect.top + over.rect.height / 2;
            index = overIndex + (below ? 1 : 0);
        }
        setOverride({
            ...cur,
            [from]: cur[from].filter((i) => i !== active.id),
            [to]: [...overItems.slice(0, index), String(active.id), ...overItems.slice(index)],
        });
        setMessage(`Tarefa ${title(active.id)} sobre a coluna ${columnLabel(to)}, posição ${index + 1} de ${overItems.length + 1}.`);
    };

    const handleDragEnd = ({ active, over }: DragEndEvent) => {
        const id = String(active.id);
        let final = override ?? baseItems;
        if (over) {
            const from = findContainer(final, id);
            const to = findContainer(final, String(over.id));
            if (from && from === to) {
                const a = final[from].indexOf(id);
                const o = final[to].indexOf(String(over.id));
                if (o >= 0 && a !== o) final = { ...final, [from]: arrayMove(final[from], a, o) };
            }
        }
        const col = findContainer(final, id);
        if (col) {
            const idx = final[col].indexOf(id);
            moveBoardTask(id, col, final[col][idx + 1] ?? null);
            setMessage(`Tarefa ${title(id)} agora está em ${columnLabel(col)}, posição ${idx + 1} de ${final[col].length}.`);
        }
        ignoreClickUntil.current = Date.now() + 200;
        setActiveId(null);
        setOverride(null);
    };

    const handleDragCancel = () => {
        ignoreClickUntil.current = Date.now() + 200;
        setActiveId(null);
        setOverride(null);
    };

    const openCreate = (status: TaskStatus) => {
        setCreateStatus(status);
        setCreateOpen(true);
    };

    const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
    const visibleCount = Object.values(baseItems).reduce((n, l) => n + l.length, 0);
    const activeTask: Task | undefined = activeId ? tasksById.get(activeId) : undefined;
    const highlighted = activeId && override ? findContainer(override, activeId) : undefined;

    if (!ready) return <KanbanSkeleton />;

    const chip = "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary";

    return (
        <div className="flex h-full flex-col overflow-hidden">
            <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 px-4 pb-3 sm:px-8" role="group" aria-label="Filtros do quadro">
                <div className="flex items-center gap-1.5" role="group" aria-label="Filtrar por pessoa">
                    <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.04em] text-muted-foreground">Pessoa</span>
                    {PEOPLE.map((p) => {
                        const on = people.includes(p.id);
                        return (
                            <button
                                key={p.id}
                                type="button"
                                aria-pressed={on}
                                aria-label={p.name}
                                title={p.name}
                                onClick={() => setPeople(toggle(people, p.id))}
                                className={cn("rounded-full outline-none ring-offset-2 ring-offset-background transition focus-visible:ring-2 focus-visible:ring-primary", on ? "ring-2 ring-primary" : "opacity-70 hover:opacity-100")}
                            >
                                <Avatar className="size-8">
                                    <AvatarImage src={avatarUrl(p.id)} alt="" />
                                    <AvatarFallback className="text-[11px]">{p.name.slice(0, 1)}</AvatarFallback>
                                </Avatar>
                            </button>
                        );
                    })}
                </div>
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filtrar por prioridade">
                    <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.04em] text-muted-foreground">Prioridade</span>
                    {PRIORITIES.map((p) => {
                        const on = priorities.includes(p.id);
                        return (
                            <button
                                key={p.id}
                                type="button"
                                aria-pressed={on}
                                onClick={() => setPriorities(toggle(priorities, p.id))}
                                className={cn(chip, on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-foreground/80 hover:bg-muted")}
                            >
                                {p.label}
                            </button>
                        );
                    })}
                </div>
                {filtered && (
                    <Button variant="ghost" size="sm" className="h-8 gap-1.5 text-xs" onClick={() => { setPeople([]); setPriorities([]); }}>
                        <X className="size-3" /> Limpar filtros
                    </Button>
                )}
                <span className="font-mono text-[11px] text-muted-foreground" aria-live="polite">
                    {filtered ? `${visibleCount} de ${projectTasks.length} tarefas` : `${projectTasks.length} tarefas`}
                </span>
                <Button size="sm" className="ml-auto h-8 gap-1.5 text-xs font-bold" onClick={() => openCreate("TODO")}>
                    <Plus className="size-3.5" /> Nova tarefa
                </Button>
            </div>

            {wipAlert && (
                <div role="alert" className="mx-4 mb-3 flex shrink-0 items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-900 dark:text-amber-200 sm:mx-8">
                    <AlertTriangle className="size-4 shrink-0" aria-hidden />
                    <span className="flex-1">{wipAlert}</span>
                    <Button variant="ghost" size="icon-xs" aria-label="Fechar aviso" onClick={() => setWipAlert(null)}><X className="size-3" /></Button>
                </div>
            )}

            <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                accessibility={{ announcements, screenReaderInstructions: instructions }}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
                onDragCancel={handleDragCancel}
            >
                <div className="flex min-h-0 flex-1 snap-x snap-mandatory gap-4 overflow-x-auto overflow-y-hidden px-4 pb-6 sm:snap-none sm:px-8">
                    {COLUMNS.map((col) => (
                        <KanbanColumn
                            key={col.id}
                            id={col.id}
                            label={col.label}
                            taskIds={items[col.id]}
                            tasksById={tasksById}
                            total={totals[col.id]}
                            limit={wipLimits?.[col.id]}
                            filtered={filtered}
                            highlighted={highlighted === col.id}
                            onAdd={openCreate}
                            onOpen={setOpenId}
                            onSetLimit={(s, l) => setWipLimit(projectId, s, l)}
                            shouldIgnoreClick={() => Date.now() < ignoreClickUntil.current}
                        />
                    ))}
                </div>
                <DragOverlay dropAnimation={{ duration: 180 }}>
                    {activeTask ? <TaskCardView task={activeTask} overlay /> : null}
                </DragOverlay>
            </DndContext>

            <div role="status" aria-live="polite" className="sr-only">{message}</div>

            <CreateTaskSheet
                open={createOpen}
                onOpenChange={setCreateOpen}
                projectId={projectId}
                defaultStatus={createStatus}
                onCreated={(id, status) => setMessage(`Tarefa ${id} criada em ${columnLabel(status)}.`)}
            />
            <TaskDetailSheet taskId={openId} onClose={() => setOpenId(null)} />
        </div>
    );
}
