"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { createProjectSchema, type CreateProjectInput } from "../lib/project-schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useAppStore } from "@/store/use-app-store";

const METHOD_LABEL: Record<string, string> = {
    KANBAN: "Kanban · colunas e fluxo",
    AGILE: "Ágil · sprints e backlog",
    LIST: "Lista simples · checklist",
    PLANNING: "Planejamento · wiki primeiro",
};

interface CreateProjectFormProps {
    onSuccess?: () => void;
}

export function CreateProjectForm({ onSuccess }: CreateProjectFormProps) {
    const { workspaceId, addProject } = useAppStore();

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<CreateProjectInput>({
        resolver: zodResolver(createProjectSchema),
        defaultValues: {
            name: "",
            description: "",
            methodology: "KANBAN",
            workspaceId: workspaceId ?? "default-workspace",
        },
    });

    const methodology = watch("methodology");

    const onSubmit = async (data: CreateProjectInput) => {
        addProject({ name: data.name.trim(), description: data.description, methodology: data.methodology });
        onSuccess?.();
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" noValidate>
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="name" className="text-[15px] font-semibold">Nome do projeto</Label>
                    <Input
                        id="name"
                        autoFocus
                        placeholder="Ex.: Redesign do dashboard"
                        aria-invalid={!!errors.name}
                        {...register("name")}
                        className={errors.name ? "border-red-600 dark:border-red-400" : ""}
                    />
                    {errors.name && (
                        <p role="alert" className="text-[13px] font-medium text-red-700 dark:text-red-400">{errors.name.message}</p>
                    )}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="description" className="text-[15px] font-semibold">Descrição</Label>
                    <Textarea
                        id="description"
                        placeholder="Breve resumo dos objetivos (opcional)"
                        className="resize-none rounded-2xl border-transparent bg-muted px-4 py-3"
                        {...register("description")}
                    />
                    {errors.description && (
                        <p role="alert" className="text-[13px] font-medium text-red-700 dark:text-red-400">{errors.description.message}</p>
                    )}
                </div>

                <div className="space-y-2">
                    <Label htmlFor="methodology" className="text-[15px] font-semibold">Metodologia</Label>
                    <Select
                        value={methodology}
                        onValueChange={(value: any) => setValue("methodology", value)}
                    >
                        <SelectTrigger id="methodology" className="h-10 w-full rounded-xl border-transparent bg-muted">
                            <SelectValue placeholder="Selecione a metodologia">{METHOD_LABEL[methodology]}</SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="KANBAN">Kanban · colunas e fluxo</SelectItem>
                            <SelectItem value="AGILE">Ágil · sprints e backlog</SelectItem>
                            <SelectItem value="LIST">Lista simples · checklist</SelectItem>
                            <SelectItem value="PLANNING">Planejamento · wiki primeiro</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
                <Button type="submit" disabled={isSubmitting} className="w-full px-6 sm:w-auto">
                    {isSubmitting ? "Criando…" : "Criar projeto"}
                </Button>
            </div>
        </form>
    );
}
