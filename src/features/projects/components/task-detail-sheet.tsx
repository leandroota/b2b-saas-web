"use client";

import { useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAppStore } from "@/store/use-app-store";
import { COLUMNS, PEOPLE, PRIORITIES, avatarUrl, personName } from "../lib/kanban";
import type { Task, TaskPriority, TaskStatus } from "../lib/task-schema";
import { FieldSelect } from "./field-select";

const fieldLabel = "text-[15px] font-semibold text-foreground";

interface TaskDetailSheetProps {
    taskId: string | null;
    onClose: () => void;
}

export function TaskDetailSheet({ taskId, onClose }: TaskDetailSheetProps) {
    const task = useAppStore((s) => s.boardTasks.find((t) => t.id === taskId) ?? null);
    // Mantém o último conteúdo montado durante a animação de saída
    const [last, setLast] = useState<Task | null>(null);
    if (task && task !== last) setLast(task);
    const shown = task ?? last;

    return (
        <Sheet open={!!task} onOpenChange={(open) => !open && onClose()}>
            <SheetContent className="w-full overflow-y-auto border-l border-border bg-card shadow-2xl data-[side=right]:w-full data-[side=right]:sm:max-w-md">
                {shown && <DetailBody key={shown.id} task={shown} onClose={onClose} />}
            </SheetContent>
        </Sheet>
    );
}

