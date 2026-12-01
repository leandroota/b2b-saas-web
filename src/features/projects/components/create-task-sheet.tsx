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
                <SheetHeader>
                    <SheetTitle className="font-mono text-xl">Nova tarefa</SheetTitle>
                    <SheetDescription>Descreva o trabalho e escolha a coluna, a prioridade e quem cuida.</SheetDescription>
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
