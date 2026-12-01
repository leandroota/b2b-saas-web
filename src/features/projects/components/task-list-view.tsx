"use client";

import { useState } from "react";
import { CheckCircle2, Circle, CircleDot, Clock, Plus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { PRIORITIES } from "../lib/kanban";
import type { Task, TaskStatus } from "../lib/task-schema";
import { CreateTaskSheet } from "./create-task-sheet";

interface TaskListViewProps {
    tasks: Task[];
}

const STATUS: Record<TaskStatus, { label: string; icon: typeof Circle; className: string }> = {
    BACKLOG: { label: "Backlog", icon: Circle, className: "text-muted-foreground" },
    TODO: { label: "A fazer", icon: Circle, className: "text-muted-foreground" },
    IN_PROGRESS: { label: "Em progresso", icon: Clock, className: "text-amber-800 dark:text-amber-400" },
    REVIEW: { label: "Em revisão", icon: CircleDot, className: "text-primary" },
    DONE: { label: "Concluído", icon: CheckCircle2, className: "text-emerald-700 dark:text-emerald-400" },
};

const GRID = "grid-cols-[minmax(0,1fr)_auto] sm:grid-cols-[minmax(0,1fr)_140px_110px_56px]";

export function TaskListView({ tasks }: TaskListViewProps) {
    const [createTaskOpen, setCreateTaskOpen] = useState(false);

    return (
        <div className="h-full overflow-y-auto">
            <div className="mx-auto w-full max-w-4xl space-y-4 px-4 pb-10 pt-2 sm:px-8">
                <div className="flex items-center justify-between gap-3">
                    <p className="text-[13px] text-muted-foreground">{tasks.length} {tasks.length === 1 ? "tarefa" : "tarefas"}</p>
                    <Button className="px-5" onClick={() => setCreateTaskOpen(true)}>
                        <Plus className="size-4" />
                        Nova tarefa
                    </Button>
                </div>

                {tasks.length === 0 ? (
                    <div className="py-16 text-center">
                        <p className="text-[17px] font-semibold">Nenhuma tarefa aqui</p>
                        <p className="mt-1 text-sm text-muted-foreground">Crie uma tarefa para começar</p>
                    </div>
                ) : (
                    <Card className="gap-0 py-2">
                        <div className={cn("hidden gap-4 border-b border-border/60 px-6 pb-2 pt-2 text-xs font-medium text-muted-foreground sm:grid", GRID)}>
                            <span>Tarefa</span>
                            <span>Status</span>
                            <span>Prioridade</span>
                            <span className="text-right">Resp.</span>
                        </div>
                        <ul>
                            {tasks.map((task) => {
                                const st = STATUS[task.status];
                                const pr = PRIORITIES.find((p) => p.id === task.priority);
                                const done = task.status === "DONE";
                                return (
                                    <li key={task.id} className={cn("grid items-center gap-x-4 gap-y-2 border-b border-border/40 px-6 py-3.5 last:border-0 transition-colors hover:bg-muted/50", GRID)}>
                                        <div className="min-w-0">
                                            <p className={cn("truncate text-sm font-medium", done && "text-muted-foreground line-through")}>{task.title}</p>
                                            <p className="mt-0.5 truncate text-xs text-muted-foreground">
                                                {task.id}{task.labels[0] ? ` · #${task.labels[0]}` : ""}
                                            </p>
                                        </div>
                                        <div className={cn("flex items-center gap-2 text-[13px]", st.className)}>
                                            <st.icon className="size-4 shrink-0" aria-hidden />
                                            <span className="whitespace-nowrap">{st.label}</span>
                                        </div>
                                        <div>
                                            {pr && <Badge variant="outline" className={cn("border-transparent", pr.className)}>{pr.label}</Badge>}
                                        </div>
                                        <div className="flex justify-end">
                                            <Avatar className="size-7" title={task.assigneeId ?? "Sem responsável"}>
                                                <AvatarImage src={`https://avatar.vercel.sh/${task.assigneeId || "guest"}`} alt="" />
                                                <AvatarFallback className="text-[11px]">U</AvatarFallback>
                                            </Avatar>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </Card>
                )}
            </div>

            <CreateTaskSheet
                open={createTaskOpen}
                onOpenChange={setCreateTaskOpen}
                projectId={tasks[0]?.projectId}
            />
        </div>
    );
}