function DetailBody({ task, onClose }: { task: Task; onClose: () => void }) {
    const updateBoardTask = useAppStore((s) => s.updateBoardTask);
    const moveBoardTask = useAppStore((s) => s.moveBoardTask);
    const deleteBoardTask = useAppStore((s) => s.deleteBoardTask);
    const [newItem, setNewItem] = useState("");
    const [confirmDelete, setConfirmDelete] = useState(false);

    const done = task.checklist.filter((c) => c.done).length;
    const setChecklist = (checklist: Task["checklist"]) => updateBoardTask(task.id, { checklist });

    const addItem = () => {
        const text = newItem.trim();
        if (!text) return;
        setChecklist([...task.checklist, { id: `c-${Date.now()}`, text, done: false }]);
        setNewItem("");
    };

    return (
        <>
            <SheetHeader className="px-5">
                <span className="text-[13px] font-medium text-muted-foreground">{task.id}</span>
                <SheetTitle className="sr-only">{task.title}</SheetTitle>
                <SheetDescription className="sr-only">Detalhes da tarefa {task.id}</SheetDescription>
                <Textarea
                    aria-label="Título da tarefa"
                    rows={1}
                    defaultValue={task.title}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); } }}
                    onBlur={(e) => {
                        const v = e.target.value.trim();
                        if (v && v !== task.title) updateBoardTask(task.id, { title: v });
                        else e.target.value = task.title;
                    }}
                    className="min-h-10 resize-none rounded-lg border-transparent bg-transparent px-1 py-1 text-xl font-bold leading-tight tracking-tight hover:bg-foreground/[0.04] focus-visible:bg-foreground/[0.06] focus-visible:ring-0"
                />
            </SheetHeader>

            <div className="space-y-6 px-5 pb-8 pt-2">
                <div className="divide-y divide-border/60 overflow-hidden rounded-2xl bg-muted/60">
                    <FieldSelect
                        variant="row"
                        id="d-status"
                        label="Status"
                        value={task.status}
                        onChange={(v) => moveBoardTask(task.id, v as TaskStatus)}
                        options={COLUMNS.map((c) => ({ value: c.id, label: c.label }))}
                    />
                    <FieldSelect
                        variant="row"
                        id="d-priority"
                        label="Prioridade"
                        value={task.priority}
                        onChange={(v) => updateBoardTask(task.id, { priority: v as TaskPriority })}
                        options={PRIORITIES.map((p) => ({ value: p.id, label: p.label }))}
                    />
                    <div className="flex items-center gap-2 pr-4">
                        <FieldSelect
                            variant="row"
                            id="d-assignee"
                            label="Responsável"
                            className="flex-1"
                            value={task.assigneeId ?? ""}
                            onChange={(v) => updateBoardTask(task.id, { assigneeId: v })}
                            options={PEOPLE.map((p) => ({ value: p.id, label: p.name }))}
                        />
                        <Avatar className="size-7 shrink-0" title={personName(task.assigneeId)}>
                            <AvatarImage src={avatarUrl(task.assigneeId)} alt="" />
                            <AvatarFallback>{personName(task.assigneeId).slice(0, 1)}</AvatarFallback>
                        </Avatar>
                    </div>
                    <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3 px-4 py-2">
                        <label htmlFor="d-label" className="text-[13px] text-muted-foreground">Tag</label>
                        <Input
                            id="d-label"
                            maxLength={24}
                            placeholder="Sem tag"
                            defaultValue={task.labels[0] ?? ""}
                            onBlur={(e) => {
                                const v = e.target.value.trim();
                                if (v !== (task.labels[0] ?? "")) updateBoardTask(task.id, { labels: v ? [v, ...task.labels.slice(1)] : task.labels.slice(1) });
                            }}
                            className="h-9 rounded-lg bg-transparent px-2 text-right text-sm font-medium hover:bg-foreground/[0.05]"
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label htmlFor="d-desc" className={fieldLabel}>Descrição</label>
                    <Textarea
                        id="d-desc"
                        rows={4}
                        placeholder="Adicione contexto, links e critérios de pronto"
                        defaultValue={task.description ?? ""}
                        onBlur={(e) => e.target.value !== (task.description ?? "") && updateBoardTask(task.id, { description: e.target.value })}
                        className="resize-none rounded-2xl border-transparent bg-muted px-4 py-3 text-sm"
                    />
                </div>

                <section aria-labelledby="d-check" className="space-y-3">
                    <div className="flex items-center justify-between">
                        <h3 id="d-check" className={fieldLabel}>Checklist</h3>
                        {task.checklist.length > 0 && <span className="text-[13px] tabular-nums text-muted-foreground">{done} de {task.checklist.length}</span>}
                    </div>
                    {task.checklist.length > 0 && <Progress value={(done / task.checklist.length) * 100} className="h-1.5" />}
                    <ul className="space-y-1">
                        {task.checklist.map((item) => (
                            <li key={item.id} className="group flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-muted/50">
                                <input
                                    id={`ck-${item.id}`}
                                    type="checkbox"
                                    checked={item.done}
                                    onChange={() => setChecklist(task.checklist.map((c) => (c.id === item.id ? { ...c, done: !c.done } : c)))}
                                    className="size-5 shrink-0 cursor-pointer accent-[var(--primary)]"
                                />
                                <label htmlFor={`ck-${item.id}`} className={`flex-1 cursor-pointer text-sm ${item.done ? "text-muted-foreground line-through" : ""}`}>
                                    {item.text}
                                </label>
                                <Button
                                    variant="ghost"
                                    size="icon-xs"
                                    aria-label={`Remover item ${item.text}`}
                                    className="size-8 opacity-0 focus-visible:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 pointer-coarse:opacity-100 max-sm:opacity-100"
                                    onClick={() => setChecklist(task.checklist.filter((c) => c.id !== item.id))}
                                >
                                    <X className="size-3" />
                                </Button>
                            </li>
                        ))}
                    </ul>
                    <div className="flex gap-2">
                        <Input
                            aria-label="Novo item do checklist"
                            placeholder="Novo item"
                            value={newItem}
                            onChange={(e) => setNewItem(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addItem())}
                            className="h-10"
                        />
                        <Button type="button" variant="secondary" size="icon" aria-label="Adicionar item" onClick={addItem}>
                            <Plus className="size-4" />
                        </Button>
                    </div>
                </section>

                <div className="border-t border-border/60 pt-4">
                    {confirmDelete ? (
                        <div role="alert" className="flex flex-wrap items-center gap-2">
                            <span className="text-sm text-red-700 dark:text-red-400">Excluir {task.id}? Não dá para desfazer.</span>
                            <Button variant="destructive" size="sm" onClick={() => { deleteBoardTask(task.id); onClose(); }}>
                                Confirmar exclusão
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>Cancelar</Button>
                        </div>
                    ) : (
                        <Button variant="ghost" size="sm" className="gap-2 text-red-700 hover:text-red-700 dark:text-red-400 dark:hover:text-red-400" onClick={() => setConfirmDelete(true)}>
                            <Trash2 className="size-4" /> Excluir tarefa
                        </Button>
                    )}
                </div>
            </div>
        </>
    );
}
