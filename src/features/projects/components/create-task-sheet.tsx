"use client";

import { useParams } from "next/navigation";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { CreateTaskForm } from "./create-task-form";
import type { TaskStatus } from "../lib/task-schema";

interface CreateTaskSheetProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    projectId?: string;
    defaultStatus?: TaskStatus;
    onCreated?: (taskId: string, status: TaskStatus) => void;
}

export function CreateTaskSheet({ open, onOpenChange, projectId, defaultStatus, onCreated }: CreateTaskSheetProps) {
    const params = useParams();
    const pid = projectId ?? (params.id as string);

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full overflow-y-auto border-l border-border bg-card shadow-2xl data-[side=right]:w-full data-[side=right]:sm:max-w-md">
                <SheetHeader className="px-5">
                    <SheetTitle className="text-[22px] font-bold tracking-tight">Nova tarefa</SheetTitle>
                    <SheetDescription>Descreva o trabalho e defina status, prioridade e responsável.</SheetDescription>
                </SheetHeader>
                <CreateTaskForm
                    projectId={pid}
                    defaultStatus={defaultStatus}
                    onCreated={(id, status) => {
                        onOpenChange(false);
                        onCreated?.(id, status);
                    }}
                />
            </SheetContent>
        </Sheet>
    );
}
