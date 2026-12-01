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

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col gap-6 px-5 pb-6" noValidate>
            <div className="space-y-2">
                <Label htmlFor="new-title" className="text-[15px] font-semibold text-foreground">
                    Título
                </Label>
                <Input
                    id="new-title"
                    autoFocus
                    placeholder="O que precisa ser feito?"
                    aria-invalid={!!errors.title}
                    aria-describedby={errors.title ? "new-title-error" : undefined}
                    className={cn("h-12 text-base", errors.title && "border-red-600 dark:border-red-400")}
                    {...register("title")}
                />
                {errors.title && (
                    <p id="new-title-error" role="alert" className="text-[13px] font-medium text-red-700 dark:text-red-400">
                        {errors.title.message}
                    </p>
                )}
            </div>

            <div className="divide-y divide-border/60 overflow-hidden rounded-2xl bg-muted/60">
                <FieldSelect
                    variant="row"
                    id="new-priority"
                    label="Prioridade"
                    value={watch("priority")}
                    onChange={(v) => setValue("priority", v as CreateTaskInput["priority"])}
                    options={PRIORITIES.map((p) => ({ value: p.id, label: p.label }))}
                />
                <FieldSelect
                    variant="row"
                    id="new-status"
                    label="Status"
                    value={watch("status")}
                    onChange={(v) => setValue("status", v as TaskStatus)}
                    options={COLUMNS.map((c) => ({ value: c.id, label: c.label }))}
                />
                <FieldSelect
                    variant="row"
                    id="new-assignee"
                    label="Responsável"
                    value={watch("assigneeId") ?? ""}
                    onChange={(v) => setValue("assigneeId", v)}
                    options={PEOPLE.map((p) => ({ value: p.id, label: p.name }))}
                />
                <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3 px-4 py-2">
                    <Label htmlFor="new-label" className="text-[13px] font-normal text-muted-foreground">Tag</Label>
                    <Input
                        id="new-label"
                        placeholder="Opcional"
                        className="h-9 rounded-lg bg-transparent px-2 text-right text-sm font-medium hover:bg-foreground/[0.05]"
                        {...register("label")}
                    />
                </div>
            </div>
            {errors.label && <p role="alert" className="-mt-3 text-[13px] font-medium text-red-700 dark:text-red-400">{errors.label.message}</p>}

            <div className="space-y-2">
                <Label htmlFor="new-description" className="text-[15px] font-semibold text-foreground">
                    Descrição
                </Label>
                <Textarea
                    id="new-description"
                    rows={3}
                    placeholder="Adicione contexto, links e critérios de pronto (opcional)"
                    className="resize-none rounded-2xl border-transparent bg-muted px-4 py-3 text-sm"
                    {...register("description")}
                />
            </div>

            <Button type="submit" className="mt-auto h-11 w-full text-sm">
                Criar tarefa
            </Button>
        </form>
    );
}
