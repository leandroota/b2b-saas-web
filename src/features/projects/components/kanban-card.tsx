"use client";

import { forwardRef, type HTMLAttributes } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CheckSquare } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { avatarUrl, personName, priorityMeta } from "../lib/kanban";
import type { Task } from "../lib/task-schema";

interface TaskCardViewProps extends HTMLAttributes<HTMLDivElement> {
    task: Task;
    placeholder?: boolean;
    overlay?: boolean;
}

/** Visual do cartão; usado na coluna e no DragOverlay. */
export const TaskCardView = forwardRef<HTMLDivElement, TaskCardViewProps>(function TaskCardView(
    { task, placeholder, overlay, className, ...props },
    ref,
) {
    const priority = priorityMeta(task.priority);
    const doneItems = task.checklist.filter((c) => c.done).length;

    return (
        <div
            ref={ref}
            className={cn(
                "group relative select-none rounded-xl border bg-card p-3.5 text-left shadow-sm outline-none transition-shadow",
                "cursor-grab hover:border-primary/30 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                overlay && "cursor-grabbing rotate-[2deg] scale-[1.03] border-primary/50 shadow-2xl shadow-primary/20",
                placeholder && "border-2 border-dashed border-primary/50 bg-primary/5 shadow-none",
                className,
            )}
            {...props}
        >
            <div className={cn("space-y-3", placeholder && "invisible")}>
                <div className="space-y-1">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{task.id}</span>
                    <h4 className="line-clamp-3 whitespace-normal text-sm font-medium leading-snug text-foreground">{task.title}</h4>
                </div>
                <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <Badge variant="outline" className={cn("px-1.5 py-0 font-mono text-[11px] uppercase tracking-wider", priority.className)}>
                            {priority.label}
                        </Badge>
                        {task.labels[0] && <span className="truncate font-mono text-[11px] italic text-muted-foreground">#{task.labels[0]}</span>}
                        {task.checklist.length > 0 && (
                            <span className="inline-flex items-center gap-1 font-mono text-[11px] text-muted-foreground" title="Checklist">
                                <CheckSquare className="size-3" aria-hidden />
                                {doneItems}/{task.checklist.length}
                            </span>
                        )}
                    </div>
                    <Avatar className="size-6 shrink-0 border border-background shadow-sm" title={personName(task.assigneeId)}>
                        <AvatarImage src={avatarUrl(task.assigneeId)} alt="" />
                        <AvatarFallback className="text-[11px]">{personName(task.assigneeId).slice(0, 1)}</AvatarFallback>
                    </Avatar>
                </div>
            </div>
        </div>
    );
});

interface SortableTaskCardProps {
    task: Task;
    onOpen: (taskId: string) => void;
    shouldIgnoreClick: () => boolean;
}

export function SortableTaskCard({ task, onOpen, shouldIgnoreClick }: SortableTaskCardProps) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id });

    return (
        <TaskCardView
            ref={setNodeRef}
            task={task}
            placeholder={isDragging}
            style={{ transform: CSS.Transform.toString(transform), transition }}
            {...attributes}
            {...listeners}
            aria-label={`${task.id}, ${task.title}. Prioridade ${priorityMeta(task.priority).label}. Responsável: ${personName(task.assigneeId)}.`}
            onClick={() => {
                if (!shouldIgnoreClick()) onOpen(task.id);
            }}
            onKeyDown={(e) => {
                listeners?.onKeyDown?.(e);
                if (e.key === "Enter" && !e.defaultPrevented) {
                    e.preventDefault();
                    onOpen(task.id);
                }
            }}
        />
    );
}
