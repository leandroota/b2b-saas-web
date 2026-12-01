"use client";

import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { AlertTriangle, Gauge, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import type { Task, TaskStatus } from "../lib/task-schema";
import { SortableTaskCard } from "./kanban-card";

interface KanbanColumnProps {
    id: TaskStatus;
    label: string;
    taskIds: string[];
    tasksById: Map<string, Task>;
    total: number;
    limit?: number;
    filtered: boolean;
    highlighted: boolean;
    onAdd: (status: TaskStatus) => void;
    onOpen: (taskId: string) => void;
    onSetLimit: (status: TaskStatus, limit: number | null) => void;
    shouldIgnoreClick: () => boolean;
}

export function KanbanColumn({
    id, label, taskIds, tasksById, total, limit, filtered, highlighted, onAdd, onOpen, onSetLimit, shouldIgnoreClick,
}: KanbanColumnProps) {
    const { setNodeRef } = useDroppable({ id });
    const over = limit !== undefined && total > limit;
    const atLimit = limit !== undefined && total === limit;

    return (
        <section
            aria-label={`Coluna ${label}`}
            className={cn(
                "flex max-h-full w-[85vw] max-w-[300px] shrink-0 snap-center flex-col rounded-2xl border border-transparent bg-muted/20 p-2 transition-colors sm:w-[290px] sm:snap-align-none",
                highlighted && "border-primary/60 bg-primary/10 ring-2 ring-primary/30",
                over && !highlighted && "border-amber-500/40",
            )}
        >
            <header className="flex shrink-0 items-center justify-between gap-2 px-2 pb-2 pt-1">
                <div className="flex min-w-0 items-center gap-2">
                    <h3 className="truncate font-mono text-sm font-bold uppercase tracking-tight text-foreground/80">{label}</h3>
                    <span
                        className={cn(
                            "inline-flex h-5 min-w-5 items-center justify-center gap-1 rounded-full bg-muted px-1.5 font-mono text-[11px] font-bold text-muted-foreground",
                            over && "bg-amber-500/15 text-amber-800 dark:text-amber-400",
                        )}
                        aria-label={`${total} tarefas${limit !== undefined ? `, limite ${limit}` : ""}${filtered ? `, ${taskIds.length} exibidas` : ""}`}
                    >
                        {over && <AlertTriangle className="size-3" aria-hidden />}
                        {filtered ? `${taskIds.length}/${total}` : total}
                        {limit !== undefined && <span className="opacity-70">· lim {limit}</span>}
                    </span>
                </div>
                <div className="flex items-center">
                    <LimitPopover label={label} limit={limit} onChange={(l) => onSetLimit(id, l)} active={limit !== undefined} />
                    <Button variant="ghost" size="icon-sm" className="size-8 text-muted-foreground hover:text-foreground" aria-label={`Adicionar tarefa em ${label}`} onClick={() => onAdd(id)}>
                        <Plus className="size-4" />
                    </Button>
                </div>
            </header>

            {(over || atLimit) && (
                <p className={cn("mx-2 mb-2 shrink-0 rounded-md px-2 py-1 text-[11px] font-medium", over ? "bg-amber-500/15 text-amber-800 dark:text-amber-300" : "bg-muted text-muted-foreground")}>
                    {over ? `Acima do limite de ${limit} (${total} tarefas)` : `No limite de ${limit} tarefas`}
                </p>
            )}

            <div ref={setNodeRef} className="flex min-h-24 flex-1 flex-col gap-2.5 overflow-y-auto px-1 pb-1">
                <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
                    {taskIds.map((tid) => {
                        const task = tasksById.get(tid);
                        return task ? <SortableTaskCard key={tid} task={task} onOpen={onOpen} shouldIgnoreClick={shouldIgnoreClick} /> : null;
                    })}
                </SortableContext>
                {taskIds.length === 0 && (
                    <p className="rounded-xl border border-dashed border-border/70 px-3 py-6 text-center text-xs text-muted-foreground">
                        {filtered ? "Nenhuma tarefa com esses filtros" : "Solte uma tarefa aqui"}
                    </p>
                )}
            </div>

            <Button
                variant="ghost"
                size="sm"
                className="mt-1 h-9 shrink-0 justify-start gap-2 text-xs text-muted-foreground hover:text-foreground"
                onClick={() => onAdd(id)}
            >
                <Plus className="size-3" /> Adicionar tarefa
            </Button>
        </section>
    );
}

function LimitPopover({ label, limit, onChange, active }: { label: string; limit?: number; onChange: (l: number | null) => void; active: boolean }) {
    const [draft, setDraft] = useState("");
    return (
        <Popover onOpenChange={(open) => open && setDraft(limit?.toString() ?? "")}>
            <PopoverTrigger
                aria-label={`Limite de tarefas (WIP) de ${label}`}
                className={cn(
                    "inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-primary",
                    active && "text-primary",
                )}
            >
                <Gauge className="size-4" />
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 space-y-3">
                <form
                    className="space-y-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        const n = parseInt(draft, 10);
                        onChange(Number.isFinite(n) && n > 0 ? n : null);
                    }}
                >
                    <div className="space-y-1">
                        <label htmlFor={`wip-${label}`} className="text-sm font-medium">Limite de tarefas (WIP)</label>
                        <p className="text-xs text-muted-foreground">Avisamos quando {label} passar do limite. Vazio = sem limite.</p>
                    </div>
                    <Input id={`wip-${label}`} type="number" min={1} inputMode="numeric" value={draft} onChange={(e) => setDraft(e.target.value)} className="h-9" />
                    <div className="flex gap-2">
                        <Button type="submit" size="sm" className="flex-1">Salvar</Button>
                        {limit !== undefined && (
                            <Button type="button" size="sm" variant="ghost" onClick={() => { setDraft(""); onChange(null); }}>Remover</Button>
                        )}
                    </div>
                </form>
            </PopoverContent>
        </Popover>
    );
}
