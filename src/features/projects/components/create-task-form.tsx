"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createTaskSchema, type CreateTaskInput } from "../lib/create-task-schema";
import { COLUMNS, PEOPLE, PRIORITIES } from "../lib/kanban";
import type { TaskStatus } from "../lib/task-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { FieldSelect } from "./field-select";
import { useAppStore } from "@/store/use-app-store";
import { cn } from "@/lib/utils";

interface CreateTaskFormProps {
    projectId: string;
    defaultStatus?: TaskStatus;
    onCreated?: (taskId: string, status: TaskStatus) => void;
}

export function CreateTaskForm({ projectId, defaultStatus = "TODO", onCreated }: CreateTaskFormProps) {
    const addBoardTask = useAppStore((s) => s.addBoardTask);
    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors },
    } = useForm<CreateTaskInput>({
        resolver: zodResolver(createTaskSchema),
        defaultValues: { title: "", description: "", status: defaultStatus, priority: "MEDIUM", assigneeId: PEOPLE[0].id, label: "" },
    });

    const onSubmit = (data: CreateTaskInput) => {
        const id = addBoardTask({
            projectId,
            title: data.title,
            description: data.description ?? "",
            status: data.status,
            priority: data.priority,
            assigneeId: data.assigneeId,
            labels: data.label ? [data.label] : [],
        });
        onCreated?.(id, data.status);
    };

    const inputClass = "bg-muted/30 border-border h-9";

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col gap-5 px-4 pb-4" noValidate>
            <div className="space-y-1.5">
                <Label htmlFor="new-title" className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                    Título
                </Label>
                <Input
                    id="new-title"
                    autoFocus
                    aria-label="O que precisa ser feito?"
                    placeholder="O que precisa ser feito?"
                    aria-invalid={!!errors.title}
                    aria-describedby={errors.title ? "new-title-error" : undefined}
                    className={cn(inputClass, errors.title && "border-destructive")}
                    {...register("title")}
                />
                {errors.title && (
                    <p id="new-title-error" role="alert" className="text-xs font-medium text-destructive">
                        {errors.title.message}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <FieldSelect
                    id="new-priority"
                    label="Prioridade"
                    value={watch("priority")}
                    onChange={(v) => setValue("priority", v as CreateTaskInput["priority"])}
                    options={PRIORITIES.map((p) => ({ value: p.id, label: p.label }))}
                />
                <FieldSelect
                    id="new-status"
                    label="Coluna"
                    value={watch("status")}
                    onChange={(v) => setValue("status", v as TaskStatus)}
                    options={COLUMNS.map((c) => ({ value: c.id, label: c.label }))}
                />
            </div>

            <FieldSelect
                id="new-assignee"
                label="Responsável"
                value={watch("assigneeId") ?? ""}
                onChange={(v) => setValue("assigneeId", v)}
                options={PEOPLE.map((p) => ({ value: p.id, label: p.name }))}
            />

            <div className="space-y-1.5">
                <Label htmlFor="new-label" className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                    Tag (opcional)
                </Label>
                <Input id="new-label" placeholder="Ex.: UI/UX" className={inputClass} {...register("label")} />
                {errors.label && <p role="alert" className="text-xs font-medium text-destructive">{errors.label.message}</p>}
            </div>

            <div className="space-y-1.5">
                <Label htmlFor="new-description" className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">
                    Descrição (opcional)
                </Label>
                <Textarea id="new-description" rows={3} className="resize-none bg-muted/30 border-border text-sm" {...register("description")} />
            </div>

            <Button type="submit" className="mt-auto h-10 w-full font-bold uppercase tracking-wider">
                Criar tarefa
            </Button>
        </form>
    );
}
